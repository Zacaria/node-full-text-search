declare class FullTextSearch<T = unknown> {
    constructor(options?: FullTextSearch.Options);
    static loadSync<T = unknown>(path: string): FullTextSearch<T>;
    add(value: T, filter?: FullTextSearch.Filter): number;
    search(text?: string | number | boolean | null): T[];
    remove(id: number): void;
    drop(): void;
    saveSync(path: string): void;
    index_amount(): number;
    index_amount(amount: 0): number;
    index_amount(amount: number): number | undefined;
    ignore_case(): boolean;
    ignore_case(value: boolean): void;
    cut(text: string, level: number): string[];
    config: FullTextSearch.Options & { index_amount: number; ignore_case: boolean; minimum_chars: number };
    indexes: Record<string, number[]>[];
    data: (T | undefined | null)[];
    data_ptr: number;
    free_slots: number[];
    single_data_counter: number;
    init(): void;
    traverse(object: object, func: (this: FullTextSearch<T>, key: string, value: string | number | boolean) => void, filter?: FullTextSearch.Filter): void;
    traverseCheck(object: object, search: string, result: { match: boolean }): void;
    addToIndex(value: unknown, index: number, filter?: FullTextSearch.Filter): void;
    removeData(id: number): void;
    removePrimitve(text: string, id: number): void;
    removeFromArray<V>(array: V[], value: V): void;
    nextFreeIndex(): number;
}

declare namespace FullTextSearch {
    interface Options {
        index_amount?: number;
        ignore_case?: boolean;
        minimum_chars?: number;
        [key: string]: unknown;
    }
    type Filter = (key: string, object: any) => unknown;
}
export = FullTextSearch;
