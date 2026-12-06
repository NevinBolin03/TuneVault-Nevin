
/**
 * TuneVault - Production Error Handling Tests
 */

const elements = {};

// Mock browser DOM
global.document = {
    getElementById: jest.fn((id) => {
        if (!elements[id]) {
            elements[id] = {
                textContent: '',
                value: '',
                innerHTML: '',
                disabled: false,
                style: { display: 'none' },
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
    loadAlbums,
    validateAlbumData,
    logError,
    refreshLibrary,
    updateStats
} = require('../app.js');

const sampleAlbums = [
    {
        artist: 'George Jones',
        album: 'The Grand Tour',
        genre: 'Country',
        year: 1974,
        emoji: '🎸'
    },
    {
        artist: 'Metallica',
        album: 'Master of Puppets',
        genre: 'Metal',
        year: 1986,
        emoji: '🎵'
    }
];

let consoleSpy;

beforeEach(() => {
    jest.clearAllMocks();
    global.fetch.mockReset();

    consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

    document.getElementById('searchInput').value = '';
    document.getElementById('genreFilter').value = '';
    document.getElementById('sortBy').value = 'artist';
});

afterEach(() => {
    consoleSpy.mockRestore();
});

// Data validation tests
describe('Album Data Validation', () => {

    test('should accept valid album data', () => {
        expect(validateAlbumData(sampleAlbums))
            .toEqual(sampleAlbums);
    });

    test('should accept an empty album list', () => {
        expect(validateAlbumData([])).toEqual([]);
    });

    test('should reject null data', () => {
        expect(() => validateAlbumData(null))
            .toThrow('Invalid album data format.');
    });

    test('should reject object data', () => {
        expect(() => validateAlbumData({}))
            .toThrow('Invalid album data format.');
    });

    test('should reject string data', () => {
        expect(() => validateAlbumData('invalid'))
            .toThrow('Invalid album data format.');
    });

    test('should remove invalid album entries', () => {
        const data = [
            sampleAlbums[0],
            null,
            undefined,
            'invalid',
            123,
            [],
            sampleAlbums[1]
        ];

        expect(validateAlbumData(data))
            .toEqual(sampleAlbums);
    });
});

// Network and loading error tests
describe('Network Error Handling', () => {

    test('should handle a successful HTTP request', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => sampleAlbums
        });

        expect(await loadAlbums()).toEqual(sampleAlbums);
    });

    test('should handle a failed network request', async () => {
        global.fetch.mockRejectedValueOnce(
            new Error('Network failure')
        );

        expect(await loadAlbums()).toEqual([]);
        expect(consoleSpy).toHaveBeenCalled();
    });

    test('should handle HTTP 404 errors', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: false,
            status: 404
        });

        expect(await loadAlbums()).toEqual([]);
        expect(consoleSpy).toHaveBeenCalled();
    });

    test('should handle HTTP 500 errors', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: false,
            status: 500
        });

        expect(await loadAlbums()).toEqual([]);
        expect(consoleSpy).toHaveBeenCalled();
    });

    test('should handle malformed JSON', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => {
                throw new SyntaxError('Invalid JSON');
            }
        });

        expect(await loadAlbums()).toEqual([]);
    });

    test('should handle an invalid JSON structure', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ invalid: true })
        });

        expect(await loadAlbums()).toEqual([]);
    });
});

// User interface error states
describe('Application Status Messages', () => {

    test('should display an error message after failure', async () => {
        global.fetch.mockRejectedValueOnce(
            new Error('Connection failed')
        );

        await loadAlbums();

        expect(elements.errorMessage.style.display)
            .toBe('block');
    });

    test('should hide the loading message after failure', async () => {
        global.fetch.mockRejectedValueOnce(
            new Error('Connection failed')
        );

        await loadAlbums();

        expect(elements.loadingMessage.style.display)
            .toBe('none');
    });

    test('should hide the error message after success', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => sampleAlbums
        });

        await loadAlbums();

        expect(elements.errorMessage.style.display)
            .toBe('none');
    });

    test('should disable controls while loading', async () => {
        let resolveRequest;

        global.fetch.mockImplementationOnce(() =>
            new Promise(resolve => {
                resolveRequest = resolve;
            })
        );

        const request = loadAlbums();

        expect(elements.searchInput.disabled).toBe(true);
        expect(elements.searchBtn.disabled).toBe(true);
        expect(elements.genreFilter.disabled).toBe(true);
        expect(elements.sortBy.disabled).toBe(true);

        resolveRequest({
            ok: true,
            json: async () => sampleAlbums
        });

        await request;
    });

    test('should re-enable controls after loading', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => sampleAlbums
        });

        await loadAlbums();

        expect(elements.searchInput.disabled).toBe(false);
        expect(elements.searchBtn.disabled).toBe(false);
        expect(elements.genreFilter.disabled).toBe(false);
        expect(elements.sortBy.disabled).toBe(false);
    });
});

// Recovery and retry tests
describe('Application Recovery', () => {

    test('should recover after a failed request', async () => {
        global.fetch.mockRejectedValueOnce(
            new Error('Network failure')
        );

        await refreshLibrary();

        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => sampleAlbums
        });

        await refreshLibrary();

        expect(elements.errorMessage.style.display)
            .toBe('none');

        expect(elements.albumGrid.style.display)
            .toBe('grid');

        expect(elements.totalAlbums.textContent)
            .toBe(2);
    });

    test('should reset statistics after a failed request', async () => {
        global.fetch.mockRejectedValueOnce(
            new Error('Network failure')
        );

        await loadAlbums();

        expect(updateStats()).toEqual({
            totalAlbums: 0,
            totalArtists: 0,
            totalGenres: 0
        });
    });

    test('should display no results for a valid empty library', async () => {
        global.fetch.mockResolvedValueOnce({
            ok: true,
            json: async () => []
        });

        await refreshLibrary();

        expect(elements.noResults.style.display)
            .toBe('block');

        expect(elements.errorMessage.style.display)
            .toBe('none');
    });
});

// Basic monitoring tests
describe('Application Error Logging', () => {

    test('should log an error with context', () => {
        logError('Test error', new Error('Example'));

        expect(consoleSpy).toHaveBeenCalledWith(
            '[TuneVault] Test error',
            expect.objectContaining({
                message: 'Example'
            })
        );
    });

    test('should include a timestamp in error logs', () => {
        logError('Test error', new Error('Example'));

        expect(consoleSpy).toHaveBeenCalledWith(
            '[TuneVault] Test error',
            expect.objectContaining({
                timestamp: expect.any(String)
            })
        );
    });

    test('should handle string error messages', () => {
        logError('Test error', 'Example message');

        expect(consoleSpy).toHaveBeenCalledWith(
            '[TuneVault] Test error',
            expect.objectContaining({
                message: 'Example message'
            })
        );
    });
});
