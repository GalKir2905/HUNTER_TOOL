/**
 * Setup файл для тестов
 * Мокирует indexedDB для jsdom окружения
 */

// Мок для indexedDB
if (typeof indexedDB === 'undefined') {
  class MockIDBRequest {
    constructor() {
      this.result = null;
      this.error = null;
      this.onsuccess = null;
      this.onerror = null;
      this.onupgradeneeded = null;
      this.readyState = 'pending';
    }
  }

  class MockIDBKeyRange {
    static bound(lower, upper, lowerOpen = false, upperOpen = false) {
      return { lower, upper, lowerOpen, upperOpen };
    }
    static only(value) {
      return { lower: value, upper: value, lowerOpen: false, upperOpen: false };
    }
    static lowerBound(bound, open = false) {
      return { lower: bound, upper: undefined, lowerOpen: open, upperOpen: false };
    }
    static upperBound(bound, open = false) {
      return { lower: undefined, upper: bound, lowerOpen: false, upperOpen: open };
    }
  }

  class MockIDBCursor {
    constructor(data, range = null, store = null) {
      this.data = data ? Array.from(data) : [];
      this.range = range;
      this.store = store;
      this.index = 0;
    }

    delete() {
      // Удаляем текущий элемент из данных
      if (this.store && this.store.data && this.index < this.data.length) {
        const key = this.data[this.index]?.id;
        if (key) {
          this.store.data.delete(key);
        }
        this.data.splice(this.index, 1);
      }
    }

    continue() {
      this.index++;
      if (this.index >= this.data.length) {
        // Завершаем итерацию
        return null;
      }
      return this;
    }
  }

  class MockIDBIndex {
    constructor(name, keyPath, unique = false, store = null) {
      this.name = name;
      this.keyPath = keyPath;
      this.unique = unique;
      this.store = store; // Ссылка на хранилище для доступа к данным
    }

    getAll(range = null) {
      const request = new MockIDBRequest();
      setTimeout(() => {
        // Если есть ссылка на хранилище, возвращаем его данные
        if (this.store && this.store.data) {
          request.result = Array.from(this.store.data.values());
        } else {
          request.result = [];
        }
        request.readyState = 'done';
        if (request.onsuccess) {
          request.onsuccess({ target: { result: request.result } });
        }
      }, 0);
      return request;
    }

    openCursor(range = null) {
      const request = new MockIDBRequest();
      setTimeout(() => {
        // Если есть ссылка на хранилище, создаем курсор
        if (this.store && this.store.data) {
          const data = Array.from(this.store.data.values());
          const cursor = new MockIDBCursor(data, range, this.store);
          request.result = cursor;
          request.readyState = 'done';
          if (request.onsuccess) {
            request.onsuccess({ target: { result: request.result } });
          }
        } else {
          request.result = null;
          request.readyState = 'done';
          if (request.onsuccess) {
            request.onsuccess({ target: { result: null } });
          }
        }
      }, 0);
      return request;
    }
  }

  class MockIDBObjectStore {
    constructor(name) {
      this.name = name;
      this.data = new Map();
      this.indexes = new Map();
    }

    add(value) {
      const request = new MockIDBRequest();
      setTimeout(() => {
        const id = Date.now() + Math.random();
        this.data.set(id, { ...value, id });
        request.result = id;
        request.readyState = 'done';
        if (request.onsuccess) {
          request.onsuccess({ target: { result: request.result } });
        }
      }, 0);
      return request;
    }

    get(key) {
      const request = new MockIDBRequest();
      setTimeout(() => {
        request.result = this.data.get(key) || null;
        request.readyState = 'done';
        if (request.onsuccess) {
          request.onsuccess({ target: { result: request.result } });
        }
      }, 0);
      return request;
    }

    getAll(range = null) {
      const request = new MockIDBRequest();
      setTimeout(() => {
        request.result = Array.from(this.data.values());
        request.readyState = 'done';
        if (request.onsuccess) {
          request.onsuccess({ target: { result: request.result } });
        }
      }, 0);
      return request;
    }

    delete(key) {
      const request = new MockIDBRequest();
      setTimeout(() => {
        this.data.delete(key);
        request.readyState = 'done';
        if (request.onsuccess) {
          request.onsuccess({ target: { result: request.result } });
        }
      }, 0);
      return request;
    }

    clear() {
      const request = new MockIDBRequest();
      setTimeout(() => {
        this.data.clear();
        request.readyState = 'done';
        if (request.onsuccess) {
          request.onsuccess({ target: { result: request.result } });
        }
      }, 0);
      return request;
    }

    createIndex(name, keyPath, options = {}) {
      const index = new MockIDBIndex(name, keyPath, options.unique, this);
      this.indexes.set(name, index);
      return index;
    }

    index(name) {
      if (!this.indexes.has(name)) {
        // Создаем индекс на лету если его нет
        this.indexes.set(name, new MockIDBIndex(name, 'timestamp', false, this));
      }
      return this.indexes.get(name);
    }
  }

  class MockIDBDatabase {
    constructor() {
      this.objectStores = new Map();
      this.objectStoreNames = {
        contains: (name) => this.objectStores.has(name),
        length: this.objectStores.size
      };
    }

    createObjectStore(name, options) {
      const store = new MockIDBObjectStore(name);
      this.objectStores.set(name, store);
      return store;
    }

    transaction(storeNames, mode = 'readwrite') {
      const stores = Array.isArray(storeNames) ? storeNames : [storeNames];
      return {
        objectStore: (name) => {
          if (!this.objectStores.has(name)) {
            this.objectStores.set(name, new MockIDBObjectStore(name));
          }
          return this.objectStores.get(name);
        },
        mode: mode
      };
    }
  }

  class MockIDBFactory {
    open(name, version) {
      const request = new MockIDBRequest();
      
      setTimeout(() => {
        const db = new MockIDBDatabase();
        request.result = db;
        request.readyState = 'done';
        
        // Вызываем onupgradeneeded если нужно
        if (request.onupgradeneeded) {
          request.onupgradeneeded({ target: { result: db } });
        }
        
        // Вызываем onsuccess
        if (request.onsuccess) {
          request.onsuccess({ target: { result: db } });
        }
      }, 0);

      return request;
    }

    deleteDatabase(name) {
      return new MockIDBRequest();
    }
  }

  global.indexedDB = new MockIDBFactory();
  global.IDBKeyRange = MockIDBKeyRange;
}
