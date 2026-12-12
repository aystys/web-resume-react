// AudioWorklet：将浏览器音频降采样到 16kHz，转成 16-bit LE PCM，并按 640 字节(320 采样)一帧发送。
// 加载：ctx.audioWorklet.addModule('/worklets/pcm16k-worklet.js')
class PCM16kProcessor extends AudioWorkletProcessor {
  constructor() {
    super()
    this._pending = new Float32Array(0)
    this._ratio = sampleRate / 16000
  }

  process(inputs) {
    const channel = inputs[0] && inputs[0][0]
    if (!channel) return true

    // 简单抽点降采样到 16k
    const ratio = this._ratio
    const downsampled = new Float32Array(Math.ceil(channel.length / ratio))
    for (let i = 0, j = 0; i < channel.length; i += ratio) {
      downsampled[j++] = channel[i]
    }

    // 累积待输出数据
    const merged = new Float32Array(this._pending.length + downsampled.length)
    merged.set(this._pending)
    merged.set(downsampled, this._pending.length)

    const frameSamples = 320 // 640 字节 / 2
    let offset = 0
    while (merged.length - offset >= frameSamples) {
      const frame = merged.subarray(offset, offset + frameSamples)
      const pcm = new ArrayBuffer(frameSamples * 2)
      const view = new DataView(pcm)
      for (let k = 0; k < frameSamples; k++) {
        const s = Math.max(-1, Math.min(1, frame[k]))
        view.setInt16(k * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
      }
      this.port.postMessage(pcm, [pcm])
      offset += frameSamples
    }
    this._pending = merged.slice(offset)
    return true
  }
}

registerProcessor('pcm16k-processor', PCM16kProcessor)
