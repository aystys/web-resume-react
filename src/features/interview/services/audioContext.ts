/**
 * 共享 AudioContext 单例
 *
 * 麦克风和扬声器使用同一个 AudioContext，让浏览器内置 AEC
 * （回声消除）能够获取播放参考信号，从而更有效地消除扬声器
 * 播放的面试官语音被麦克风采集产生的回声。
 *
 * 采样率固定 48000 Hz：
 * - 麦克风 AudioWorklet 依赖 48kHz 输入 → 重采样到 16kHz 发给服务端
 * - 扬声器 decodeAudioData 自动处理任意采样率，无影响
 */

let ctx: AudioContext | null = null

/** 获取共享 AudioContext（懒初始化，自动 resume）。 */
export function getSharedAudioContext(): AudioContext {
  if (!ctx || ctx.state === 'closed') {
    ctx = new AudioContext({ sampleRate: 48000 })
  }
  if (ctx.state === 'suspended') {
    // 浏览器自动播放策略导致 suspended，需要 resume
    ctx.resume().catch(() => {
      /* 静默处理 */
    })
  }
  return ctx
}

/** 关闭共享 AudioContext（面试结束时调用）。 */
export function closeSharedAudioContext(): void {
  if (ctx && ctx.state !== 'closed') {
    ctx.close().catch(() => {
      /* 静默处理 */
    })
    ctx = null
  }
}