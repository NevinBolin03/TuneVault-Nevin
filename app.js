
/**
 * TuneVault - Music Library Application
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

// Initialize app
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

// Update statistics
function updateStats() {
    const totalAlbums = filteredAlbums.length;

    const totalArtists = new Set(
        filteredAlbums.map(album => album.artist)
    ).size;

    const totalGenres = new Set(
        filteredAlbums.map(album => album.genre)
    ).size;

    document.getElementById('totalAlbums').textContent = totalAlbums;
    document.getElementById('totalArtists').textContent = totalArtists;
    document.getElementById('totalGenres').textContent = totalGenres;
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

// Create album card element
function createAlbumCard(album) {
    const card = document.createElement('div');
    card.className = 'album-card';

    card.innerHTML = `
        <div class="album-cover">${album.emoji}</div>
        <div class="album-info">
            <h3>${album.album}</h3>
            <p class="artist">${album.artist}</p>
            <div class="album-details">
                <span class="genre-tag">${album.genre}</span>
                <span class="year">${album.year}</span>
            </div>
        </div>
    `;

    return card;
}

// Independent search and filtering logic.
// Separating this logic from the DOM makes it easier to test.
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
// Each sorting method is a separate strategy.
// This allows new sorting options to be added
// without changing the main sorting function.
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

// Independent sorting function for automated testing
function sortAlbumList(albumList, sortValue) {
    if (!Array.isArray(albumList)) {
        return [];
    }

    // Copy the array to avoid modifying the original data.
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

// Apply the selected sorting strategy
function sortAlbums() {
    filteredAlbums = sortAlbumList(
        filteredAlbums,
        sortBy.value
    );
}

// Attach event listeners
function attachEventListeners() {

    // Search button
    searchBtn.addEventListener(
        'click',
        searchAlbums
    );

    // Update search results as the user types
    searchInput.addEventListener(
        'input',
        searchAlbums
    );

    // Allow searching with the Enter key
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
        updateStats
    };
}

// Start the app when the DOM is ready,
// but do not initialize automatically during testing.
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
