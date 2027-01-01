var assert = require('assert');
var Search = require('..');

describe('regressions', function () {
    it('keeps index_amount getter behavior for zero', function () {
        var search = new Search({ index_amount: 3 });
        assert.strictEqual(search.index_amount(0), 3);
        assert.strictEqual(search.index_amount(4), undefined);
    });

    it('preserves nested array matches when a saved index is reloaded', function () {
        var fs = require('fs');
        var path = require('path');
        var dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'fts-nested-'));
        try {
            var file = path.join(dir, 'index.json');
            var search = new Search();
            var book = { chapters: [['orchard'], ['river', ['lantern']]] };
            search.add(book);
            search.add({ chapters: [['garden']] });
            search.saveSync(file);
            var loaded = Search.loadSync(file);

            for (var term of ['orchard', 'river', 'lantern', 'missing']) {
                var expected = term === 'missing' ? [] : [book];
                assert.deepStrictEqual(search.search(term), expected);
                assert.deepStrictEqual(loaded.search(term), expected);
            }
        } finally {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it('loads legacy JSON and preserves removed slots when saving', function () {
        var fs = require('fs');
        var path = require('path').join(process.env.TMPDIR || '.', 'fts-legacy-' + process.pid + '.json');
        var legacy = { config: { index_amount: 1, ignore_case: true, minimum_chars: 1 }, indexes: [{ a: [1] }], data: [null, 'A'], data_ptr: 2, free_slots: [0], single_data_counter: 2 };
        try {
            fs.writeFileSync(path, JSON.stringify(legacy));
            var search = Search.loadSync(path);
            assert.deepStrictEqual(search.search('a'), ['A']);
            search.saveSync(path);
            assert.deepStrictEqual(JSON.parse(fs.readFileSync(path, 'utf8')), legacy);
        } finally { fs.unlinkSync(path); }
    });

    it('matches long case-sensitive strings without lowercasing them', function () {
        var search = new Search({ index_amount: 2, ignore_case: false });
        search.add('ABCDEF');
        assert.deepStrictEqual(search.search('ABC'), ['ABCDEF']);
        assert.deepStrictEqual(search.search('abc'), []);
    });

    it('matches numbers and booleans at the start of long queries', function () {
        var search = new Search({ index_amount: 2 });
        search.add(12345);
        search.add(false);
        assert.deepStrictEqual(search.search(123), [12345]);
        assert.deepStrictEqual(search.search(false), [false]);
    });

    it('removes filtered and mixed-case object fields without affecting other data', function () {
        var search = new Search();
        var id = search.add({ visible: 'HELLO', hidden: 'SECRET' }, function (key) { return key !== 'hidden'; });
        search.add('hello');
        search.remove(id);
        assert.deepStrictEqual(search.search('hello'), ['hello']);
        assert.deepStrictEqual(search.search('secret'), []);
    });

    it('preserves reserved search terms after save and load', function () {
        var fs = require('fs');
        var path = require('path').join(process.env.TMPDIR || '.', 'fts-regression-' + process.pid + '.json');
        var search = new Search();
        search.add('__proto__');
        try {
            search.saveSync(path);
            var loaded = Search.loadSync(path);
            assert.deepStrictEqual(loaded.search('__proto__'), ['__proto__']);
            loaded.add('__proto__');
            assert.deepStrictEqual(loaded.search('__proto__'), ['__proto__', '__proto__']);
            loaded.add('constructor');
            assert.deepStrictEqual(loaded.search('constructor'), ['constructor']);
        } finally { fs.unlinkSync(path); }
    });
});
