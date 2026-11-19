/**
 * Lightweight deterministic Web Audio simulator for offline rendering in Node.js and testing.
 * Supports OscillatorNode, GainNode, AudioBufferSourceNode, BiquadFilterNode, and DynamicsCompressorNode.
 */

class MockAudioParam {
  constructor(defaultValue = 0) {
    this.defaultValue = defaultValue;
    this.events = [];
    this.value = defaultValue;
  }

  setValueAtTime(value, time) {
    this.events.push({ type: 'set', time: Math.max(0, time), value });
    this.events.sort((a, b) => a.time - b.time);
    this.value = value;
    return this;
  }

  linearRampToValueAtTime(value, time) {
    this.events.push({ type: 'linear', time: Math.max(0, time), value });
    this.events.sort((a, b) => a.time - b.time);
    this.value = value;
    return this;
  }

  exponentialRampToValueAtTime(value, time) {
    this.events.push({ type: 'exponential', time: Math.max(0, time), value: Math.max(0.00001, value) });
    this.events.sort((a, b) => a.time - b.time);
    this.value = value;
    return this;
  }

  cancelScheduledValues(time) {
    this.events = this.events.filter((e) => e.time < time);
    return this;
  }

  valueAt(t) {
    if (this.events.length === 0) return this.defaultValue;
    if (t <= this.events[0].time) return this.events[0].value;
    for (let i = 0; i < this.events.length - 1; i++) {
      const e0 = this.events[i];
      const e1 = this.events[i + 1];
      if (t >= e0.time && t <= e1.time) {
        if (e1.time === e0.time) return e1.value;
        const progress = (t - e0.time) / (e1.time - e0.time);
        if (e1.type === 'linear') {
          return e0.value + progress * (e1.value - e0.value);
        } else if (e1.type === 'exponential') {
          const v0 = Math.max(0.00001, e0.value);
          const v1 = Math.max(0.00001, e1.value);
          return v0 * Math.pow(v1 / v0, progress);
        }
        return e0.value;
      }
    }
    return this.events[this.events.length - 1].value;
  }
}

class MockAudioNode {
  constructor(context) {
    this.context = context;
    this.outputs = [];
    context._allNodes.push(this);
  }

  connect(target) {
    if (target && !this.outputs.includes(target)) {
      this.outputs.push(target);
    }
    return target;
  }

  disconnect() {
    this.outputs = [];
  }
}

class MockGainNode extends MockAudioNode {
  constructor(context) {
    super(context);
    this.gain = new MockAudioParam(1.0);
  }
}

class MockOscillatorNode extends MockAudioNode {
  constructor(context) {
    super(context);
    this.type = 'sine';
    this.frequency = new MockAudioParam(440);
    this.startTime = 0;
    this.stopTime = Infinity;
    this.phase = 0;
  }

  start(time = 0) {
    this.startTime = Math.max(0, time);
  }

  stop(time = Infinity) {
    this.stopTime = Math.max(0, time);
  }
}

class MockAudioBufferSourceNode extends MockAudioNode {
  constructor(context) {
    super(context);
    this.buffer = null;
    this.loop = false;
    this.startTime = 0;
    this.stopTime = Infinity;
  }

  start(time = 0) {
    this.startTime = Math.max(0, time);
  }

  stop(time = Infinity) {
    this.stopTime = Math.max(0, time);
  }
}

class MockBiquadFilterNode extends MockAudioNode {
  constructor(context) {
    super(context);
    this.type = 'lowpass';
    this.frequency = new MockAudioParam(350);
    this.Q = new MockAudioParam(1);
    this.gain = new MockAudioParam(0);
    this.x1 = 0;
    this.x2 = 0;
    this.y1 = 0;
    this.y2 = 0;
  }
}

class MockDynamicsCompressorNode extends MockAudioNode {
  constructor(context) {
    super(context);
    this.threshold = new MockAudioParam(-24);
    this.knee = new MockAudioParam(30);
    this.ratio = new MockAudioParam(12);
    this.attack = new MockAudioParam(0.003);
    this.release = new MockAudioParam(0.25);
    this.reduction = 0;
    this.env = 0;
  }
}

class MockAudioDestinationNode extends MockAudioNode {
  constructor(context) {
    super(context);
  }
}

