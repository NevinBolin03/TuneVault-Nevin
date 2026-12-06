
/**
 * TuneVault Test Suite
 * Tests core functionality, search, filtering,
 * data loading, and album card creation.
 */

// Mock DOM elements for testing
global.document = {
    getElementById: (id) => ({
        textContent: '',
        value: '',
        style: { display: '' },
        innerHTML: '',
        appendChild: jest.fn(),
        addEventListener: jest.fn()
    }),
    createElement: (tag) => ({
        className: '',
        innerHTML: '',
        appendChild: jest.fn()
    }),
    readyState: 'complete',
    addEventListener: jest.fn()
};

global.fetch = jest.fn();

const app = require('../app.js');

describe('TuneVault - Music Library Tests', () => {

    // Data loading tests
    describe('Data Loading', () => {

        test('loadAlbums should fetch data from data.json', async () => {
            const mockData = [
                {
                    artist: 'The Beatles',
                    album: 'Abbey Road',
                    year: 1969,
                    genre: 'Rock',
                    emoji: '🎸'
                }
            ];

            global.fetch.mockResolvedValueOnce({
                json: async () => mockData
            });

            await app.loadAlbums();

            expect(global.fetch).toHaveBeenCalledWith('data.json');
        });

        test('loadAlbums should handle fetch errors gracefully', async () => {
            global.fetch.mockRejectedValueOnce(
                new Error('Network error')
            );

            const consoleSpy = jest
                .spyOn(console, 'error')
                .mockImplementation(() => {});

            await app.loadAlbums();

            expect(consoleSpy).toHaveBeenCalled();

            consoleSpy.mockRestore();
        });
    });

    // Album card tests
    describe('Album Card Creation', () => {

        test('createAlbumCard should generate proper HTML structure', () => {
            const album = {
                artist: 'Pink Floyd',
                album: 'Dark Side of the Moon',
                year: 1973,
                genre: 'Progressive Rock',
                emoji: '🌙'
            };

            const card = app.createAlbumCard(album);

            expect(card.className).toBe('album-card');
            expect(card.innerHTML).toContain('Pink Floyd');
            expect(card.innerHTML).toContain('Dark Side of the Moon');
            expect(card.innerHTML).toContain('1973');
            expect(card.innerHTML).toContain('Progressive Rock');
        });

        test('createAlbumCard should include emoji in cover', () => {
            const album = {
                artist: 'Miles Davis',
                album: 'Kind of Blue',
                year: 1959,
                genre: 'Jazz',
                emoji: '🎺'
            };

            const card = app.createAlbumCard(album);

            expect(card.innerHTML).toContain('🎺');
        });
    });

    // Statistics tests
    describe('Statistics Calculation', () => {

        test('updateStats function should exist', () => {
            expect(app.updateStats).toBeDefined();
        });
    });

    // Search and filtering tests
    describe('Search and Filter', () => {

        const sampleAlbums = [
            {
                artist: 'George Jones',
                album: 'I Am What I Am',
                year: 1980,
                genre: 'Country'
            },
            {
                artist: 'Hank Williams Jr.',
                album: 'Family Tradition',
                year: 1979,
                genre: 'Country'
            },
            {
                artist: 'Metallica',
                album: 'Master of Puppets',
                year: 1986,
                genre: 'Metal'
            }
        ];

        test('should search by album title', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                'Family Tradition'
            );

            expect(results).toHaveLength(1);
            expect(results[0].artist).toBe('Hank Williams Jr.');
        });

        test('should search by artist name', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                'George Jones'
            );

            expect(results).toHaveLength(1);
            expect(results[0].artist).toBe('George Jones');
        });

        test('should ignore capitalization', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                'METALLICA'
            );

            expect(results).toHaveLength(1);
            expect(results[0].artist).toBe('Metallica');
        });

        test('should return partial search matches', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                'Puppets'
            );

            expect(results).toHaveLength(1);
            expect(results[0].album).toBe('Master of Puppets');
        });

        test('should return all albums when search is empty', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                ''
            );

            expect(results).toEqual(sampleAlbums);
        });

        test('should return no results for unmatched searches', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                'Unknown Artist'
            );

            expect(results).toEqual([]);
        });

        test('should filter albums by genre', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                '',
                'Country'
            );

            expect(results).toHaveLength(2);

            expect(
                results.every(album => album.genre === 'Country')
            ).toBe(true);
        });

        test('should combine search and genre filtering', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                'George',
                'Country'
            );

            expect(results).toHaveLength(1);
            expect(results[0].artist).toBe('George Jones');
        });

        test('should ignore extra whitespace', () => {
            const results = app.filterAlbums(
                sampleAlbums,
                '  Metallica  '
            );

            expect(results).toHaveLength(1);
        });

        test('should handle an empty album list', () => {
            expect(
                app.filterAlbums([], 'Country')
            ).toEqual([]);
        });

        test('should handle invalid album data', () => {
            expect(
                app.filterAlbums(null, 'Country')
            ).toEqual([]);
        });

        test('should handle missing album information', () => {
            expect(
                app.filterAlbums([{}], 'Country')
            ).toEqual([]);
        });

        test('sortAlbums function should exist', () => {
            expect(app.sortAlbums).toBeDefined();
        });
    });

    // Application initialization tests
    describe('Application Initialization', () => {

        test('all required functions should be exported', () => {
            expect(app.loadAlbums).toBeDefined();
            expect(app.searchAlbums).toBeDefined();
            expect(app.filterAlbums).toBeDefined();
            expect(app.sortAlbums).toBeDefined();
            expect(app.createAlbumCard).toBeDefined();
            expect(app.updateStats).toBeDefined();
        });
    });
});

// Additional application behavior tests
describe('Additional Application Tests', () => {

    test('album card creation should handle empty album fields', () => {
        const emptyAlbum = {
            artist: '',
            album: '',
            year: 0,
            genre: '',
            emoji: ''
        };

        const card = app.createAlbumCard(emptyAlbum);

        expect(card).toBeDefined();
    });

    test('application should handle special characters in album names', () => {
        const specialAlbum = {
            artist: "Guns N' Roses",
            album: 'Appetite for Destruction',
            year: 1987,
            genre: 'Hard Rock',
            emoji: '🎸'
        };

        const card = app.createAlbumCard(specialAlbum);

        expect(card.innerHTML).toContain("Guns N' Roses");
    });
});
