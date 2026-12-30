interface CacheRecord<T> {
	key: string;
	indexVersion: string;
	value: T;
	storedAt: number;
}

const DB_NAME = 'etso-texoro-search-cache';
const OPEN_TIMEOUT_MS = 2000;
const DB_VERSION = 1;
const JSON_STORE = 'json';
const TEXT_STORE = 'texts';

const openDatabase = async (name: string): Promise<IDBDatabase | null> => {
	if (typeof indexedDB === 'undefined') return null;

	return new Promise<IDBDatabase | null>((resolve) => {
		const request = indexedDB.open(name, DB_VERSION);
		let abandoned = false;
		const fallback = () => {
			abandoned = true;
			clearTimeout(timer);
			resolve(null);
		};
		const timer = setTimeout(fallback, OPEN_TIMEOUT_MS);
		request.onerror = request.onblocked = fallback;
		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(JSON_STORE)) {
				db.createObjectStore(JSON_STORE, { keyPath: 'key' });
			}
			if (!db.objectStoreNames.contains(TEXT_STORE)) {
				db.createObjectStore(TEXT_STORE, { keyPath: 'key' });
			}
		};
		request.onsuccess = () => {
			clearTimeout(timer);
			const db = request.result;
			if (abandoned) return db.close();
			db.onversionchange = () => db.close();
			resolve(db);
		};
	});
};

const txDone = async (tx: IDBTransaction): Promise<void> =>
	new Promise((resolve, reject) => {
		tx.oncomplete = () => resolve();
		tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
		tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
	});

export class IndexedDbCache {
	#dbPromise: Promise<IDBDatabase | null>;

	constructor(name = DB_NAME) {
		this.#dbPromise = openDatabase(name).catch(() => null);
	}

	// Cache failures must never interrupt a search or prevent a network fetch.
	async #use<T>(operation: (db: IDBDatabase) => Promise<T>, fallback: T): Promise<T> {
		const db = await this.#dbPromise;
		if (!db) return fallback;
		try {
			return await operation(db);
		} catch {
			return fallback;
		}
	}

	#get<T>(store: string, key: string, indexVersion: string): Promise<T | null> {
		return this.#use((db) => new Promise<T | null>((resolve) => {
			const tx = db.transaction(store, 'readonly');
			const request = tx.objectStore(store).get(key);
			tx.onabort = request.onerror = () => resolve(null);
			request.onsuccess = () => {
				const record = request.result as CacheRecord<T> | undefined;
				resolve(record && record.indexVersion === indexVersion ? record.value : null);
			};
		}), null);
	}

	#set<T>(store: string, key: string, indexVersion: string, value: T): Promise<void> {
		return this.#use((db) => {
			const tx = db.transaction(store, 'readwrite');
			tx.objectStore(store).put({ key, indexVersion, value, storedAt: Date.now() });
			return txDone(tx);
		}, undefined);
	}

	getJson<T>(key: string, indexVersion: string): Promise<T | null> {
		return this.#get<T>(JSON_STORE, key, indexVersion);
	}

	setJson<T>(key: string, indexVersion: string, value: T): Promise<void> {
		return this.#set(JSON_STORE, key, indexVersion, value);
	}

	getText(key: string, indexVersion: string): Promise<string | null> {
		return this.#get<string>(TEXT_STORE, key, indexVersion);
	}

	setText(key: string, indexVersion: string, value: string): Promise<void> {
		return this.#set(TEXT_STORE, key, indexVersion, value);
	}

	async clearMismatchedVersion(currentVersion: string): Promise<void> {
		for (const storeName of [JSON_STORE, TEXT_STORE]) {
			await this.#use((db) => {
				const tx = db.transaction(storeName, 'readwrite');
				const request = tx.objectStore(storeName).openCursor();
				request.onsuccess = () => {
					const cursor = request.result;
					if (!cursor) return;
					if (cursor.value.indexVersion !== currentVersion) cursor.delete();
					cursor.continue();
				};
				return txDone(tx);
			}, undefined);
		}
	}
}
