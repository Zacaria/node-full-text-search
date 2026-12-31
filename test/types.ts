import FullTextSearch = require('../');

const search = new FullTextSearch<{ name: string }>({ index_amount: 3 });
const id: number = search.add({ name: 'Peter' }, (key) => key !== 'secret');
search.add({ name: 'Alice' }, (key, containingObject) => key !== 'name' || containingObject.name !== 'hidden');
const names: string[] = search.search('pet').map((item) => item.name);
search.remove(id);
search.saveSync('search.json');
FullTextSearch.loadSync<{ name: string }>('search.json').add({ name: 'Paul' });
search.ignore_case(false);
const sensitive: boolean = search.ignore_case();
const unchanged: number = search.index_amount(0);
const setterResult: number | undefined = search.index_amount(3);
const possiblyRemoved = search.data[id];
// @ts-expect-error a removed or reloaded slot may be undefined or null
const alwaysPresent: { name: string } = possiblyRemoved;
search.traverse({ name: 'Peter' }, function (key, value) { void key; void value; this.ignore_case(); });
// @ts-expect-error indexed items must match the specified type
search.add(42);
// @ts-expect-error search terms are primitive
search.search({ name: 'Peter' });
void names;
void sensitive;
void unchanged;
void setterResult;
void alwaysPresent;
