
/**
 * TuneVault - Music Library Application
 *
 * Design Patterns:
 * 1. Strategy Pattern - Album sorting
 * 2. Simple Factory Pattern - Album card creation
 */

// Application state
let albums = [];
let filteredAlbums = [];
let isLoading = false;
let loadFailed = false;

// DOM elements
const albumGrid = document.getElementById('albumGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const genreFilter = document.getElementById('genreFilter');
const sortBy = document.getElementById('sortBy');
const noResults = document.getElementById('noResults');

// Application initialization
async function init() {
    attachEventListeners();
    await refreshLibrary();
}

// Basic application error monitoring
function logError(context, error) {
    console.error(`[TuneVault] ${context}`, {
        message: error instanceof Error
            ? error.message
            : String(error),
        timestamp: new Date().toISOString()
    });
}

// Display or hide status messages
function setStatusVisibility(id, visible) {
    const element = document.getElementById(id);

    if (element && element.style) {
        element.style.display = visible ? 'block' : 'none';
    }
}

// Update loading state
function setLoading(loading) {
    isLoading = loading;

    setStatusVisibility('loadingMessage', loading);

    if (loading) {
        setStatusVisibility('errorMessage', false);
        setStatusVisibility('noResults', false);
        setStatusVisibility('albumGrid', false);
    }

    [searchInput, searchBtn, genreFilter, sortBy]
        .forEach(element => {
            if (element) {
                element.disabled = loading;
            }
        });
}

// Validate incoming album data
function validateAlbumData(data) {
    if (!Array.isArray(data)) {
        throw new Error('Invalid album data format.');
    }

    return data.filter(album =>
        album &&
        typeof album === 'object' &&
        !Array.isArray(album)
    );
}

// Load albums from JSON
async function loadAlbums() {
    setLoading(true);
    loadFailed = false;

    try {
        const response = await fetch('data.json');

        if (response.ok === false) {
            throw new Error(
                `HTTP request failed: ${response.status}`
            );
        }

        const data = await response.json();

        albums = validateAlbumData(data);
        filteredAlbums = [...albums];

        setStatusVisibility('errorMessage', false);

        return albums;

    } catch (error) {
        logError('Error loading albums', error);

        albums = [];
        filteredAlbums = [];
        loadFailed = true;

        setStatusVisibility('errorMessage', true);
        setStatusVisibility('noResults', false);
        setStatusVisibility('albumGrid', false);

        return [];

    } finally {
        setLoading(false);
    }
}

// Refresh the entire library
async function refreshLibrary() {
    if (isLoading) {
        return;
    }

    await loadAlbums();

    populateGenreFilter();
    searchAlbums();
}

// Populate genre dropdown
function populateGenreFilter() {
    const selectedGenre = genreFilter.value;

    genreFilter.innerHTML =
        '<option value="">All Genres</option>';

    const genres = [...new Set(
        albums
            .map(album => album.genre)
            .filter(genre =>
                typeof genre === 'string' &&
                genre.trim() !== ''
            )
    )].sort();

    genres.forEach(genre => {
        const option = document.createElement('option');

        option.value = genre;
        option.textContent = genre;

        genreFilter.appendChild(option);
    });

    genreFilter.value = genres.includes(selectedGenre)
        ? selectedGenre
        : '';
}

// Calculate library statistics
function calculateStats(albumList) {
    if (!Array.isArray(albumList)) {
        return {
            totalAlbums: 0,
            totalArtists: 0,
            totalGenres: 0
        };
    }

    const validAlbums = albumList.filter(
        album => album && typeof album === 'object'
    );

    const artists = validAlbums
        .map(album => album.artist)
        .filter(artist =>
            typeof artist === 'string' &&
            artist.trim() !== ''
        );

    const genres = validAlbums
        .map(album => album.genre)
        .filter(genre =>
            typeof genre === 'string' &&
            genre.trim() !== ''
        );

    return {
        totalAlbums: validAlbums.length,
        totalArtists: new Set(artists).size,
        totalGenres: new Set(genres).size
    };
}

// Update displayed statistics
function updateStats() {
    const stats = calculateStats(filteredAlbums);

    document.getElementById('totalAlbums').textContent =
        stats.totalAlbums;

    document.getElementById('totalArtists').textContent =
        stats.totalArtists;

    document.getElementById('totalGenres').textContent =
        stats.totalGenres;

    return stats;
}

// Render album collection
function renderAlbums(albumsToRender) {
    albumGrid.innerHTML = '';

    if (loadFailed || isLoading) {
        noResults.style.display = 'none';
        albumGrid.style.display = 'none';
        return;
    }

    if (albumsToRender.length === 0) {
        noResults.style.display = 'block';
        albumGrid.style.display = 'none';
        return;
    }

    noResults.style.display = 'none';
    albumGrid.style.display = 'grid';

    albumsToRender.forEach(album => {
        const card = createAlbumCard(album);
        albumGrid.appendChild(card);
    });
}

// Escape HTML characters for safer rendering
function escapeHTML(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// DESIGN PATTERN 2: Simple Factory Pattern
// Centralizes album card creation
class AlbumCardFactory {

    static create(album = {}) {
        album = album || {};

        const card = document.createElement('div');
        card.className = 'album-card';

        const title = escapeHTML(
            album.album || 'Unknown Album'
        );

        const artist = escapeHTML(
            album.artist || 'Unknown Artist'
        );

        const genre = escapeHTML(
            album.genre || 'Unknown Genre'
        );

        const year = escapeHTML(
            album.year || 'Unknown Year'
        );

        const emoji = escapeHTML(
            album.emoji || '🎵'
        );

        card.innerHTML = `
            <div class="album-cover">${emoji}</div>
            <div class="album-info">
                <h3>${title}</h3>
                <p class="artist">${artist}</p>
                <div class="album-details">
                    <span class="genre-tag">${genre}</span>
                    <span class="year">${year}</span>
                </div>
            </div>
        `;

        return card;
    }
}

// Maintain compatibility with existing code
function createAlbumCard(album) {
    return AlbumCardFactory.create(album);
}

// Independent search and filtering logic
function filterAlbums(
    albumList,
    searchTerm = '',
    selectedGenre = ''
) {
    if (!Array.isArray(albumList)) {
        return [];
    }

    const normalizedSearch = String(searchTerm ?? '')
        .toLowerCase()
        .trim();

    return albumList.filter(album => {
        if (!album || typeof album !== 'object') {
            return false;
        }

        const artist = String(
            album.artist ?? ''
        ).toLowerCase();

        const title = String(
            album.album ?? ''
        ).toLowerCase();

        const genre = String(
            album.genre ?? ''
        ).toLowerCase();

        const matchesSearch =
            normalizedSearch === '' ||
            artist.includes(normalizedSearch) ||
            title.includes(normalizedSearch) ||
            genre.includes(normalizedSearch);

        const matchesGenre =
            selectedGenre === '' ||
            album.genre === selectedGenre;

        return matchesSearch && matchesGenre;
    });
}

// Apply search and filters
function searchAlbums() {
    filteredAlbums = filterAlbums(
        albums,
        searchInput.value,
        genreFilter.value
    );

    sortAlbums();
    updateStats();
    renderAlbums(filteredAlbums);
}

// DESIGN PATTERN 1: Strategy Pattern
// Separates individual sorting algorithms
const sortingStrategies = {

    artist: (a, b) =>
        String(a.artist ?? '').localeCompare(
            String(b.artist ?? '')
        ),

    album: (a, b) =>
        String(a.album ?? '').localeCompare(
            String(b.album ?? '')
        ),

    year: (a, b) =>
        (Number(b.year) || 0) -
        (Number(a.year) || 0)
};

// Independent sorting function
function sortAlbumList(albumList, sortValue) {
    if (!Array.isArray(albumList)) {
        return [];
    }

    const sortedAlbums = [...albumList];

    if (
        Object.prototype.hasOwnProperty.call(
            sortingStrategies,
            sortValue
        )
    ) {
        sortedAlbums.sort(
            sortingStrategies[sortValue]
        );
    }

    return sortedAlbums;
}

// Apply selected sorting strategy
function sortAlbums() {
    filteredAlbums = sortAlbumList(
        filteredAlbums,
        sortBy.value
    );
}

// Register application event listeners
function attachEventListeners() {

    searchBtn.addEventListener(
        'click',
        searchAlbums
    );

    searchInput.addEventListener(
        'input',
        searchAlbums
    );

    searchInput.addEventListener('keyup', event => {
        if (event.key === 'Enter') {
            searchAlbums();
        }
    });

    genreFilter.addEventListener(
        'change',
        searchAlbums
    );

    sortBy.addEventListener('change', () => {
        sortAlbums();
        renderAlbums(filteredAlbums);
    });

    const retryBtn = document.getElementById('retryBtn');

    if (retryBtn) {
        retryBtn.addEventListener(
            'click',
            refreshLibrary
        );
    }
}

// Register browser-level error monitoring
function setupErrorMonitoring() {
    if (typeof window === 'undefined') {
        return;
    }

    window.addEventListener('error', event => {
        logError(
            'Unexpected application error',
            event.error || event.message
        );
    });

    window.addEventListener(
        'unhandledrejection',
        event => {
            logError(
                'Unhandled promise rejection',
                event.reason
            );
        }
    );
}

// Export functions for automated testing
if (
    typeof module !== 'undefined' &&
    module.exports
) {
    module.exports = {
        loadAlbums,
        searchAlbums,
        filterAlbums,
        sortAlbums,
        sortAlbumList,
        createAlbumCard,
        updateStats,
        calculateStats,
        AlbumCardFactory,
        escapeHTML,
        validateAlbumData,
        logError,
        refreshLibrary,
        renderAlbums
    };
}

// Start application when DOM is ready
if (
    typeof process === 'undefined' ||
    process.env.NODE_ENV !== 'test'
) {
    setupErrorMonitoring();

    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            init
        );
    } else {
        init();
    }
}
