
/**
 * TuneVault Sorting Tests
 * Verifies the Strategy Pattern and sorting functionality.
 */

global.document = {
    getElementById: jest.fn(() => ({
        textContent: '',
        value: '',
        style: { display: '' },
        innerHTML: '',
        appendChild: jest.fn(),
        addEventListener: jest.fn()
    })),
    createElement: jest.fn(),
    readyState: 'complete',
    addEventListener: jest.fn()
};

const { sortAlbumList, filterAlbums } = require('../app.js');

describe('Album Sorting - Strategy Pattern', () => {

    const sampleAlbums = [
        {
            artist: 'Metallica',
            album: 'Master of Puppets',
            year: 1986,
            genre: 'Metal'
        },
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
        }
    ];

    test('should sort albums alphabetically by artist', () => {
        const results = sortAlbumList(sampleAlbums, 'artist');

        expect(results.map(album => album.artist)).toEqual([
            'George Jones',
            'Hank Williams Jr.',
            'Metallica'
        ]);
    });

    test('should sort albums alphabetically by title', () => {
        const results = sortAlbumList(sampleAlbums, 'album');

        expect(results.map(album => album.album)).toEqual([
            'Family Tradition',
            'I Am What I Am',
            'Master of Puppets'
        ]);
    });

    test('should sort albums by year from newest to oldest', () => {
        const results = sortAlbumList(
            [...sampleAlbums].reverse(),
            'year'
        );

        expect(results.map(album => album.year)).toEqual([
            1986,
            1980,
            1979
        ]);
    });

    test('should not modify the original album list', () => {
        const original = [...sampleAlbums];

        sortAlbumList(sampleAlbums, 'artist');

        expect(sampleAlbums).toEqual(original);
    });

    test('should not remove or duplicate albums', () => {
        const results = sortAlbumList(sampleAlbums, 'artist');

        expect(results).toHaveLength(sampleAlbums.length);
        expect(results).toEqual(
            expect.arrayContaining(sampleAlbums)
        );
    });

    test('should handle an empty album list', () => {
        expect(sortAlbumList([], 'artist')).toEqual([]);
    });

    test('should handle invalid album lists', () => {
        expect(sortAlbumList(null, 'artist')).toEqual([]);
    });

    test('should preserve order for an unknown sorting option', () => {
        expect(
            sortAlbumList(sampleAlbums, 'invalid')
        ).toEqual(sampleAlbums);
    });

    test('should handle missing artist information', () => {
        const albums = [
            { artist: 'Metallica' },
            {}
        ];

        expect(() => {
            sortAlbumList(albums, 'artist');
        }).not.toThrow();
    });

    test('should handle a single album', () => {
        const singleAlbum = [sampleAlbums[0]];

        expect(
            sortAlbumList(singleAlbum, 'year')
        ).toEqual(singleAlbum);
    });
});

describe('Search and Sorting Integration', () => {

    const albums = [
        {
            artist: 'Metallica',
            album: 'Master of Puppets',
            year: 1986,
            genre: 'Metal'
        },
        {
            artist: 'Hank Williams Jr.',
            album: 'Family Tradition',
            year: 1979,
            genre: 'Country'
        },
        {
            artist: 'George Jones',
            album: 'I Am What I Am',
            year: 1980,
            genre: 'Country'
        }
    ];

    test('should sort filtered search results', () => {
        const filtered = filterAlbums(albums, 'Country');
        const sorted = sortAlbumList(filtered, 'artist');

        expect(sorted.map(album => album.artist)).toEqual([
            'George Jones',
            'Hank Williams Jr.'
        ]);
    });

    test('should sort genre-filtered albums by year', () => {
        const filtered = filterAlbums(albums, '', 'Country');
        const sorted = sortAlbumList(filtered, 'year');

        expect(sorted.map(album => album.year)).toEqual([
            1980,
            1979
        ]);
    });

    test('should handle sorting when search returns no results', () => {
        const filtered = filterAlbums(albums, 'Unknown Artist');
        const sorted = sortAlbumList(filtered, 'album');

        expect(sorted).toEqual([]);
    });
});
