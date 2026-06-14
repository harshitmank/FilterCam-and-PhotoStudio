// Camera Studio Controller - Live Stream, Recording, Custom Filters, Zoom & Shutter Timers

document.addEventListener("DOMContentLoaded", async () => {
    // DOM Elements
    const video = document.getElementById("webcam-preview");
    const filterOverlay = document.getElementById("filter-overlay");
    const flashOverlay = document.getElementById("flash-overlay");
    const countdownOverlay = document.getElementById("countdown-overlay");
    const recordingStatus = document.getElementById("recording-status");
    const recordingTime = document.getElementById("recording-time");

    const timerBtns = document.querySelectorAll(".timer-btn");
    const zoomSlider = document.getElementById("zoom-slider");
    const zoomInBtn = document.getElementById("zoom-in-btn");
    const zoomOutBtn = document.getElementById("zoom-out-btn");
    const zoomValueText = document.querySelector(".zoom-value");
    
    const filterCards = document.querySelectorAll(".filter-card");
    const captureBtn = document.getElementById("capture-btn");
    const recordBtn = document.getElementById("record-btn");

    // Camera State Variables
    let mediaStream = null;
    let mediaRecorder = null;
    let recordedChunks = [];
    let isRecording = false;
    let recordingTimerInterval = null;
    let recordingSeconds = 0;

    let currentZoom = 1.0;
    let activeTimer = 0; // default to Off
    let activeFilter = "none";
    let activeFilterColor = "";

    // 1. Initialize Webcam Stream
    try {
        // We request both video and audio for recording. If audio fails or is denied, fall back to video only.
        const constraints = { video: { width: 1280, height: 720 }, audio: true };
        try {
            mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        } catch (audioErr) {
            console.warn("Could not get audio permission, falling back to video only.", audioErr);
            mediaStream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
        }
        
        video.srcObject = mediaStream;
    } catch (err) {
        console.error("Camera access failed:", err);
        alert("Unable to access the webcam. Please ensure camera permissions are enabled.");
    }

    // 2. Zoom Controls
    function updateZoom(val) {
        currentZoom = Math.min(Math.max(parseFloat(val), 1.0), 3.0);
        zoomSlider.value = currentZoom;
        zoomValueText.textContent = `${currentZoom.toFixed(1)}x`;
        video.style.transform = `scale(${currentZoom})`;
    }

    zoomSlider.addEventListener("input", (e) => {
        updateZoom(e.target.value);
    });

    zoomInBtn.addEventListener("click", () => {
        updateZoom(currentZoom + 0.2);
    });

    zoomOutBtn.addEventListener("click", () => {
        updateZoom(currentZoom - 0.2);
    });

    // 3. Shutter Timer Selection
    timerBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            timerBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeTimer = parseInt(btn.dataset.time, 10);
        });
    });

    // 4. Live Filter Card Selection
    filterCards.forEach(card => {
        card.addEventListener("click", () => {
            filterCards.forEach(c => c.classList.remove("active"));
            card.classList.add("active");
            activeFilter = card.dataset.filter;
            
            // Reset filters
            video.style.filter = "none";
            filterOverlay.style.backgroundColor = "transparent";
            activeFilterColor = "";

            if (activeFilter === "none") {
                // Done
            } else if (activeFilter === "yellow") {
                activeFilterColor = "rgba(255, 255, 0, 0.15)";
                filterOverlay.style.backgroundColor = activeFilterColor;
            } else if (activeFilter === "purple") {
                activeFilterColor = "rgba(102, 0, 255, 0.15)";
                filterOverlay.style.backgroundColor = activeFilterColor;
            } else if (activeFilter === "green") {
                activeFilterColor = "rgba(0, 255, 153, 0.15)";
                filterOverlay.style.backgroundColor = activeFilterColor;
            } else if (activeFilter === "blue") {
                activeFilterColor = "rgba(0, 153, 255, 0.15)";
                filterOverlay.style.backgroundColor = activeFilterColor;
            } else if (activeFilter === "red") {
                activeFilterColor = "rgba(255, 0, 0, 0.15)";
                filterOverlay.style.backgroundColor = activeFilterColor;
            } else if (activeFilter === "sepia") {
                video.style.filter = "sepia(0.8)";
            } else if (activeFilter === "grayscale") {
                video.style.filter = "grayscale(1)";
            }
        });
    });

    // 5. Take Photo Logic (with Shutter Flash & Audio Countdown)
    captureBtn.addEventListener("click", () => {
        // Prevent double capture
        if (captureBtn.disabled || isRecording) return;
        
        if (activeTimer > 0) {
            runCountdown(activeTimer, triggerCapture);
        } else {
            triggerCapture();
        }
    });

    function runCountdown(seconds, callback) {
        captureBtn.disabled = true;
        recordBtn.disabled = true;
        countdownOverlay.classList.add("countdown-active");
        
        let remaining = seconds;
        countdownOverlay.textContent = remaining;
        playBeep(880, 0.15); // initial tick

        const interval = setInterval(() => {
            remaining--;
            if (remaining > 0) {
                countdownOverlay.textContent = remaining;
                playBeep(880, 0.15);
            } else {
                clearInterval(interval);
                countdownOverlay.classList.remove("countdown-active");
                captureBtn.disabled = false;
                recordBtn.disabled = false;
                callback();
            }
        }, 1000);
    }

    function triggerCapture() {
        // 1. Play Shutter Audio
        playShutter();

        // 2. Trigger Flash Overlay Animation
        flashOverlay.classList.add("flash-active");
        setTimeout(() => {
            flashOverlay.classList.remove("flash-active");
        }, 400);

        // 3. Render video frame to canvas
        const canvas = document.createElement("canvas");
        // Use natural video dimensions for quality
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        const ctx = canvas.getContext("2d");

        // 3a. Mirroring/transformations (Webcams are usually mirrored, but we match current video styling)
        ctx.save();
        
        // Handle Zoom
        if (currentZoom !== 1.0) {
            ctx.translate(canvas.width / 2, canvas.height / 2);
            ctx.scale(currentZoom, currentZoom);
            ctx.translate(-canvas.width / 2, -canvas.height / 2);
        }

        // Apply visual CSS filters onto the canvas before drawing the frame
        if (activeFilter === "sepia") {
            ctx.filter = "sepia(0.8)";
        } else if (activeFilter === "grayscale") {
            ctx.filter = "grayscale(100%)";
        }

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        // Apply color overlays (soft light blending)
        if (activeFilterColor) {
            ctx.save();
            ctx.globalCompositeOperation = "soft-light";
            ctx.fillStyle = activeFilterColor;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Add a little color opacity backup for visual pop
            ctx.globalCompositeOperation = "source-over";
            ctx.fillStyle = activeFilterColor.replace("0.15", "0.05");
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.restore();
        }

        // 4. Save Image to IndexedDB
        const imageDataURL = canvas.toDataURL("image/jpeg", 0.95);
        addMediaToDB(imageDataURL, "photo")
            .then(() => {
                console.log("Photo saved successfully.");
                // visual confirmation bounce on the gallery button
                const galBtn = document.querySelector(".gallery-nav");
                galBtn.style.transform = "scale(1.1)";
                setTimeout(() => galBtn.style.transform = "none", 300);
            })
            .catch(err => {
                console.error("Failed to save photo:", err);
            });
    }

    // 6. Video Recording Controls
    recordBtn.addEventListener("click", () => {
        if (captureBtn.disabled) return; // ignore if capturing countdown

        if (isRecording) {
            stopRecording();
        } else {
            // If there's a timer set, run it before starting the video record
            if (activeTimer > 0) {
                runCountdown(activeTimer, startRecording);
            } else {
                startRecording();
            }
        }
    });

    function startRecording() {
        if (!mediaStream) return;
        
        isRecording = true;
        recordedChunks = [];
        
        // Set up MediaRecorder options
        let options = { mimeType: "video/webm;codecs=vp9" };
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options = { mimeType: "video/webm;codecs=vp8" };
            if (!MediaRecorder.isTypeSupported(options.mimeType)) {
                options = { mimeType: "video/webm" };
            }
        }

        try {
            mediaRecorder = new MediaRecorder(mediaStream, options);
        } catch (e) {
            console.error("MediaRecorder init failed, falling back to default options", e);
            mediaRecorder = new MediaRecorder(mediaStream);
        }

        mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
                recordedChunks.push(e.data);
            }
        };

        mediaRecorder.onstop = () => {
            const videoBlob = new Blob(recordedChunks, { type: "video/webm" });
            
            // Save video to IndexedDB
            addMediaToDB(videoBlob, "video")
                .then(() => {
                    console.log("Video saved successfully to DB.");
                    const galBtn = document.querySelector(".gallery-nav");
                    galBtn.style.transform = "scale(1.1)";
                    setTimeout(() => galBtn.style.transform = "none", 300);
                })
                .catch(err => {
                    console.error("Failed to save video:", err);
                });
        };

        // Start recording
        mediaRecorder.start();
        
        // Update UI
        recordBtn.classList.add("recording");
        captureBtn.style.pointerEvents = "none";
        captureBtn.style.opacity = "0.4";
        recordingStatus.classList.add("active");
        
        // Start Digital Clock Timer
        recordingSeconds = 0;
        updateRecordingClock();
        recordingTimerInterval = setInterval(() => {
            recordingSeconds++;
            updateRecordingClock();
        }, 1000);
        
        // Play click feedback
        playBeep(440, 0.1);
    }

    function stopRecording() {
        if (!mediaRecorder || !isRecording) return;
        
        isRecording = false;
        mediaRecorder.stop();
        
        // Update UI
        recordBtn.classList.remove("recording");
        captureBtn.style.pointerEvents = "auto";
        captureBtn.style.opacity = "1";
        recordingStatus.classList.remove("active");
        
        // Clear Timer
        clearInterval(recordingTimerInterval);
        
        // Play click feedback
        playBeep(660, 0.1);
    }

    function updateRecordingClock() {
        const mins = Math.floor(recordingSeconds / 60);
        const secs = recordingSeconds % 60;
        const formattedMins = mins.toString().padStart(2, "0");
        const formattedSecs = secs.toString().padStart(2, "0");
        recordingTime.textContent = `${formattedMins}:${formattedSecs}`;
    }
});
