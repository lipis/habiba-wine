let context: AudioContext | undefined;
let out: GainNode;
let echo: DelayNode;
let drive: WaveShaperNode;
let ice: BiquadFilterNode;
let noise: AudioBuffer;

export const beat = 60 / 128;
const bar = beat * 4;

const audio = () => {
  if (!context) {
    context = new AudioContext();
    out = new GainNode(context, { gain: 0.7 });
    ice = new BiquadFilterNode(context, { frequency: 20000, Q: 1 });
    echo = new DelayNode(context, { delayTime: beat * 0.75 });
    const again = new GainNode(context, { gain: 0.3 });
    const glue = new DynamicsCompressorNode(context, {
      threshold: -14,
      ratio: 5,
      attack: 0.004,
      release: 0.12,
    });
    // Overdriven drums and bass are heard on the small speaker of a phone too.
    drive = new WaveShaperNode(context, {
      curve: Float32Array.from(
        { length: 255 },
        (_, i) => Math.tanh((i / 127 - 1) * 4) / 2,
      ),
      oversample: '2x',
    });
    drive.connect(out);
    echo.connect(again).connect(echo);
    again.connect(out);
    out.connect(ice).connect(glue).connect(context.destination);
    noise = new AudioBuffer({ length: 12000, sampleRate: context.sampleRate });
    noise
      .getChannelData(0)
      .forEach((_, i, data) => (data[i] = Math.random() * 2 - 1));
  }
  if (context.state !== 'running') context.resume();
  return context;
};

/** A sound that comes up at once and is gone after its length. */
const fade = (
  at: number,
  volume: number,
  length: number,
  hold = 0,
  driven = false,
) => {
  const gain = new GainNode(audio(), { gain: 0 });
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.003);
  gain.gain.setValueAtTime(volume, at + 0.003 + hold);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  gain.connect(driven ? drive : out);
  return gain;
};

const tone = (
  to: AudioNode,
  at: number,
  length: number,
  frequency: number,
  type: OscillatorType = 'sine',
) => {
  const voice = new OscillatorNode(audio(), { type, frequency });
  voice.connect(to);
  voice.start(at);
  voice.stop(at + length);
  return voice;
};

const hiss = (at: number, volume: number, length: number, from: number) => {
  const source = new AudioBufferSourceNode(audio(), { buffer: noise });
  source
    .connect(
      new BiquadFilterNode(audio(), { type: 'highpass', frequency: from }),
    )
    .connect(fade(at, volume, length));
  source.start(at, 0, length);
};

/** The two notes that a real phone plays for each key. */
const notes = (key: string) => {
  const i = '123456789*0#'.indexOf(key);
  return [[697, 770, 852, 941][Math.floor(i / 3)], [1209, 1336, 1477][i % 3]];
};

/** A key of the phone. */
export const beep = (key: string) => {
  const at = audio().currentTime;
  const gain = fade(at, 0.12, 0.2, 0.12);
  for (const note of notes(key)) tone(gain, at, 0.2, note);
};

/** The same two notes, one octave lower and with an edge. */
const stab = (key: string, at: number) => {
  const filter = new BiquadFilterNode(audio(), { Q: 7 });
  filter.frequency.setValueAtTime(3200, at);
  filter.frequency.exponentialRampToValueAtTime(420, at + 0.13);
  const gain = fade(at, 0.3, 0.15);
  gain.connect(echo);
  filter.connect(gain);
  const clean = fade(at, 0.2, 0.11, 0.05);
  for (const note of notes(key)) {
    tone(filter, at, 0.15, note / 2, 'sawtooth');
    tone(clean, at, 0.11, note);
  }
};

const kick = (at: number) => {
  const drum = tone(fade(at, 1, 0.3, 0.02, true), at, 0.3, 240);
  drum.frequency.setValueAtTime(240, at);
  drum.frequency.exponentialRampToValueAtTime(48, at + 0.09);
  hiss(at, 0.16, 0.012, 2000);
};

const bass = (at: number, note: number) => {
  const filter = new BiquadFilterNode(audio(), { Q: 5 });
  filter.frequency.setValueAtTime(1100, at);
  filter.frequency.exponentialRampToValueAtTime(160, at + 0.1);
  filter.connect(fade(at, 0.16, 0.115, 0, true));
  tone(filter, at, 0.115, note, 'sawtooth');
};

const clap = (at: number, volume = 0.4) => {
  hiss(at, volume * 0.7, 0.02, 1100);
  hiss(at + 0.014, volume, 0.16, 1100);
};

/** Where the eleven digits fall in a bar of sixteen steps. */
const steps = [0, 2, 3, 5, 6, 8, 9, 11, 12, 14, 15];

/**
 * Plays the number as a track, until the returned function is called. Tells
 * when each step is heard, and which digit it plays.
 */
export const rave = (
  number: string,
  heard: (step: number, digit?: string) => void,
) => {
  // An iPhone on silent plays it too, because somebody asked for a party.
  const { audioSession } = navigator as Navigator & {
    audioSession?: { type: string };
  };
  if (audioSession) audioSession.type = 'playback';
  let step = 0;
  let next = audio().currentTime + 0.06;
  let on = true;
  const plan = () => {
    const now = audio().currentTime;
    // A tab that was asleep skips what it missed.
    if (next < now) next = now + 0.02;
    while (next < now + 0.2) {
      const at = next;
      const n = step;
      const digit = number[steps.indexOf(n % 16)];
      const bars = Math.floor(n / 16);
      const rest = bars % 16 === 15;
      if (n % 4 === 0 && !rest) kick(at);
      if (digit) stab(digit, at);
      if (n % 4 && bars > 1 && !rest)
        bass(at, [697, 697, 770, 697][bars % 4] / 8);
      if (n % 4 === 2 && bars > 3) hiss(at, 0.2, 0.09, 7500);
      if (n % 8 === 4 && bars > 7 && !rest) clap(at);
      if (rest && (n % 2 === 0 || n % 16 > 8)) clap(at, 0.1 + (n % 16) / 60);
      setTimeout(() => on && heard(n, digit), (at - now) * 1000);
      next += beat / 4;
      step++;
    }
  };
  plan();
  const timer = setInterval(plan, 50);
  return () => {
    on = false;
    clearInterval(timer);
  };
};

/** Puts the music in the ice bucket for a bar. */
export const chill = () => {
  const now = audio().currentTime;
  const { frequency } = ice;
  frequency.cancelScheduledValues(now);
  frequency.setValueAtTime(8000, now);
  frequency.exponentialRampToValueAtTime(260, now + beat);
  frequency.setValueAtTime(260, now + bar - beat);
  frequency.exponentialRampToValueAtTime(20000, now + bar);
};
