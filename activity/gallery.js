// Media Vault Controller - Category Filters, Dynamic Grids & Lightbox Viewer

document.addEventListener("DOMContentLoaded", () => {
    const galleryGrid = document.getElementById("gallery-grid");
    const emptyState = document.getElementById("empty-state");
    const tabBtns = document.querySelectorAll(".tab-btn");

    // Lightbox Elements
    const lightbox = document.getElementById("lightbox");
    const lightboxContent = document.getElementById("lightbox-content");
    const lightboxClose = document.getElementById("lightbox-close");
    const lightboxDownload = document.getElementById("lightbox-download");
    const lightboxDelete = document.getElementById("lightbox-delete");

    let mediaCache = []; // in-memory store for instant sorting & filtering
    let activeFilter = "all";
    let activeLightboxItem = null;

    // 1. Fetch Media from database
    dbPromise.then((database) => {
        fetchMediaFromDB(database);
    }).catch(err => {
        console.error("Database connection failed in gallery:", err);
    });

    function fetchMediaFromDB(database) {
        const txnObject = database.transaction("Media", "readonly");
        const mediaTable = txnObject.objectStore("Media");
        const cursorObject = mediaTable.openCursor();
        
        mediaCache = [];

        cursorObject.onsuccess = function (e) {
            const cursor = cursorObject.result;
            if (cursor) {
                mediaCache.push(cursor.value);
                cursor.continue();
            } else {
                // Sorting: newest items first (chronological order)
                mediaCache.sort((a, b) => b.mid - a.mid);
                renderGallery();
            }
        };

        cursorObject.onerror = function (err) {
            console.error("Error reading media database cursor:", err);
        };
    }

    // 2. Render Grid
    function renderGallery() {
        galleryGrid.innerHTML = "";
        
        // Filter elements
        const filteredItems = mediaCache.filter(item => {
            if (activeFilter === "all") return true;
            return item.type === activeFilter;
        });

        if (filteredItems.length === 0) {
            emptyState.style.display = "flex";
            galleryGrid.style.display = "none";
            return;
        }

        emptyState.style.display = "none";
        galleryGrid.style.display = "grid";

        filteredItems.forEach(item => {
            const card = document.createElement("div");
            card.className = "media-card";
            card.dataset.mid = item.mid;

            const contentWrapper = document.createElement("div");
            contentWrapper.className = "media-content";

            // Render different thumbnails based on type
            let badgeText = "Snap";
            let badgeClass = "badge-snap";
            let badgeIcon = '<i class="fa-solid fa-camera"></i>';
            let mediaEl;

            if (item.type === "photo") {
                mediaEl = document.createElement("img");
                mediaEl.src = item.url;
                mediaEl.loading = "lazy";
            } else if (item.type === "photobooth") {
                mediaEl = document.createElement("img");
                mediaEl.src = item.url;
                mediaEl.loading = "lazy";
                badgeText = "Booth";
                badgeClass = "badge-photobooth";
                badgeIcon = '<i class="fa-solid fa-images"></i>';
            } else if (item.type === "video") {
                mediaEl = document.createElement("video");
                // Video Blobs require object URLs to display in video tag
                const objectURL = URL.createObjectURL(item.url);
                mediaEl.src = objectURL;
                mediaEl.preload = "metadata";
                mediaEl.muted = true;
                mediaEl.loop = true;
                
                badgeText = "Clip";
                badgeClass = "badge-video";
                badgeIcon = '<i class="fa-solid fa-video"></i>';

                // Play video thumbnail on card hover
                card.addEventListener("mouseenter", () => mediaEl.play().catch(() => {}));
                card.addEventListener("mouseleave", () => {
                    mediaEl.pause();
                    mediaEl.currentTime = 0;
                });
            }

            contentWrapper.appendChild(mediaEl);

            // Add Badge overlay
            const badge = document.createElement("div");
            badge.className = `media-badge ${badgeClass}`;
            badge.innerHTML = `${badgeIcon} ${badgeText}`;
            contentWrapper.appendChild(badge);

            // Add Hover Actions Overlay
            const overlay = document.createElement("div");
            overlay.className = "media-actions-overlay";
            
            const viewBtn = document.createElement("button");
            viewBtn.className = "action-icon-btn btn-view-fs";
            viewBtn.innerHTML = '<i class="fa-solid fa-expand"></i>';
            viewBtn.title = "View Fullscreen";
            viewBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                openLightbox(item);
            });

            const downloadBtn = document.createElement("button");
            downloadBtn.className = "action-icon-btn btn-download-card";
            downloadBtn.innerHTML = '<i class="fa-solid fa-download"></i>';
            downloadBtn.title = "Download";
            downloadBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                downloadMediaItem(item);
            });

            const deleteBtn = document.createElement("button");
            deleteBtn.className = "action-icon-btn btn-delete-card";
            deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
            deleteBtn.title = "Delete";
            deleteBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                if (confirm("Are you sure you want to delete this creation?")) {
                    deleteMediaItem(item, card);
                }
            });

            overlay.appendChild(viewBtn);
            overlay.appendChild(downloadBtn);
            overlay.appendChild(deleteBtn);
            contentWrapper.appendChild(overlay);

            card.appendChild(contentWrapper);
            
            // Clicking card itself opens lightbox
            card.addEventListener("click", () => {
                openLightbox(item);
            });

            galleryGrid.appendChild(card);
        });
    }

    // 3. Category Tab Switcher
    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeFilter = btn.dataset.type;
            renderGallery();
        });
    });

    // 4. Download media action
    function downloadMediaItem(item) {
        const a = document.createElement("a");
        if (item.type === "video") {
            a.download = `clip-${item.mid}.webm`;
            a.href = URL.createObjectURL(item.url);
        } else if (item.type === "photobooth") {
            a.download = `photobooth-${item.mid}.png`;
            a.href = item.url;
        } else {
            a.download = `snap-${item.mid}.jpg`;
            a.href = item.url;
        }
        a.click();
    }

    // 5. Delete media action
    function deleteMediaItem(item, cardElement) {
        dbPromise.then((database) => {
            const txnObject = database.transaction("Media", "readwrite");
            const mediaTable = txnObject.objectStore("Media");
            const request = mediaTable.delete(item.mid);

            request.onsuccess = () => {
                // Remove from in-memory cache
                mediaCache = mediaCache.filter(c => c.mid !== item.mid);
                
                // Animate card removal from DOM
                cardElement.style.transform = "scale(0.8)";
                cardElement.style.opacity = "0";
                setTimeout(() => {
                    renderGallery();
                }, 300);

                if (lightbox.style.display === "flex" && activeLightboxItem?.mid === item.mid) {
                    closeLightbox();
                }
            };

            request.onerror = (err) => {
                console.error("Delete database operation failed:", err);
            };
        });
    }

    // 6. Lightbox Fullscreen viewer
    function openLightbox(item) {
        activeLightboxItem = item;
        lightboxContent.innerHTML = "";
        lightbox.style.display = "flex";

        if (item.type === "video") {
            const videoEl = document.createElement("video");
            videoEl.src = URL.createObjectURL(item.url);
            videoEl.controls = true;
            videoEl.autoplay = true;
            videoEl.loop = true;
            lightboxContent.appendChild(videoEl);
        } else {
            const imgEl = document.createElement("img");
            imgEl.src = item.url;
            lightboxContent.appendChild(imgEl);
        }
    }

    function closeLightbox() {
        // Stop any playing video by clearing content
        lightboxContent.innerHTML = "";
        lightbox.style.display = "none";
        activeLightboxItem = null;
    }

    lightboxClose.addEventListener("click", closeLightbox);
    
    // Close lightbox on clicking background dark overlay
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Lightbox download trigger
    lightboxDownload.addEventListener("click", () => {
        if (activeLightboxItem) {
            downloadMediaItem(activeLightboxItem);
        }
    });

    // Lightbox delete trigger
    lightboxDelete.addEventListener("click", () => {
        if (activeLightboxItem) {
            if (confirm("Are you sure you want to delete this creation?")) {
                const card = document.querySelector(`.media-card[data-mid="${activeLightboxItem.mid}"]`);
                deleteMediaItem(activeLightboxItem, card);
            }
        }
    });
});