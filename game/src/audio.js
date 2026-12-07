// Tiny WebAudio chimes, synthesized offline. No audio files are loaded.

let audioContext = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function playChime(kind) {
  if (muted) return;
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    const notes = {
      click: [660],
      pickup: [740, 990],
      unlock: [520, 780],
      brew: [440, 660, 880],
      clock: [523, 659, 784, 1046],
      bell: [880, 880, 1174],
      fail: [220],
    }[kind] ?? [660];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = audioContext.currentTime + index * 0.11;
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.4);
    });
  } catch {
    // Sound is decoration; the game stays playable without it.
  }
}