export class MockAudioBuffer {
  constructor(channels, length, sampleRate) {
    this.numberOfChannels = channels;
    this.length = length;
    this.sampleRate = sampleRate;
    this.duration = length / sampleRate;
    this._data = [];
    for (let c = 0; c < channels; c++) {
      this._data.push(new Float32Array(length));
    }
  }

  getChannelData(c) {
    return this._data[c] || this._data[0];
  }
}

export class MockOfflineAudioContext {
  constructor(channels, length, sampleRate = 44100) {
    this.numberOfChannels = channels;
    this.length = length;
    this.sampleRate = sampleRate;
    this.currentTime = 0;
    this.state = 'suspended';
    this._allNodes = [];
    this.destination = new MockAudioDestinationNode(this);
  }

  createBuffer(channels, length, sampleRate) {
    return new MockAudioBuffer(channels, length, sampleRate);
  }

  createGain() {
    return new MockGainNode(this);
  }

  createOscillator() {
    return new MockOscillatorNode(this);
  }

  createBufferSource() {
    return new MockAudioBufferSourceNode(this);
  }

  createBiquadFilter() {
    return new MockBiquadFilterNode(this);
  }

  createDynamicsCompressor() {
    return new MockDynamicsCompressorNode(this);
  }

  async resume() {
    this.state = 'running';
  }

