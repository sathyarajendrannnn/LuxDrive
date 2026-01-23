import '@testing-library/jest-dom';
import 'whatwg-fetch';

// simple localStorage mock
class LocalStorageMock {
  constructor() { this.store = {}; }
  clear() { this.store = {}; }
  getItem(key) { return this.store[key] || null; }
  setItem(key, value) { this.store[key] = value.toString(); }
  removeItem(key) { delete this.store[key]; }
}

global.localStorage = new LocalStorageMock();
