// Web Audio API Sound Synthesizer for Camera Shutter & Countdown Beeps

let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
}

// Synthesize a clean electronic beep for countdown ticks
function playBeep(frequency = 880, duration = 0.1) {
    try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, ctx.currentTime);
        
        // Fast volume envelope to avoid clicking clicks
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + duration);
    } catch (e) {
        console.error("Audio beep synthesis failed:", e);
    }
}

// Synthesize a mechanical shutter click using high-passed white noise
function playShutter() {
    try {
        const ctx = getAudioContext();
        
        // Create 0.15s buffer of white noise
        const bufferSize = ctx.sampleRate * 0.15;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = buffer;

        // Bandpass filter to sculpt the noise into a metallic click
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1500;
        filter.Q.value = 1.5;

        // Gain node for volume envelope
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.6, ctx.currentTime);
        // Fast decay for the initial snap
        gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.05);
        // Slightly slower decay for the mechanical ring
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

        noiseNode.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noiseNode.start();
    } catch (e) {
        console.error("Audio shutter synthesis failed:", e);
    }
}
