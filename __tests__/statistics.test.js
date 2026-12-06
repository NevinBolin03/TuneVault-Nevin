
/**
 * TuneVault Statistics and Factory Tests
 * Verifies statistics calculations, album card creation,
 * error handling, and feature integration.
 */

// Mock DOM elements
const elements = {};

global.document = {
    getElementById: jest.fn((id) => {
        if (!elements[id]) {
            elements[id] = {
                textContent: '',
                value: '',
                innerHTML: '',
                style: { display: '' },
                appendChild: jest.fn(),
                addEventListener: jest.fn()
            };
        }

        return elements[id];
    }),

    createElement: jest.fn(() => ({
        className: '',
        innerHTML: '',
        appendChild: jest.fn()
    })),

    readyState: 'complete',
    addEventListener: jest.fn()
};

global.fetch = jest.fn();

const {
    calculateStats,
    AlbumCardFactory,
    createAlbumCard,
    filterAlbums,
    sortAlbumList,
    loadAlbums,
    searchAlbums,
    updateStats
} = require('../app.js');

const sampleAlbums = [
    {
        artist: 'George Jones',
        album: 'I Am What I Am',
        year: 1980,
        genre: 'Country',
        emoji: '🎸'
    },
    {
        artist: 'George Jones',
        album: 'The Grand Tour',
        year: 1974,
        genre: 'Country',
        emoji: '🎸'
    },
    {
        artist: 'Hank Williams Jr.',
        album: 'Family Tradition',
        year: 1979,
        genre: 'Country',
        emoji: '🎵'
    },
    {
        artist: 'Metallica',
        album: 'Master of Puppets',
        year: 1986,
        genre: 'Metal',
        emoji: '🎸'
    }
];

// Statistics unit tests
describe('Music Library Statistics', () => {

    test('should calculate the correct album total', () => {
        const stats = calculateStats(sampleAlbums);

        expect(stats.totalAlbums).toBe(4);
    });

    test('should calculate unique artists', () => {
        const stats = calculateStats(sampleAlbums);

        expect(stats.totalArtists).toBe(3);
    });

    test('should calculate unique genres', () => {
        const stats = calculateStats(sampleAlbums);

        expect(stats.totalGenres).toBe(2);
    });

    test('should return zero statistics for an empty library', () => {
        expect(calculateStats([])).toEqual({
            totalAlbums: 0,
            totalArtists: 0,
            totalGenres: 0
        });
    });

    test('should handle invalid album lists', () => {
        expect(calculateStats(null)).toEqual({
            totalAlbums: 0,
            totalArtists: 0,
            totalGenres: 0
        });
    });

    test('should handle a single album', () => {
        expect(calculateStats([sampleAlbums[0]])).toEqual({
            totalAlbums: 1,
            totalArtists: 1,
            totalGenres: 1
        });
    });

    test('should not count missing artists or genres', () => {
        expect(calculateStats([{}])).toEqual({
            totalAlbums: 1,
            totalArtists: 0,
            totalGenres: 0
        });
    });

    test('should ignore null album entries', () => {
        expect(
            calculateStats([sampleAlbums[0], null])
        ).toEqual({
            totalAlbums: 1,
            totalArtists: 1,
            totalGenres: 1
        });
    });

    test('should not modify the original album list', () => {
        const original = [...sampleAlbums];

        calculateStats(sampleAlbums);

        expect(sampleAlbums).toEqual(original);
    });
});

// Factory Pattern tests
describe('Album Card Factory', () => {

    test('should create an album card', () => {
        const card = AlbumCardFactory.create(sampleAlbums[0]);

        expect(card.className).toBe('album-card');
    });

    test('should display the correct album information', () => {
        const card = AlbumCardFactory.create(sampleAlbums[0]);

        expect(card.innerHTML).toContain('George Jones');
        expect(card.innerHTML).toContain('I Am What I Am');
        expect(card.innerHTML).toContain('1980');
        expect(card.innerHTML).toContain('Country');
    });

    test('should provide default values for missing information', () => {
        const card = AlbumCardFactory.create({});

        expect(card.innerHTML).toContain('Unknown Album');
        expect(card.innerHTML).toContain('Unknown Artist');
        expect(card.innerHTML).toContain('Unknown Genre');
        expect(card.innerHTML).toContain('Unknown Year');
    });

    test('should handle null album data', () => {
        expect(() => {
            AlbumCardFactory.create(null);
        }).not.toThrow();
    });

    test('should provide a default music emoji', () => {
        const card = AlbumCardFactory.create({});

        expect(card.innerHTML).toContain('🎵');
    });

    test('should escape unsafe HTML characters', () => {
        const card = AlbumCardFactory.create({
            album: '<script>alert("test")</script>'
        });

        expect(card.innerHTML).not.toContain('<script>');
        expect(card.innerHTML).toContain('&lt;script&gt;');
    });

    test('should work with the existing createAlbumCard function', () => {
        const card = createAlbumCard(sampleAlbums[0]);

        expect(card.className).toBe('album-card');
        expect(card.innerHTML).toContain('George Jones');
    });
});

// Feature integration tests
describe('Statistics Integration', () => {

    test('should calculate statistics for search results', () => {
        const results = filterAlbums(
            sampleAlbums,
            'George Jones'
        );

        expect(calculateStats(results)).toEqual({
            totalAlbums: 2,
            totalArtists: 1,
            totalGenres: 1
        });
    });

    test('should calculate statistics for genre-filtered results', () => {
        const results = filterAlbums(
            sampleAlbums,
            '',
            'Country'
        );

        expect(calculateStats(results)).toEqual({
            totalAlbums: 3,
            totalArtists: 2,
            totalGenres: 1
        });
    });

    test('should preserve statistics after sorting', () => {
        const sorted = sortAlbumList(sampleAlbums, 'year');

        expect(calculateStats(sorted)).toEqual(
            calculateStats(sampleAlbums)
        );
    });

    test('should return zero statistics when no albums match', () => {
        const results = filterAlbums(
            sampleAlbums,
            'Unknown Artist'
        );

        expect(calculateStats(results)).toEqual({
            totalAlbums: 0,
            totalArtists: 0,
            totalGenres: 0
        });
    });

    test('should update displayed statistics after loading albums', async () => {
        global.fetch.mockResolvedValueOnce({
            json: async () => sampleAlbums
        });

        await loadAlbums();
        updateStats();

        expect(elements.totalAlbums.textContent).toBe(4);
        expect(elements.totalArtists.textContent).toBe(3);
        expect(elements.totalGenres.textContent).toBe(2);
    });

    test('should update displayed statistics after searching', async () => {
        global.fetch.mockResolvedValueOnce({
            json: async () => sampleAlbums
        });

        await loadAlbums();

        elements.searchInput.value = 'George Jones';
        elements.genreFilter.value = '';

        searchAlbums();

        expect(elements.totalAlbums.textContent).toBe(2);
        expect(elements.totalArtists.textContent).toBe(1);
        expect(elements.totalGenres.textContent).toBe(1);
    });
});
