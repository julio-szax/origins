type RequestHandlers = {
  onsuccess: ((event: Event) => void) | null;
  onerror: ((event: Event) => void) | null;
  onupgradeneeded: ((event: IDBVersionChangeEvent) => void) | null;
  onblocked: ((event: Event) => void) | null;
};

function makeRequest<T>(result?: T): IDBRequest<T> {
  return {
    result: result as T,
    error: null,
    source: null,
    transaction: null,
    readyState: 'pending',
    onsuccess: null,
    onerror: null,
    onupgradeneeded: null,
    onblocked: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => true,
  } as unknown as IDBRequest<T>;
}

/** Small deterministic IndexedDB test double for the methods used by worldStore. */
export interface MemoryIndexedDbFactory extends IDBFactory {\n  corruptRecord(id: string, value: unknown): void;\n}\n\nexport function createMemoryIndexedDb(): MemoryIndexedDbFactory {
  const records = new Map<string, unknown>();
  let storeCreated = false;

  const factory = {
    open: (_name: string, _version?: number) => {
      const request = makeRequest<IDBDatabase>();
      queueMicrotask(() => {
        const database = makeDatabase();
        (request as unknown as { result: IDBDatabase }).result = database;
        if (!storeCreated) {
          storeCreated = true;
          request.onupgradeneeded?.({} as IDBVersionChangeEvent);
        }
        request.onsuccess?.({} as Event);
      });
      return request;
    },
  };

  function makeDatabase(): IDBDatabase {
    const names = {
      contains: (name: string) => name === 'worlds' && storeCreated,
      length: storeCreated ? 1 : 0,
      item: (index: number) => index === 0 && storeCreated ? 'worlds' : null,
      [Symbol.iterator]: function* () { if (storeCreated) yield 'worlds'; },
    } as unknown as DOMStringList;

    return {
      name: 'origins-worlds',
      version: 1,
      objectStoreNames: names,
      createObjectStore: () => {
        storeCreated = true;
        return {} as IDBObjectStore;
      },
      transaction: () => makeTransaction(),
      close: () => undefined,
      onversionchange: null,
      onclose: null,
      onabort: null,
      onerror: null,
      onemptied: null,
      onstorage: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => true,
    } as unknown as IDBDatabase;
  }

  function makeTransaction(): IDBTransaction {
    let finished = false;
    const transaction = {
      error: null as DOMException | null,
      mode: 'readwrite',
      db: null,
      objectStoreNames: ['worlds'],
      oncomplete: null as ((event: Event) => void) | null,
      onabort: null as ((event: Event) => void) | null,
      onerror: null as ((event: Event) => void) | null,
      objectStore: () => makeObjectStore(),
      abort: () => {
        if (finished) return;
        finished = true;
        queueMicrotask(() => transaction.onabort?.({} as Event));
      },
      commit: () => complete(),
      durability: 'default',
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => true,
    } as unknown as IDBTransaction;

    function complete() {
      if (finished) return;
      finished = true;
      queueMicrotask(() => transaction.oncomplete?.({} as Event));
    }

    function makeObjectStore(): IDBObjectStore {
      const schedule = <T,>(operation: () => T, request: IDBRequest<T>) => {
        queueMicrotask(() => {
          if (finished) return;
          try {
            (request as unknown as { result: T }).result = operation();
            request.onsuccess?.({} as Event);
            complete();
          } catch {
            transaction.abort();
          }
        });
        return request;
      };

      return {
        name: 'worlds',
        keyPath: 'id',
        indexNames: [] as unknown as DOMStringList,
        transaction,
        autoIncrement: false,
        add: (value: unknown) => schedule(() => {
          const id = (value as { id: string }).id;
          if (records.has(id)) throw new Error('ConstraintError');
          records.set(id, structuredClone(value));
          return id;
        }, makeRequest<IDBValidKey>()),
        put: (value: unknown) => schedule(() => {
          const id = (value as { id: string }).id;
          records.set(id, structuredClone(value));
          return id;
        }, makeRequest<IDBValidKey>()),
        get: (key: IDBValidKey) => schedule(
          () => records.has(String(key)) ? structuredClone(records.get(String(key))) : undefined,
          makeRequest<unknown>(),
        ),
        getAll: () => schedule(
          () => [...records.values()].map((value) => structuredClone(value)),
          makeRequest<unknown[]>(),
        ),
      } as unknown as IDBObjectStore;
    }

    return transaction;
  }

  return Object.assign(factory, {\n    corruptRecord: (id: string, value: unknown) => { records.set(id, structuredClone(value)); },\n  }) as unknown as MemoryIndexedDbFactory;
}
