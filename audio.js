// Built-in Web Audio Synthesizer for "Jingle Bells"
let audioCtx = null;
let isMusicPlaying = false;
let musicInterval = null;
let noteIndex = 0;

// Jingle Bells notes (Frequency in Hz, Duration in ms)
const jingleBells = [
    { f: 329.63, d: 250 }, { f: 329.63, d: 250 }, { f: 329.63, d: 500 },
    { f: 329.63, d: 250 }, { f: 329.63, d: 250 }, { f: 329.63, d: 500 },
    { f: 329.63, d: 250 }, { f: 392.00, d: 250 }, { f: 261.63, d: 350 }, { f: 293.66, d: 150 }, { f: 329.63, d: 800 },
    { f: 349.23, d: 250 }, { f: 349.23, d: 250 }, { f: 349.23, d: 350 }, { f: 349.23, d: 150 },
    { f: 349.23, d: 250 }, { f: 329.63, d: 250 }, { f: 329.63, d: 250 }, { f: 329.63, d: 250 },
    { f: 329.63, d: 250 }, { f: 293.66, d: 250 }, { f: 293.66, d: 250 }, { f: 329.63, d: 250 }, { f: 293.66, d: 500 }, { f: 392.00, d: 500 }
];

function playTone(freq, duration) {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration / 1000);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration / 1000);
}

function scheduleNextNote() {
    if (!isMusicPlaying) return;
    const note = jingleBells[noteIndex];
    playTone(note.f, note.d);
    noteIndex = (noteIndex + 1) % jingleBells.length;
    musicInterval = setTimeout(scheduleNextNote, note.d + 40);
}

function toggleMusic() {
    const btn = document.getElementById("btn-music");
    isMusicPlaying = !isMusicPlaying;

    if (isMusicPlaying) {
        btn.innerHTML = "🔊 Music: ON";
        noteIndex = 0;
        scheduleNextNote();
    } else {
        btn.innerHTML = "🔇 Music: OFF";
        clearTimeout(musicInterval);
    }
}
