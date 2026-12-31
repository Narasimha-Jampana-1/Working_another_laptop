// ==========================================
// 1. INDEXEDDB CONFIGURATION
// ==========================================

// 1.1 Database name and store constants
const DB_NAME = "snr_social_media_db";
const DB_VERSION = 1;
const STORE_NAME = "uploaded_media";


// ==========================================
// 2. DATABASE CONNECTION
// ==========================================

// 2.1 IndexedDB database open chestundi leda create chestundi
function openMediaDB() {
    // 2.1.1 Promise return chestundi async/await kosam
    return new Promise((resolve, reject) => {
        // 2.1.2 Browser support check
        if (!window.indexedDB) {
            reject(new Error("IndexedDB is not supported in this browser."));
            return;
        }

        // 2.1.3 Open request start chestundi
        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        // 2.1.4 First time setup lo objectStore create chestundi
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: "id" });
            }
        };

        // 2.1.5 Success handler
        request.onsuccess = () => resolve(request.result);

        // 2.1.6 Error handler
        request.onerror = () => reject(request.error || new Error("Failed to open IndexedDB."));
    });
}


// ==========================================
// 3. MEDIA CRUD OPERATIONS
// ==========================================

// 3.1 Uploaded file (Blob/DataURL) ni IndexedDB lo save chestundi
export async function saveMediaToDB(id, fileOrBlob, meta = {}) {
    // 3.1.1 DB open chestundi
    const db = await openMediaDB();

    // 3.1.2 Read-write transaction create chestundi
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        const store = tx.objectStore(STORE_NAME);

        // 3.1.3 Record object store lo put chestundi
        const req = store.put({
            id,
            blob: fileOrBlob,
            type: fileOrBlob.type || meta.type || "image/png",
            createdAt: new Date().toISOString()
        });

        req.onsuccess = () => resolve(id);
        req.onerror = () => reject(req.error || new Error("Storage quota exceeded."));
    });
}

// 3.2 ID dwara media blob read chesi temporary ObjectURL return chestundi
export async function getMediaUrlFromDB(id) {
    // 3.2.1 DB open chestundi
    const db = await openMediaDB();

    // 3.2.2 Read-only transaction lo fetch chestundi
    return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);

        req.onsuccess = () => {
            const record = req.result;
            if (record && record.blob) {
                resolve(URL.createObjectURL(record.blob));
            } else {
                resolve(null);
            }
        };

        req.onerror = () => reject(req.error || new Error("Failed to read media."));
    });
}

// 3.3 File object ni persistent DataURL ga convert cheyadaniki helper (small avatars/stories kosam)
export function fileToDataUrl(file) {
    // 3.3.1 FileReader promise wrapper
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error("Could not read file."));
        reader.readAsDataURL(file);
    });
}
