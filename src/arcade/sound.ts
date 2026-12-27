// All sound is generated on the spot. Nothing plays until the visitor clicks or presses something.
let ctx: AudioContext | null = null;
let timer = 0;

const audio = () => {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

function tone(freq: number, at: number, len: number, type: OscillatorType, vol: number) {
  const a = audio(), o = a.createOscillator(), v = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  v.gain.setValueAtTime(vol, at);
  v.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(v).connect(a.destination);
  o.start(at);
  o.stop(at + len);
}

export const coin = () => { const t = audio().currentTime; tone(988, t, 0.08, 'square', 0.05); tone(1319, t + 0.08, 0.35, 'square', 0.05); };
export const meow = () => { const t = audio().currentTime; tone(620, t, 0.12, 'triangle', 0.09); tone(820, t + 0.09, 0.14, 'triangle', 0.09); tone(540, t + 0.2, 0.25, 'triangle', 0.08); };
export const whirr = () => { const t = audio().currentTime; for (let i = 0; i < 12; i++) tone(180 + (i % 2) * 40 + i * 8, t + i * 0.09, 0.08, 'square', 0.025); };

// A short loop in A minor: bass, arpeggio, a bit of tune on top.
const bass = [57, 57, 53, 53, 48, 48, 55, 55], tune = [76, 0, 74, 72, 0, 69, 72, 0, 74, 0, 72, 69, 67, 0, 69, 0];
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);

export const music = {
  on: false,
  toggle() {
    this.on = !this.on;
    clearInterval(timer);
    if (!this.on) return;
    let step = 0, next = audio().currentTime + 0.05;
    timer = window.setInterval(() => {
      while (next < audio().currentTime + 0.25) {
        const root = bass[Math.floor(step / 8) % 8]!;
        if (step % 2 === 0) tone(hz(root - 12), next, 0.2, 'triangle', 0.09);
        tone(hz(root + [0, 7, 12, 7][step % 4]!), next, 0.1, 'square', 0.014);
        const n = tune[step % 16]!;
        if (n && Math.floor(step / 32) % 2) tone(hz(n), next, 0.22, 'square', 0.02);
        next += 0.135;
        step++;
      }
    }, 60);
  },
};
