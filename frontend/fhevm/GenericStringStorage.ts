export class GenericStringStorage {
  #dbName: string;
  constructor(dbName = "fhevm-storage") {
    this.#dbName = dbName;
  }
  async getItem(key: string): Promise<string | null> {
    try {
      const raw = localStorage.getItem(`${this.#dbName}:${key}`);
      return raw;
    } catch {
      return null;
    }
  }
  async setItem(key: string, value: string) {
    try {
      localStorage.setItem(`${this.#dbName}:${key}`, value);
    } catch {}
  }
}


