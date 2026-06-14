let db;
let dbPromise = new Promise((resolve, reject) => {
    let dbOpenRequest = indexedDB.open('Gallery', 1);
    
    dbOpenRequest.onupgradeneeded = function(e) {
        db = e.target.result;
        if (!db.objectStoreNames.contains('Media')) {
            db.createObjectStore('Media', { keyPath: 'mid' });
        }
    };

    dbOpenRequest.onsuccess = function(e) {
        db = e.target.result;
        resolve(db);
    };

    dbOpenRequest.onerror = function(e) {
        console.error("Database open error:", e);
        reject(e);
    };
});

function addMediaToDB(mediaURL, mediaType) {
    return dbPromise.then((database) => {
        return new Promise((resolve, reject) => {
            let txnObject = database.transaction("Media", "readwrite");
            let mediaTable = txnObject.objectStore("Media");
            
            // mediaURL can be a Blob (video) or a Base64/DataURL (photo)
            let addRequest = mediaTable.add({ 
                mid: Date.now(), 
                type: mediaType, 
                url: mediaURL 
            });

            addRequest.onsuccess = function() {
                resolve();
            };

            addRequest.onerror = function(e) {
                console.error("Add media transaction failed:", e);
                reject(e);
            };
        });
    });
}