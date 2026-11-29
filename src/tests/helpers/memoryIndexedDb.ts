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
export interface MemoryIndexedDbFactory extends IDBFactory {
  corruptRecord(id: string, value: unknown): void;
  blockNextOpen(): void;
  readonly closedConnections: number;
}

export function createMemoryIndexedDb(): MemoryIndexedDbFactory {
  const records = new Map<string, unknown>();
  let storeCreated = false;
  let blockNextOpen = false;
  let closedConnections = 0;

  const factory = {
    open: () => {
      const request = makeRequest<IDBDatabase>() as IDBOpenDBRequest;
      const shouldBlock = blockNextOpen;
      blockNextOpen = false;
      queueMicrotask(() => {
        if (shouldBlock) request.onblocked?.({} as IDBVersionChangeEvent);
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
      close: () => { closedConnections += 1; },
      onversionchange: null,
      onclose: null,
      onabort: null,
      onerror: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => true,
    } as unknown as IDBDatabase;
  }

  function makeTransaction(): IDBTransaction {
    let finished = false;
    let pendingRequests = 0;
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

    const workingRecords = new Map(
      [...records.entries()].map(([id, value]) => [id, structuredClone(value)]),
    );

    function complete() {
      if (finished) return;
      finished = true;
      records.clear();
      for (const [id, value] of workingRecords) records.set(id, structuredClone(value));
      queueMicrotask(() => transaction.oncomplete?.({} as Event));
    }

    function makeObjectStore(): IDBObjectStore {
      const schedule = <T,>(operation: () => T, request: IDBRequest<T>) => {
        pendingRequests += 1;
        queueMicrotask(() => {
          if (finished) return;
          try {
            (request as unknown as { result: T }).result = operation();
            request.onsuccess?.({} as Event);
            pendingRequests -= 1;
            queueMicrotask(() => { if (pendingRequests === 0) complete(); });
          } catch {
            pendingRequests -= 1;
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
          if (workingRecords.has(id)) throw new Error('ConstraintError');
          workingRecords.set(id, structuredClone(value));
          return id;
        }, makeRequest<IDBValidKey>()),
        put: (value: unknown) => schedule(() => {
          const id = (value as { id: string }).id;
          workingRecords.set(id, structuredClone(value));
          return id;
        }, makeRequest<IDBValidKey>()),
        get: (key: IDBValidKey) => schedule(
          () => workingRecords.has(String(key)) ? structuredClone(workingRecords.get(String(key))) : undefined,
          makeRequest<unknown>(),
        ),
        getAll: () => schedule(
          () => [...workingRecords.values()].map((value) => structuredClone(value)),
          makeRequest<unknown[]>(),
        ),
      } as unknown as IDBObjectStore;
    }

    return transaction;
  }

  const testFactory = Object.assign(factory, {
    corruptRecord: (id: string, value: unknown) => {
      records.set(id, structuredClone(value));
    },
    blockNextOpen: () => { blockNextOpen = true; },
  });
  Object.defineProperty(testFactory, 'closedConnections', {
    get: () => closedConnections,
  });
  return testFactory as unknown as MemoryIndexedDbFactory;
}