  async startRendering() {
    this.state = 'running';
    const sampleRate = this.sampleRate;
    const length = this.length;
    const outBuffer = new MockAudioBuffer(1, length, sampleRate);
    const outData = outBuffer.getChannelData(0);

    // Node-to-buffer mapping for sample computation
    // Find all paths leading to destination
    const nodeOutputBuffers = new Map();
    for (const node of this._allNodes) {
      nodeOutputBuffers.set(node, new Float32Array(length));
    }

    // Topological sorting / order of nodes: Sources -> Filters/Gains -> Destination
    const sources = this._allNodes.filter(
      (n) => n instanceof MockOscillatorNode || n instanceof MockAudioBufferSourceNode
    );
    const processors = this._allNodes.filter(
      (n) => !(n instanceof MockOscillatorNode) && !(n instanceof MockAudioBufferSourceNode) && !(n instanceof MockAudioDestinationNode)
    );

    // 1. Synthesize sources
    for (const src of sources) {
      const buf = nodeOutputBuffers.get(src);
      if (src instanceof MockOscillatorNode) {
        let phase = 0;
        for (let i = 0; i < length; i++) {
          const t = i / sampleRate;
          if (t >= src.startTime && t < src.stopTime) {
            const freq = Math.max(1, src.frequency.valueAt(t));
            phase += (2 * Math.PI * freq) / sampleRate;
            let val = 0;
            if (src.type === 'sine') {
              val = Math.sin(phase);
            } else if (src.type === 'square') {
              val = Math.sin(phase) >= 0 ? 1 : -1;
            } else if (src.type === 'sawtooth') {
              const norm = (phase / (2 * Math.PI)) % 1;
              val = 2 * (norm < 0 ? norm + 1 : norm) - 1;
            } else if (src.type === 'triangle') {
              const norm = (phase / (2 * Math.PI)) % 1;
              const p = norm < 0 ? norm + 1 : norm;
              val = 2 * Math.abs(2 * (p - Math.floor(p + 0.5))) - 1;
            }
            buf[i] = val;
          }
        }
      } else if (src instanceof MockAudioBufferSourceNode && src.buffer) {
        const srcData = src.buffer.getChannelData(0);
        const srcLen = srcData.length;
        for (let i = 0; i < length; i++) {
          const t = i / sampleRate;
          if (t >= src.startTime && t < src.stopTime) {
            const sampleIdx = Math.floor((t - src.startTime) * sampleRate);
            if (src.loop) {
              buf[i] = srcData[sampleIdx % srcLen];
            } else if (sampleIdx < srcLen) {
              buf[i] = srcData[sampleIdx];
            }
          }
        }
      }
    }

    // 2. Process connections iteratively along graph
    // Find execution order using simple dependency traversal
    const visited = new Set();
    const order = [];

    function visit(node) {
      if (visited.has(node)) return;
      visited.add(node);
      for (const next of node.outputs) {
        visit(next);
      }
      order.push(node);
    }

    for (const src of sources) visit(src);
    for (const proc of processors) visit(proc);
    order.reverse();

    // Map of node inputs
    const nodeInputBuffers = new Map();
    for (const node of this._allNodes) {
      nodeInputBuffers.set(node, new Float32Array(length));
    }

    // Accumulate source outputs into their target inputs
    for (const node of order) {
      const nodeOut = nodeOutputBuffers.get(node);
      const nodeIn = nodeInputBuffers.get(node);

      // Process nodeIn to produce nodeOut for processors
      if (node instanceof MockGainNode) {
        for (let i = 0; i < length; i++) {
          const t = i / sampleRate;
          const g = node.gain.valueAt(t);
          nodeOut[i] = nodeIn[i] * g;
        }
      } else if (node instanceof MockBiquadFilterNode) {
        let x1 = 0;
        let x2 = 0;
        let y1 = 0;
        let y2 = 0;
        for (let i = 0; i < length; i++) {
          const t = i / sampleRate;
          const freq = Math.max(10, Math.min(sampleRate / 2 - 100, node.frequency.valueAt(t)));
          const Q = Math.max(0.1, node.Q.valueAt(t));
          const w0 = (2 * Math.PI * freq) / sampleRate;
          const alpha = Math.sin(w0) / (2 * Q);
          const cosw0 = Math.cos(w0);

          let b0;
          let b1 = 0;
          let b2 = 0;
          let a0;
          let a1 = 0;
          let a2 = 0;

          if (node.type === 'lowpass') {
            b0 = (1 - cosw0) / 2;
            b1 = 1 - cosw0;
            b2 = (1 - cosw0) / 2;
            a0 = 1 + alpha;
            a1 = -2 * cosw0;
            a2 = 1 - alpha;
          } else if (node.type === 'highpass') {
            b0 = (1 + cosw0) / 2;
            b1 = -(1 + cosw0);
            b2 = (1 + cosw0) / 2;
            a0 = 1 + alpha;
            a1 = -2 * cosw0;
            a2 = 1 - alpha;
          } else if (node.type === 'bandpass') {
            b0 = alpha;
            b1 = 0;
            b2 = -alpha;
            a0 = 1 + alpha;
            a1 = -2 * cosw0;
            a2 = 1 - alpha;
          } else {
            b0 = 1; a0 = 1;
          }

          const x = nodeIn[i];
          const y = (b0 / a0) * x + (b1 / a0) * x1 + (b2 / a0) * x2 - (a1 / a0) * y1 - (a2 / a0) * y2;
          x2 = x1;
          x1 = x;
          y2 = y1;
          y1 = y;
          nodeOut[i] = y;
        }
      } else if (node instanceof MockDynamicsCompressorNode) {
        let env = 0;
        for (let i = 0; i < length; i++) {
          const t = i / sampleRate;
          const threshDb = node.threshold.valueAt(t);
          const ratio = Math.max(1, node.ratio.valueAt(t));
          const attack = Math.max(0.0001, node.attack.valueAt(t));
          const release = Math.max(0.001, node.release.valueAt(t));

          const attackCoeff = Math.exp(-1 / (sampleRate * attack));
          const releaseCoeff = Math.exp(-1 / (sampleRate * release));

          const x = nodeIn[i];
          const absX = Math.abs(x);
          const coeff = absX > env ? attackCoeff : releaseCoeff;
          env = coeff * env + (1 - coeff) * absX;

          const envDb = env > 0.00001 ? 20 * Math.log10(env) : -100;
          let gainDb = 0;
          if (envDb > threshDb) {
            gainDb = (threshDb + (envDb - threshDb) / ratio) - envDb;
          }
          const gainLin = Math.pow(10, gainDb / 20);
          nodeOut[i] = x * gainLin;
        }
      }

      // Fan out nodeOut to targets
      for (const target of node.outputs) {
        if (target instanceof MockAudioDestinationNode) {
          for (let i = 0; i < length; i++) {
            outData[i] += nodeOut[i];
          }
        } else {
          const targetIn = nodeInputBuffers.get(target);
          if (targetIn) {
            for (let i = 0; i < length; i++) {
              targetIn[i] += nodeOut[i];
            }
          }
        }
      }
    }

    // Apply true-peak ceiling at -1.0 dBFS (0.89125 linear)
    const CEILING = 0.89125;
    for (let i = 0; i < length; i++) {
      if (outData[i] > CEILING) {
        outData[i] = CEILING;
      } else if (outData[i] < -CEILING) {
        outData[i] = -CEILING;
      }
    }

    return outBuffer;
  }
}
