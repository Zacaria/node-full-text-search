# Full Text Search

[![npm version](https://img.shields.io/npm/v/full-text-search.svg)](https://www.npmjs.com/package/full-text-search)

An in-memory JavaScript substring index for strings, numbers, booleans, arrays and nested objects. This is a fork of [full-text-search-light](https://github.com/frankred/node-full-text-search-light).

## Install

```sh
npm install full-text-search
```

Or install from GitHub: `npm install git+https://github.com/Zacaria/node-full-text-search.git`.

## Usage

```js
const FullTextSearch = require('full-text-search');
const search = new FullTextSearch();
const id = search.add('Peter');
search.add('Paul');
console.log(search.search('p')); // ['Peter', 'Paul']
search.remove(id);
console.log(search.search('p')); // ['Paul']
search.drop(); // clear all entries, keeping the configuration
```

Options: `ignore_case` (default `true`), `index_amount` (default `12`), and `minimum_chars` (default `1`). Larger indexes and smaller minimum lengths increase indexing work. Substrings shorter than `minimum_chars` are not indexed. An empty query or a query shorter than `minimum_chars` returns `[]`. For example, with `minimum_chars: 3` and `'Peter'` indexed, `search('et')` returns `[]` and `search('ete')` returns `['Peter']`.

More indexes can speed up searches at the cost of slower additions. Set options in the constructor, for example `new FullTextSearch({ ignore_case: false, index_amount: 8, minimum_chars: 3 })`. The `ignore_case()` and `index_amount()` methods also act as getters or setters; configure them before adding data, since changing them does not rebuild existing indexes.

Objects and arrays are traversed recursively. A filter can exclude a field and its descendants by returning `false`; it receives the field name and the containing object.

```js
const FullTextSearch = require('full-text-search');
const search = new FullTextSearch({ index_amount: 8, minimum_chars: 2 });
const person = { name: 'Alexandra', student: true, hobbies: ['Tennis', 'Football'] };
search.add(person, (key) => key !== 'student');
console.log(search.search('tennis')); // [person]
```

`add` returns an ID for `remove`; results contain the original values, including numbers and booleans. `search` accepts a string, number or boolean and returns an array. `cut(text, level)` returns distinct substrings of the given length.

## Save and load

```js
const FullTextSearch = require('full-text-search');
const search = new FullTextSearch();
search.add('Hello World');
search.saveSync('search.json');
const loaded = FullTextSearch.loadSync('search.json');
console.log(loaded.search('World')); // ['Hello World']
```

Persistence uses JSON. Use JSON-compatible values if saving.

## TypeScript

The package includes type declarations. Pass the type of one indexed value to `FullTextSearch`. With `FullTextSearch<Book>`, `add` accepts a `Book` and `search` returns a `Book[]`.

```ts
import FullTextSearch = require('full-text-search');

type Book = { title: string };
const books = new FullTextSearch<Book>();
books.add({ title: 'The Wind in the Willows' });

const matches: Book[] = books.search('willow');
console.log(matches.map(book => book.title)); // ['The Wind in the Willows']
```

## Development

```sh
npm ci
npm test
npm run test:types
npm run lint
```

## License

MIT; see [LICENSE](LICENSE).
