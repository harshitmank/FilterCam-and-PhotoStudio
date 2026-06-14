// Photobooth Studio Controller - Capturing Session, Drag & Rotate Physics, Slot Filters & Canvas Cover Compiling

document.addEventListener("DOMContentLoaded", async () => {
    // 1. Navigation & Viewport Switching Elements
    const btnGotoCapture = document.getElementById("btn-goto-capture");
    const btnGotoArrange = document.getElementById("btn-goto-arrange");
    const btnProceedDesign = document.getElementById("btn-proceed-design");
    const viewCaptureStep = document.getElementById("view-capture-step");
    const viewArrangeStep = document.getElementById("view-arrange-step");
    const hintText = document.getElementById("workspace-hint-text");

    // 2. Step 1 (Capture) Elements
    const bigWebcam = document.getElementById("big-webcam");
    const bigCountdown = document.getElementById("big-countdown");
    const btnCaptureSingle = document.getElementById("btn-capture-single");
    const btnCaptureAuto8 = document.getElementById("btn-capture-auto8");
    const timerPills = document.querySelectorAll(".timer-pill");
    const photoPoolGrid = document.getElementById("photo-pool-grid");
    const poolUploadInput = document.getElementById("pool-upload");

    // 3. Step 2 (Arrange) Elements
    const layoutTemplateBtns = document.querySelectorAll(".layout-template-btn");
    const frameFrame = document.getElementById("photobooth-frame");
    const slotsContainer = document.getElementById("slots-container");
    const stickersContainer = document.getElementById("stickers-container");
    const stickersDrawer = document.getElementById("stickers-drawer");
    const slotFilterToolbar = document.getElementById("slot-filter-toolbar");
    const filterOptBtns = document.querySelectorAll(".filter-opt-btn");

    // 4. Styling Controls
    const colorSwatches = document.querySelectorAll(".color-swatch");
    const customColorPicker = document.getElementById("custom-color-picker");
    const borderPaddingSlider = document.getElementById("border-padding-slider");
    const borderPaddingVal = document.getElementById("border-padding-val");
    const cornerRoundnessSlider = document.getElementById("corner-roundness-slider");
    const cornerRoundnessVal = document.getElementById("corner-roundness-val");
    const stickerTabBtns = document.querySelectorAll(".sticker-tab-btn");

    // 5. Save/Export Actions
    const btnSaveVault = document.getElementById("btn-save-vault");
    const btnDownloadStrip = document.getElementById("btn-download-strip");

    // STATE VARIABLES
    let activeStep = 1;
    let photoPool = []; // { url: string, rotation: 0|90|180|270 }
    let activeTimer = 5;
    let activeLayout = "strip";
    let slotsData = []; // [{ imgUrl, filter, rotation }]
    let activeSlotIndex = 0;
    let isWebcamStreaming = false;
    let webcamStreamRef = null;
    let activeSticker = null;
    let isSequenceCapturing = false;
    let templateZoom = 100; // percent
    let isMirrored = true; // camera mirrored by default (selfie mode)

    // Cute Emojis list
    const CUTE_EMOJIS = ["🎀","🐱","🌸","🦋","💖","🍦","🌈","🧸","🍓","🐶","🦄","🍭","✨","🍰","🎈","🕶️","🍕","🍒","⭐","💌","🌺","🎵","🌙","🍀","🎠","🐝","🌻","🏵️","🎪","💫"];

    // Initialize Studio
    await initWebcamStream();
    renderPhotoPool();
    renderSlots();
    initializeStickersDrawer("vector");
    initZoomControls();
    initMirrorToggle();

    // ==========================================
    // PHASE A: STEP WIZARD NAVIGATION
    // ==========================================
    function switchStep(step) {
        if (isSequenceCapturing) return; // lock when capturing
        
        activeStep = step;
        btnGotoCapture.classList.toggle("active", step === 1);
        btnGotoArrange.classList.toggle("active", step === 2);
        
        viewCaptureStep.classList.toggle("active", step === 1);
        viewArrangeStep.classList.toggle("active", step === 2);

        if (step === 1) {
            hintText.textContent = "Step 1: Capture up to 8 photos using the shutter or upload local images into your pool.";
            initWebcamStream(); // resume webcam
        } else {
            hintText.textContent = "Step 2: Choose layout. Click a slot, then select a photo from your pool. Apply filters & add stickers!";
            stopWebcamStream(); // stop webcam to release resources
            renderSlots();
        }
    }

    btnGotoCapture.addEventListener("click", () => switchStep(1));
    btnGotoArrange.addEventListener("click", () => switchStep(2));
    btnProceedDesign.addEventListener("click", () => switchStep(2));

    // ==========================================
    // PHASE B: WEBCAM FEED & CAPTURE SESSION
    // ==========================================
    async function initWebcamStream() {
        if (isWebcamStreaming) return;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480 },
                audio: false
            });
            bigWebcam.srcObject = stream;
            webcamStreamRef = stream;
            isWebcamStreaming = true;
        } catch (err) {
            console.error("Webcam streaming failed:", err);
        }
    }

    function stopWebcamStream() {
        if (webcamStreamRef) {
            webcamStreamRef.getTracks().forEach(track => track.stop());
            bigWebcam.srcObject = null;
            isWebcamStreaming = false;
        }
    }

    // Timer selector pills
    timerPills.forEach(pill => {
        pill.addEventListener("click", () => {
            timerPills.forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            activeTimer = parseInt(pill.dataset.time, 10);
        });
    });

    // Capture Single Snap
    btnCaptureSingle.addEventListener("click", () => {
        if (isSequenceCapturing) return;
        if (photoPool.length >= 8) {
            alert("Your photo pool is full! Delete some images first before capturing.");
            return;
        }
        captureSnapFlow();
    });

    function captureSnapFlow(callback) {
        bigCountdown.classList.add("active");
        let remaining = activeTimer;
        bigCountdown.textContent = remaining;
        
        playBeep(880, 0.1);

        const countdownInterval = setInterval(() => {
            remaining--;
            if (remaining > 0) {
                bigCountdown.textContent = remaining;
                playBeep(880, 0.1);
            } else {
                clearInterval(countdownInterval);
                bigCountdown.classList.remove("active");
                
                // Play shutter snap sound
                playShutter();

                // Flash Shutter Effect
                flashWebcamView();

                // Draw captured video frame — mirror based on user toggle
                const canvas = document.createElement("canvas");
                canvas.width = bigWebcam.videoWidth || 640;
                canvas.height = bigWebcam.videoHeight || 480;
                const ctx = canvas.getContext("2d");
                if (isMirrored) {
                    ctx.translate(canvas.width, 0);
                    ctx.scale(-1, 1);
                }
                ctx.drawImage(bigWebcam, 0, 0, canvas.width, canvas.height);
                const imgDataURL = canvas.toDataURL("image/jpeg");
                
                if (photoPool.length < 8) {
                    photoPool.push({ url: imgDataURL, rotation: 0 });
                    renderPhotoPool();
                }

                if (callback) callback();
            }
        }, 1000);
    }

    function flashWebcamView() {
        const flash = document.createElement("div");
        flash.style.position = "absolute";
        flash.style.top = "0";
        flash.style.left = "0";
        flash.style.width = "100%";
        flash.style.height = "100%";
        flash.style.backgroundColor = "white";
        flash.style.zIndex = "9";
        flash.style.opacity = "1";
        flash.style.transition = "opacity 0.4s ease-out";
        bigWebcam.parentElement.appendChild(flash);
        setTimeout(() => {
            flash.style.opacity = "0";
            setTimeout(() => flash.remove(), 400);
        }, 50);
    }

    // Auto-Capture 8 Shots Sequence
    btnCaptureAuto8.addEventListener("click", () => {
        if (isSequenceCapturing) return;
        
        isSequenceCapturing = true;
        btnCaptureAuto8.disabled = true;
        btnCaptureSingle.disabled = true;
        btnGotoArrange.disabled = true;
        btnProceedDesign.disabled = true;

        photoPool = []; // clear pool to record full fresh sequence
        renderPhotoPool();

        function captureSequence(idx) {
            if (idx >= 8) {
                // Done capturing
                isSequenceCapturing = false;
                btnCaptureAuto8.disabled = false;
                btnCaptureSingle.disabled = false;
                btnGotoArrange.disabled = false;
                btnProceedDesign.disabled = false;
                alert("Auto-capture session complete! 8 photos have been added to your pool. Proceed to Design!");
                return;
            }

            captureSnapFlow(() => {
                setTimeout(() => {
                    captureSequence(idx + 1);
                }, 1500); // 1.5 second gap to change poses!
            });
        }

        captureSequence(0);
    });

    // Upload files directly to pool
    poolUploadInput.addEventListener("change", (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        let processed = 0;
        files.forEach(file => {
            if (photoPool.length >= 8) return;
            const reader = new FileReader();
            reader.onload = (event) => {
                photoPool.push({ url: event.target.result, rotation: 0 });
                processed++;
                if (processed === files.length || photoPool.length === 8) renderPhotoPool();
            };
            reader.readAsDataURL(file);
        });
        poolUploadInput.value = "";
    });

    // ==========================================
    // PHASE C: PHOTO POOL RENDERING
    // ==========================================
    function renderPhotoPool() {
        photoPoolGrid.innerHTML = "";
        for (let i = 0; i < 8; i++) {
            const item = document.createElement("div");
            item.className = "pool-item";
            const entry = photoPool[i]; // { url, rotation } or undefined

            if (entry) {
                item.classList.add("filled");

                const img = document.createElement("img");
                img.src = entry.url;
                img.style.transform = `rotate(${entry.rotation}deg)`;
                img.style.transition = "transform 0.3s ease";
                // Cover rotation visual — expand to fill even when rotated
                img.style.objectFit = "cover";
                item.appendChild(img);

                const num = document.createElement("span");
                num.className = "pool-item-num";
                num.textContent = i + 1;
                item.appendChild(num);

                const del = document.createElement("div");
                del.className = "pool-item-delete";
                del.innerHTML = "&times;";
                del.title = "Delete";
                del.addEventListener("click", (e) => { e.stopPropagation(); deleteFromPool(i); });
                item.appendChild(del);

                // Rotate button — cycles 0 → 90 → 180 → 270 → 0
                const rotBtn = document.createElement("button");
                rotBtn.className = "pool-item-rotate";
                rotBtn.innerHTML = "&#x21BB;";
                rotBtn.title = "Rotate 90°";
                rotBtn.addEventListener("click", (e) => {
                    e.stopPropagation();
                    entry.rotation = (entry.rotation + 90) % 360;
                    renderPhotoPool();
                    // Re-render any slot that is using this photo
                    slotsData.forEach((slot, si) => {
                        if (slot && slot.url === entry.url) {
                            slotsData[si].rotation = entry.rotation;
                        }
                    });
                    renderSlots();
                });
                item.appendChild(rotBtn);

                item.addEventListener("click", () => {
                    if (activeStep === 2) assignPoolPhotoToActiveSlot(entry);
                });
            } else {
                item.innerHTML = `<span class="pool-item-num">${i + 1}</span><i class="fa-solid fa-plus placeholder-icon"></i>`;
                item.addEventListener("click", () => { if (activeStep === 1) poolUploadInput.click(); });
            }
            photoPoolGrid.appendChild(item);
        }
    }

    function deleteFromPool(index) {
        photoPool.splice(index, 1);
        renderPhotoPool();
    }

    // ==========================================
    // PHASE D: ARRANGEMENT & SLOT ACTIONS (STEP 2)
    // ==========================================
    function renderSlots() {
        slotsContainer.innerHTML = "";
        
        let count = 4;
        if (activeLayout === "polaroid") {
            count = 1;
        }

        // Adjust dimensions
        frameFrame.className = `photobooth-frame ${activeLayout}-layout`;

        for (let i = 0; i < count; i++) {
            const slot = document.createElement("div");
            slot.className = "photo-slot";
            if (i === activeSlotIndex) {
                slot.classList.add("active");
            }

            // Sync dynamic border radius values from slider
            const r = parseInt(cornerRoundnessSlider.value, 10);
            slot.style.borderRadius = `${r}px`;

            const data = slotsData[i];
            if (data && data.imgUrl) {
                const img = document.createElement("img");
                img.src = data.imgUrl;
                img.alt = `Slot ${i + 1}`;
                img.className = `filter-${data.filter || "normal"}`;
                // Apply pool rotation visually
                if (data.rotation) {
                    img.style.transform = `rotate(${data.rotation}deg)`;
                    // When rotated 90/270 we need to scale to cover without black bars
                    if (data.rotation === 90 || data.rotation === 270) {
                        img.style.width = "100%";
                        img.style.height = "100%";
                        img.style.objectFit = "cover";
                    }
                }
                slot.appendChild(img);
            } else {
                const span = document.createElement("span");
                span.textContent = `Slot ${i + 1}`;
                slot.appendChild(span);
            }

            // Click slot to make it active and adjust filter settings
            slot.addEventListener("click", () => {
                activeSlotIndex = i;
                document.querySelectorAll(".photo-slot").forEach((s, idx) => {
                    s.classList.toggle("active", idx === i);
                });
                
                // Show slot filter toolbar
                slotFilterToolbar.classList.add("visible");
                
                // Highlight filter button matching active slot's filter
                const currentFilter = slotsData[i]?.filter || "normal";
                filterOptBtns.forEach(btn => {
                    btn.classList.toggle("active", btn.dataset.filter === currentFilter);
                });
            });

            slotsContainer.appendChild(slot);
        }

        // Auto-show/hide filter toolbar based on active selections
        if (slotsData[activeSlotIndex]) {
            slotFilterToolbar.classList.add("visible");
            const currentFilter = slotsData[activeSlotIndex]?.filter || "normal";
            filterOptBtns.forEach(btn => {
                btn.classList.toggle("active", btn.dataset.filter === currentFilter);
            });
        } else {
            slotFilterToolbar.classList.remove("visible");
        }
    }

    function assignPoolPhotoToActiveSlot(entry) {
        // entry is { url, rotation } from photoPool
        slotsData[activeSlotIndex] = {
            imgUrl: entry.url,
            rotation: entry.rotation || 0,
            filter: slotsData[activeSlotIndex]?.filter || "normal"
        };
        renderSlots();
        // Advance to next empty slot
        if (activeLayout !== "polaroid") {
            let nextEmpty = -1;
            for (let i = 0; i < 4; i++) {
                if (!slotsData[i] || !slotsData[i].imgUrl) { nextEmpty = i; break; }
            }
            if (nextEmpty !== -1) { activeSlotIndex = nextEmpty; renderSlots(); }
        }
    }

    // Connect Layout Change Buttons
    layoutTemplateBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            layoutTemplateBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeLayout = btn.dataset.layout;
            
            // reset slots data structure
            slotsData = [];
            activeSlotIndex = 0;
            renderSlots();
        });
    });

    // Slot Filters Click Selector
    filterOptBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const filterType = btn.dataset.filter;
            if (slotsData[activeSlotIndex]) {
                slotsData[activeSlotIndex].filter = filterType;
                renderSlots();
            }
        });
    });

    // ==========================================
    // PHASE E: FRAME STYLE CUSTOMIZER
    // ==========================================
    borderPaddingSlider.addEventListener("input", (e) => {
        const val = e.target.value;
        borderPaddingVal.textContent = `${val}px`;
        frameFrame.style.setProperty("--frame-padding", `${val}px`);
        
        // adjust grid spacing dynamically
        const gapVal = Math.max(parseFloat(val) - 8, 4);
        slotsContainer.style.gap = `${gapVal}px`;
    });

    cornerRoundnessSlider.addEventListener("input", (e) => {
        const val = e.target.value;
        cornerRoundnessVal.textContent = `${val}px`;
        frameFrame.style.setProperty("--slot-radius", `${val}px`);
        
        document.querySelectorAll(".photo-slot").forEach(slot => {
            slot.style.borderRadius = `${val}px`;
        });
    });

    // Preset color swatches
    colorSwatches.forEach(swatch => {
        swatch.addEventListener("click", () => {
            colorSwatches.forEach(s => s.classList.remove("active"));
            swatch.classList.add("active");
            
            const color = swatch.dataset.color;
            if (color === "gradient") {
                frameFrame.style.background = "linear-gradient(135deg, #ff99c8, #fcf6bd, #d0f4de, #a9def9, #e4c1f9)";
            } else {
                frameFrame.style.background = color;
                frameFrame.style.backgroundColor = color;
            }
        });
    });

    // Any color background picker
    customColorPicker.addEventListener("input", (e) => {
        colorSwatches.forEach(s => s.classList.remove("active"));
        frameFrame.style.background = e.target.value;
        frameFrame.style.backgroundColor = e.target.value;
    });

    // ==========================================
    // PHASE F: TABBED STICKERS & CUTE EMOJIS
    // ==========================================
    stickerTabBtns.forEach(tabBtn => {
        tabBtn.addEventListener("click", () => {
            stickerTabBtns.forEach(b => b.classList.remove("active"));
            tabBtn.classList.add("active");
            initializeStickersDrawer(tabBtn.dataset.tab);
        });
    });

    function initializeStickersDrawer(tabType) {
        stickersDrawer.innerHTML = "";
        
        if (tabType === "vector") {
            // Render SVGs from stickers.js
            STICKERS.forEach(sticker => {
                const item = document.createElement("div");
                item.className = "sticker-item";
                item.dataset.id = sticker.id;
                item.innerHTML = sticker.svg;
                item.title = sticker.name;
                item.addEventListener("click", () => {
                    spawnSticker(sticker);
                });
                stickersDrawer.appendChild(item);
            });
        } else if (tabType === "emoji") {
            // Render cute emojis list
            CUTE_EMOJIS.forEach((emoji, idx) => {
                const item = document.createElement("div");
                item.className = "sticker-item emoji-item";
                item.textContent = emoji;
                item.title = "Emoji Sticker";
                item.addEventListener("click", () => {
                    spawnEmoji(emoji);
                });
                stickersDrawer.appendChild(item);
            });
        }
    }

    function spawnEmoji(emoji) {
        // Create an SVG text wrapper to draw emoji in vector format cleanly
        const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
            <text x="50" y="75" font-size="70" text-anchor="middle" dominant-baseline="middle">${emoji}</text>
        </svg>`;
        spawnSticker({
            id: `emoji-${Date.now()}`,
            svg: svgMarkup,
            name: "Emoji"
        });
    }

    function spawnSticker(stickerObj) {
        const wrapper = document.createElement("div");
        wrapper.className = "sticker-wrapper";
        wrapper.style.width = "80px";
        wrapper.style.height = "80px";
        
        // Center position spawn coordinates
        const frameRect = frameFrame.getBoundingClientRect();
        const initialLeft = (frameRect.width / 2) - 40;
        const initialTop = (frameRect.height / 3) - 40;
        wrapper.style.left = `${initialLeft}px`;
        wrapper.style.top = `${initialTop}px`;
        
        wrapper.dataset.angle = "0";
        wrapper.dataset.id = stickerObj.id;
        wrapper.dataset.svgMarkup = stickerObj.svg; // save raw markup for compiling later

        wrapper.innerHTML = stickerObj.svg;

        // Anchor handles
        const deleteAnchor = document.createElement("div");
        deleteAnchor.className = "sticker-control delete-anchor";
        deleteAnchor.innerHTML = '<i class="fa-solid fa-xmark"></i>';
        deleteAnchor.title = "Delete";

        const scaleAnchor = document.createElement("div");
        scaleAnchor.className = "sticker-control scale-anchor";
        scaleAnchor.innerHTML = '<i class="fa-solid fa-up-right-and-down-left-from-center"></i>';
        scaleAnchor.title = "Scale";

        const rotateAnchor = document.createElement("div");
        rotateAnchor.className = "sticker-control rotate-anchor";
        rotateAnchor.innerHTML = '<i class="fa-solid fa-rotate"></i>';
        rotateAnchor.title = "Rotate";

        wrapper.appendChild(deleteAnchor);
        wrapper.appendChild(scaleAnchor);
        wrapper.appendChild(rotateAnchor);

        stickersContainer.appendChild(wrapper);
        selectSticker(wrapper);

        bindStickerEvents(wrapper, deleteAnchor, scaleAnchor, rotateAnchor);
    }

    function selectSticker(wrapper) {
        if (activeSticker) {
            activeSticker.classList.remove("active");
        }
        activeSticker = wrapper;
        if (activeSticker) {
            activeSticker.classList.add("active");
        }
    }

    // Global click-away deselect
    document.addEventListener("pointerdown", (e) => {
        if (!e.target.closest(".sticker-wrapper") && !e.target.closest(".sticker-item")) {
            selectSticker(null);
        }
    });

    // ==========================================
    // PHASE G: INTERACTIVE DRAG/SCALE/ROTATE MATH
    // ==========================================
    function bindStickerEvents(wrapper, deleteAnchor, scaleAnchor, rotateAnchor) {
        // 1. Delete Trigger
        deleteAnchor.addEventListener("click", (e) => {
            e.stopPropagation();
            if (activeSticker === wrapper) activeSticker = null;
            wrapper.remove();
        });

        // 2. Drag Move Trigger
        wrapper.addEventListener("pointerdown", (e) => {
            if (e.target.closest(".sticker-control")) return;
            e.preventDefault();
            selectSticker(wrapper);

            const startX = e.clientX;
            const startY = e.clientY;
            const startLeft = parseFloat(wrapper.style.left) || 0;
            const startTop = parseFloat(wrapper.style.top) || 0;

            function onPointerMove(ev) {
                const dx = ev.clientX - startX;
                const dy = ev.clientY - startY;
                wrapper.style.left = `${startLeft + dx}px`;
                wrapper.style.top = `${startTop + dy}px`;
            }

            function onPointerUp() {
                document.removeEventListener("pointermove", onPointerMove);
                document.removeEventListener("pointerup", onPointerUp);
            }

            document.addEventListener("pointermove", onPointerMove);
            document.addEventListener("pointerup", onPointerUp);
        });

        // 3. Aspect Ratio Scaling
        scaleAnchor.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation();

            const startX = e.clientX;
            const startWidth = parseFloat(wrapper.style.width);
            const startHeight = parseFloat(wrapper.style.height);
            const aspectRatio = startHeight / startWidth;

            function onPointerMove(ev) {
                const dx = ev.clientX - startX;
                const newWidth = Math.max(30, Math.min(startWidth + dx * 2, 350));
                const newHeight = newWidth * aspectRatio;

                wrapper.style.width = `${newWidth}px`;
                wrapper.style.height = `${newHeight}px`;
            }

            function onPointerUp() {
                document.removeEventListener("pointermove", onPointerMove);
                document.removeEventListener("pointerup", onPointerUp);
            }

            document.addEventListener("pointermove", onPointerMove);
            document.addEventListener("pointerup", onPointerUp);
        });

        // 4. Smooth Rotation using Pointer angle delta
        rotateAnchor.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            e.stopPropagation();

            // Calculate center of sticker wrapper in screen coords
            const rect = wrapper.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            // Get initial angle of pointer relative to center
            const startAngleRad = Math.atan2(e.clientY - centerY, e.clientX - centerX);
            const startRotationDeg = parseFloat(wrapper.dataset.angle || 0);

            function onPointerMove(ev) {
                const currentAngleRad = Math.atan2(ev.clientY - centerY, ev.clientX - centerX);
                const deltaAngleRad = currentAngleRad - startAngleRad;
                
                // Add delta to original starting angle
                const newAngleDeg = startRotationDeg + (deltaAngleRad * (180 / Math.PI));
                
                wrapper.dataset.angle = newAngleDeg;
                wrapper.style.transform = `rotate(${newAngleDeg}deg)`;
            }

            function onPointerUp() {
                document.removeEventListener("pointermove", onPointerMove);
                document.removeEventListener("pointerup", onPointerUp);
            }

            document.addEventListener("pointermove", onPointerMove);
            document.addEventListener("pointerup", onPointerUp);
        });
    }

    // ==========================================
    // PHASE H: CANVAS COMPILER ENGINE
    // ==========================================
    function compilePhotoboothCanvas() {
        return new Promise((resolve, reject) => {
            const frameW = frameFrame.offsetWidth;
            const frameH = frameFrame.offsetHeight;

            if (frameW === 0 || frameH === 0) {
                reject("Invalid workspace dimensions");
                return;
            }

            const scale = 2; // High-resolution export scale multiplier
            const canvas = document.createElement("canvas");
            canvas.width = frameW * scale;
            canvas.height = frameH * scale;
            const ctx = canvas.getContext("2d");
            ctx.scale(scale, scale);

            // 1. Draw Frame background color/gradient
            const style = window.getComputedStyle(frameFrame);
            const bg = style.background || style.backgroundColor;

            if (bg.includes("linear-gradient")) {
                const grad = ctx.createLinearGradient(0, 0, frameW, frameH);
                grad.addColorStop(0, '#ff99c8');
                grad.addColorStop(0.25, '#fcf6bd');
                grad.addColorStop(0.5, '#d0f4de');
                grad.addColorStop(0.75, '#a9def9');
                grad.addColorStop(1, '#e4c1f9');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, frameW, frameH);
            } else {
                ctx.fillStyle = style.backgroundColor || "#0b0f24";
                ctx.fillRect(0, 0, frameW, frameH);
            }

            // 2. Draw Slots Photos (with dynamic cover resizing and slot filters applied)
            const slots = slotsContainer.querySelectorAll(".photo-slot");
            const frameRect = frameFrame.getBoundingClientRect();
            const drawPromises = [];

            slots.forEach((slot, index) => {
                const data = slotsData[index];
                if (!data || !data.imgUrl) return;

                const slotRect = slot.getBoundingClientRect();
                const x = slotRect.left - frameRect.left;
                const y = slotRect.top - frameRect.top;
                const w = slotRect.width;
                const h = slotRect.height;
                const radius = parseFloat(window.getComputedStyle(slot).borderRadius) || 0;

                const drawPromise = new Promise((res) => {
                    const img = new Image();
                    img.onload = () => {
                        ctx.save();
                        
                        // Clip corners if slot roundness is active
                        if (radius > 0) {
                            drawRoundedRectPath(ctx, x, y, w, h, radius);
                            ctx.clip();
                        }

                        // Apply Context Filters depending on slot configuration
                        if (data.filter === "bw1") {
                            ctx.filter = "grayscale(100%) contrast(140%) brightness(95%)";
                        } else if (data.filter === "bw2") {
                            ctx.filter = "grayscale(80%) sepia(30%) contrast(105%) brightness(90%)";
                        } else if (data.filter === "brighten") {
                            ctx.filter = "brightness(120%) contrast(105%)";
                        } else if (data.filter === "bright") {
                            ctx.filter = "brightness(130%) saturate(120%) contrast(105%)";
                        } else {
                            ctx.filter = "none";
                        }

                        // Draw image using COVER resizing + apply photo rotation if set
                        const rotDeg = data.rotation || 0;
                        if (rotDeg !== 0) {
                            const cx = x + w / 2;
                            const cy = y + h / 2;
                            ctx.translate(cx, cy);
                            ctx.rotate(rotDeg * Math.PI / 180);
                            ctx.translate(-cx, -cy);
                        }
                        // For 90/270 rotations, swap w/h for cover crop so image fills rotated slot
                        if (rotDeg === 90 || rotDeg === 270) {
                            drawCoverImage(ctx, img, x, y, h, w); // swap w/h for natural orientation
                            // Re-center: translate to shift back
                        } else {
                            drawCoverImage(ctx, img, x, y, w, h);
                        }

                        ctx.restore();
                        res();
                    };
                    img.onerror = () => res(); // fallback ignore
                    img.src = data.imgUrl;
                });
                drawPromises.push(drawPromise);
            });

            // 3. Draw Stickers/Emojis
            const stickers = stickersContainer.querySelectorAll(".sticker-wrapper");
            stickers.forEach(sticker => {
                const rect = sticker.getBoundingClientRect();
                const w = rect.width;
                const h = rect.height;
                const cx = (rect.left + rect.width / 2) - frameRect.left;
                const cy = (rect.top + rect.height / 2) - frameRect.top;
                const angleDeg = parseFloat(sticker.dataset.angle || 0);
                const angleRad = angleDeg * Math.PI / 180;
                const svgMarkup = sticker.dataset.svgMarkup;

                const drawStickerPromise = new Promise((res) => {
                    const img = new Image();
                    img.onload = () => {
                        ctx.save();
                        ctx.translate(cx, cy);
                        ctx.rotate(angleRad);
                        ctx.drawImage(img, -w / 2, -h / 2, w, h);
                        ctx.restore();
                        res();
                    };
                    img.onerror = () => res();
                    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgMarkup);
                });
                drawPromises.push(drawStickerPromise);
            });

            Promise.all(drawPromises).then(() => {
                resolve(canvas.toDataURL("image/png"));
            }).catch(reject);
        });
    }

    // Helper: Draw rounded corners path
    function drawRoundedRectPath(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    // Helper: Draw Image Cover fit algorithm on Canvas
    function drawCoverImage(ctx, img, x, y, w, h) {
        const imgW = img.width;
        const imgH = img.height;
        const imgRatio = imgW / imgH;
        const slotRatio = w / h;
        
        let srcX = 0, srcY = 0, srcW = imgW, srcH = imgH;
        
        if (imgRatio > slotRatio) {
            // Image is wider than slot: crop horizontal sides
            srcW = imgH * slotRatio;
            srcX = (imgW - srcW) / 2;
        } else {
            // Image is taller than slot: crop top/bottom
            srcH = imgW / slotRatio;
            srcY = (imgH - srcH) / 2;
        }
        
        ctx.drawImage(img, srcX, srcY, srcW, srcH, x, y, w, h);
    }

    // ==========================================
    // PHASE I: EXPORT SAVE & DOWNLOAD TRIGGERS
    // ==========================================
    btnSaveVault.addEventListener("click", () => {
        const hasPhotos = slotsData.some(d => d && d.imgUrl);
        if (!hasPhotos) {
            alert("Your templates must contain at least one photo before saving to the vault.");
            return;
        }

        btnSaveVault.disabled = true;
        btnSaveVault.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';

        compilePhotoboothCanvas().then(finalDataURL => {
            return addMediaToDB(finalDataURL, "photobooth");
        }).then(() => {
            alert("Photobooth strip saved to your Media Vault successfully!");
            btnSaveVault.disabled = false;
            btnSaveVault.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Save to Vault';
        }).catch(err => {
            console.error("Save to vault failed:", err);
            alert("An error occurred while saving to the vault.");
            btnSaveVault.disabled = false;
            btnSaveVault.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Save to Vault';
        });
    });

    btnDownloadStrip.addEventListener("click", () => {
        const hasPhotos = slotsData.some(d => d && d.imgUrl);
        if (!hasPhotos) {
            alert("Your templates must contain at least one photo before downloading.");
            return;
        }

        btnDownloadStrip.disabled = true;
        btnDownloadStrip.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Exporting...';

        compilePhotoboothCanvas().then(finalDataURL => {
            const a = document.createElement("a");
            a.download = `photobooth-${Date.now()}.png`;
            a.href = finalDataURL;
            a.click();
            
            btnDownloadStrip.disabled = false;
            btnDownloadStrip.innerHTML = '<i class="fa-solid fa-download"></i> Download PNG';
        }).catch(err => {
            console.error("Export canvas failed:", err);
            alert("An error occurred during canvas compilation.");
            btnDownloadStrip.disabled = false;
            btnDownloadStrip.innerHTML = '<i class="fa-solid fa-download"></i> Download PNG';
        });
    });

    // Handle initial padding settings
    borderPaddingSlider.dispatchEvent(new Event("input"));
    cornerRoundnessSlider.dispatchEvent(new Event("input"));

    // ==========================================
    // TEMPLATE ZOOM CONTROLS
    // ==========================================
    function initZoomControls() {
        const zoomSlider = document.getElementById("template-zoom-slider");
        const zoomLabel = document.getElementById("zoom-label");
        const zoomInBtn = document.getElementById("zoom-in-btn");
        const zoomOutBtn = document.getElementById("zoom-out-btn");
        const zoomResetBtn = document.getElementById("zoom-reset-btn");
        if (!zoomSlider) return;

        function applyZoom(val) {
            templateZoom = Math.max(50, Math.min(150, val));
            zoomSlider.value = templateZoom;
            zoomLabel.textContent = `${templateZoom}%`;
            frameFrame.style.transform = `scale(${templateZoom / 100})`;
            frameFrame.style.transformOrigin = "center top";
        }

        zoomSlider.addEventListener("input", (e) => applyZoom(parseInt(e.target.value)));
        zoomInBtn.addEventListener("click", () => applyZoom(templateZoom + 10));
        zoomOutBtn.addEventListener("click", () => applyZoom(templateZoom - 10));
        zoomResetBtn.addEventListener("click", () => applyZoom(100));
    }

    // ==========================================
    // MIRROR TOGGLE
    // ==========================================
    function initMirrorToggle() {
        const btn = document.getElementById("btn-mirror-toggle");
        if (!btn) return;

        function applyMirror() {
            // Toggle the CSS scaleX on the live preview
            bigWebcam.style.transform = isMirrored ? "scaleX(-1)" : "scaleX(1)";
            btn.classList.toggle("active", isMirrored);
            btn.innerHTML = isMirrored
                ? '<i class="fa-solid fa-left-right"></i> Mirror: ON'
                : '<i class="fa-solid fa-left-right"></i> Mirror: OFF';
        }

        btn.addEventListener("click", () => {
            isMirrored = !isMirrored;
            applyMirror();
        });

        // Apply initial mirrored state (ON by default)
        applyMirror();
    }
});
