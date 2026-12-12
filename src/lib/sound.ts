function envelope(
  ctx: BaseAudioContext,
  out: AudioNode,
  at: number,
  peak: number,
  decay: number
) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  gain.connect(out);
  return gain;
}

function ring(
  ctx: BaseAudioContext,
  out: AudioNode,
  at: number,
  frequencies: number[],
  peak: number,
  decay: number
) {
  frequencies.forEach((frequency, index) => {
    const tone = ctx.createOscillator();
    tone.frequency.value = frequency;
    tone.connect(envelope(ctx, out, at, peak / (1 + index * 0.25), decay));
    tone.start(at);
    tone.stop(at + decay);
  });
}

function drop(
  ctx: BaseAudioContext,
  out: AudioNode,
  at: number,
  from: number,
  to: number,
  peak: number,
  decay: number
) {
  const tone = ctx.createOscillator();
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + decay * 0.6);
  tone.connect(envelope(ctx, out, at, peak, decay));
  tone.start(at);
  tone.stop(at + decay);
}

function burst(
  ctx: BaseAudioContext,
  out: AudioNode,
  at: number,
  type: BiquadFilterType,
  frequency: number,
  peak: number,
  decay: number
) {
  const buffer = ctx.createBuffer(
    1,
    Math.ceil(ctx.sampleRate * decay),
    ctx.sampleRate
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = type === 'bandpass' ? 4 : 0.7;
  source.connect(filter).connect(envelope(ctx, out, at, peak, decay));
  source.start(at);
}

// * A generated impulse response: decaying noise with the highs rolled off, so the project ships no audio file
function hall(ctx: BaseAudioContext, seconds: number, cutoff: number) {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  const smoothing = Math.exp((-2 * Math.PI * cutoff) / ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = impulse.getChannelData(channel);
    let last = 0;
    for (let i = 0; i < length; i++) {
      last = (1 - smoothing) * (Math.random() * 2 - 1) + smoothing * last;
      samples[i] = last * Math.exp((-6.9 * i) / length);
    }
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

/** Gentle saturation, then compression, with half the signal also sent through the hall. */
function desk(ctx: BaseAudioContext) {
  const drive = 1.2;
  const input = ctx.createGain();
  const shaper = ctx.createWaveShaper();
  shaper.curve = Float32Array.from(
    { length: 1024 },
    (_, i) => Math.tanh(drive * (i / 511.5 - 1)) / Math.tanh(drive)
  );
  const squeeze = ctx.createDynamicsCompressor();
  squeeze.threshold.value = -14;
  squeeze.ratio.value = 4;
  squeeze.attack.value = 0.004;
  squeeze.release.value = 0.2;
  const output = ctx.createGain();
  output.gain.value = 0.8;
  const send = ctx.createGain();
  send.gain.value = 0.5;

  input.connect(shaper);
  input
    .connect(send)
    .connect(hall(ctx, 2, 5000))
    .connect(shaper);
  shaper.connect(squeeze).connect(output).connect(ctx.destination);
  return input;
}

// * The pitches were measured from the reference video's clock: a bright tick and a darker tock
export function createClockSound(ctx: BaseAudioContext) {
  const out = desk(ctx);
  // * Scheduling a moment ahead stops the audio thread from missing a sound's attack
  const soon = () => ctx.currentTime + 0.01;

  const tick = (second: number) => {
    const at = soon();
    if (second % 2 === 0) {
      const metal = [1195, 2004, 914, 1781, 2461, 2748];
      burst(ctx, out, at, 'highpass', 1800, 0.5, 0.015);
      ring(ctx, out, at, metal, 0.22, 0.09);
      ring(ctx, out, at, metal, 0.025, 1.1);
    } else {
      burst(ctx, out, at, 'bandpass', 1300, 0.7, 0.03);
      ring(ctx, out, at, [1307, 410, 1711, 609, 1430, 2965], 0.18, 0.08);
      ring(ctx, out, at, [1377, 1717, 2971], 0.02, 0.9);
      drop(ctx, out, at, 90, 58, 0.5, 0.16);
    }
  };

  return {
    tick,
    hit(second: number) {
      tick(second);
      drop(ctx, out, soon(), 120, 45, 0.7, 0.4);
    },
    boom() {
      const at = soon();
      burst(ctx, out, at, 'highpass', 1500, 0.8, 0.1);
      ring(ctx, out, at, [410, 609, 914, 1195, 1713, 2004], 0.2, 3.5);
      drop(ctx, out, at, 120, 32, 0.9, 3);
    },
  };
}
