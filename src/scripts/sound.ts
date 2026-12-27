let context: AudioContext | undefined;
let out: GainNode;

const audio = () => {
  if (!context) {
    context = new AudioContext();
    out = context.createGain();
    out.gain.value = 0.5;
    out
      .connect(context.createDynamicsCompressor())
      .connect(context.destination);
  }
  if (context.state === 'suspended') context.resume();
  return context;
};

/** The two notes a real phone plays for each key. */
const tones = (key: string) => {
  const i = '123456789*0#'.indexOf(key);
  return [[697, 770, 852, 941][Math.floor(i / 3)], [1209, 1336, 1477][i % 3]];
};

const envelope = (at: number, volume: number, length: number) => {
  const gain = audio().createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.004);
  gain.gain.setValueAtTime(volume, at + length * 0.6);
  gain.gain.linearRampToValueAtTime(0, at + length);
  gain.connect(out);
  return gain;
};

export const beep = (key: string, at = audio().currentTime, length = 0.16) => {
  const gain = envelope(at, 0.16, length);
  for (const frequency of tones(key)) {
    const tone = audio().createOscillator();
    tone.frequency.value = frequency;
    tone.connect(gain);
    tone.start(at);
    tone.stop(at + length);
  }
};

const kick = (at: number) => {
  const drum = audio().createOscillator();
  drum.frequency.setValueAtTime(160, at);
  drum.frequency.exponentialRampToValueAtTime(44, at + 0.11);
  drum.connect(envelope(at, 0.9, 0.24));
  drum.start(at);
  drum.stop(at + 0.24);
};

const bass = (at: number, key: string) => {
  const filter = audio().createBiquadFilter();
  filter.frequency.setValueAtTime(900, at);
  filter.frequency.exponentialRampToValueAtTime(120, at + 0.1);
  filter.Q.value = 9;
  filter.connect(envelope(at, 0.3, 0.11));
  const tone = audio().createOscillator();
  tone.type = 'sawtooth';
  tone.frequency.value = tones(key)[0] / 16;
  tone.connect(filter);
  tone.start(at);
  tone.stop(at + 0.11);
};

let noise: AudioBuffer | undefined;
const hat = (at: number) => {
  if (!noise) {
    noise = audio().createBuffer(1, 2400, audio().sampleRate);
    noise.getChannelData(0).forEach((_, i, data) => {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    });
  }
  const source = audio().createBufferSource();
  source.buffer = noise;
  const filter = audio().createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  source.connect(filter).connect(envelope(at, 0.25, 0.05));
  source.start(at);
};

export const beat = 60 / 128;
/** Where the eleven digits fall in a bar of sixteen steps. */
const steps = [0, 2, 3, 5, 6, 8, 9, 11, 12, 14, 15];

/** Plays the number as a track, until the returned function is called. */
export const rave = (number: string) => {
  const sixteenth = beat / 4;
  let step = 0;
  let next = audio().currentTime + 0.05;
  const plan = () => {
    // A hidden tab wakes up rarely, so it skips what it missed.
    next = Math.max(next, audio().currentTime);
    while (next < audio().currentTime + 0.2) {
      const digit = number[steps.indexOf(step % 16)];
      if (step % 4 === 0) kick(next);
      if (step % 4 === 2 && step >= 32) hat(next);
      if (digit) beep(digit, next, 0.08);
      if (step >= 16 && step % 4) bass(next, digit ?? '1');
      next += sixteenth;
      step++;
    }
  };
  plan();
  const timer = setInterval(plan, 50);
  return () => clearInterval(timer);
};
