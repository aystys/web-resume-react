import { create } from 'zustand'

export interface TranscriptItem {
  id: number
  role: 'candidate' | 'interviewer'
  text: string
  ts: number
}

export interface InterviewReport {
  totalScore: number
  summary: string
}

interface InterviewStore {
  connected: boolean
  transcripts: TranscriptItem[]
  /** 候选正在说话的实时字幕（partial_transcript 就地更新，transcript 提交后清空）。 */
  livePartial: string
  /** 当前 turn 内累积的 final 文本（同一次候选发言中多条 final 逐条追加）。 */
  candidateConfirmed: string
  report: InterviewReport | null
  setConnected: (connected: boolean) => void
  addTranscript: (role: 'candidate' | 'interviewer', text: string) => void
  addFinal: (text: string) => void
  setLivePartial: (text: string) => void
  setReport: (report: InterviewReport) => void
  reset: () => void
}

let seq = 0

const useInterviewStore = create<InterviewStore>()((set) => ({
  connected: false,
  transcripts: [],
  livePartial: '',
  candidateConfirmed: '',
  report: null,
  setConnected: (connected) => set({ connected }),
  addTranscript: (role, text) =>
    set((prev) => ({
      livePartial: '',
      candidateConfirmed: '',      // transcript 提交后清空累积
      transcripts: [
        ...prev.transcripts,
        { id: ++seq, role, text, ts: Date.now() },
      ],
    })),
  /** 追加一条 ASR final 确认文本到当前候选累积区。 */
  addFinal: (text) =>
    set((prev) => ({ candidateConfirmed: prev.candidateConfirmed + text })),
  setLivePartial: (text) => set({ livePartial: text }),
  setReport: (report) => set({ report }),
  reset: () =>
    set({ connected: false, transcripts: [], livePartial: '', candidateConfirmed: '', report: null }),
}))

export default useInterviewStore