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

  class MockIDBObjectStore {
    constructor(name) {
      this.name = name;
      this.data = new Map();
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

    getAll() {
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

    createIndex() {
      return {};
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
      return {
        objectStore: (name) => {
          if (!this.objectStores.has(name)) {
            this.objectStores.set(name, new MockIDBObjectStore(name));
          }
          return this.objectStores.get(name);
        }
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
}
