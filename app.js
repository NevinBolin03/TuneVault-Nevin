
/**
 * TuneVault - Music Library Application
 *
 * Design Patterns:
 * 1. Strategy Pattern - Album sorting
 * 2. Factory Pattern - Album card creation
 */

// Global state
let albums = [];
let filteredAlbums = [];

// DOM Elements
const albumGrid = document.getElementById('albumGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const genreFilter = document.getElementById('genreFilter');
const sortBy = document.getElementById('sortBy');
const noResults = document.getElementById('noResults');

// Initialize application
async function init() {
    await loadAlbums();
    populateGenreFilter();
    updateStats();
    renderAlbums(albums);
    attachEventListeners();
}

// Load albums from JSON
async function loadAlbums() {
    try {
        const response = await fetch('data.json');
        albums = await response.json();
        filteredAlbums = [...albums];
    } catch (error) {
        console.error('Error loading albums:', error);
        albums = [];
        filteredAlbums = [];
    }
}

// Populate genre filter dropdown
function populateGenreFilter() {
    const genres = [...new Set(
        albums.map(album => album.genre)
    )].sort();

    genres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre;
        option.textContent = genre;
        genreFilter.appendChild(option);
    });
}

// Independent statistics calculation.
// Separating calculations from the DOM allows unit testing.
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

// Update statistics displayed on the page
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

// Render albums to the grid
function renderAlbums(albumsToRender) {
    albumGrid.innerHTML = '';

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

// Escape HTML characters before displaying album data.
function escapeHTML(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// DESIGN PATTERN 2: Simple Factory Pattern
// Centralizes album card creation and default values.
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

// Maintain compatibility with existing application code.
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

// Search functionality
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
// Each sorting method is an independent strategy.
const sortingStrategies = {

    // Sort alphabetically by artist
    artist: (a, b) =>
        String(a.artist ?? '').localeCompare(
            String(b.artist ?? '')
        ),

    // Sort alphabetically by album title
    album: (a, b) =>
        String(a.album ?? '').localeCompare(
            String(b.album ?? '')
        ),

    // Sort by release year, newest to oldest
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

// Attach event listeners
function attachEventListeners() {

    searchBtn.addEventListener(
        'click',
        searchAlbums
    );

    // Live searching
    searchInput.addEventListener(
        'input',
        searchAlbums
    );

    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            searchAlbums();
        }
    });

    // Genre filtering
    genreFilter.addEventListener(
        'change',
        searchAlbums
    );

    // Sorting
    sortBy.addEventListener('change', () => {
        sortAlbums();
        renderAlbums(filteredAlbums);
    });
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
        escapeHTML
    };
}

// Start application when DOM is ready.
// Do not initialize automatically during testing.
if (
    typeof process === 'undefined' ||
    process.env.NODE_ENV !== 'test'
) {
    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            init
        );
    } else {
        init();
    }
}
