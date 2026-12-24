// Each tone is a loop of notes in Hz (0 is a pause)
export const sounds = {
  bell: [880, 660], chime: [523, 659, 784, 1047], beep: [1000, 0], alarm: [950, 700],
  doorbell: [659, 523, 0, 0], marimba: [392, 523, 659, 523, 0], rising: [440, 554, 659, 880, 1109],
  digital: [1200, 0, 1200, 0, 0, 0], siren: [600, 750, 900, 750], melody: [523, 587, 659, 784, 659, 587],
  soft: [440, 0, 0, 330, 0, 0], urgent: [1400, 1000, 1400, 1000, 0],
};
const defaults = { type: "bell", seconds: 30, volume: 0.7 };
let ctx;
let stopCurrent = () => {};

export const getSettings = () => {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem("sound")) }; } catch { return defaults; }
};
export const saveSettings = (s) => localStorage.setItem("sound", JSON.stringify(s));

// Browsers only allow sound after the user has tapped the page
export const unlock = () => { ctx = ctx || new AudioContext(); ctx.resume(); };
export const stop = () => stopCurrent();

export function play({ type, seconds, volume }) {
  unlock();
  stop();
  const notes = sounds[type] || sounds.bell;
  const gain = ctx.createGain();
  const osc = ctx.createOscillator();
  const start = ctx.currentTime;
  for (let i = 0; i * 0.3 < seconds; i++) {
    const freq = notes[i % notes.length];
    if (freq) osc.frequency.setValueAtTime(freq, start + i * 0.3);
    gain.gain.setValueAtTime(freq ? volume : 0, start + i * 0.3);
  }
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(start + seconds);
  stopCurrent = () => { osc.disconnect(); stopCurrent = () => {}; };
}
