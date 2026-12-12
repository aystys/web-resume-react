import { create } from 'zustand'
import { jobApi } from '@/shared/services/httpClient'
import type { DtoJobMutiData, DtoJobSearchReq } from '@/shared/services/gen/data-contracts'
import type { JobPart } from '@/shared/types'

interface JobSearchState {
  searchOption: number
  searchKeywords: string
  chooseJobPart: JobPart[]
  chooseCity: string[]
  pageNum: number
  pageSize: number
  pageDataList: DtoJobMutiData[]
  total: number
  isLoading: boolean
}

interface JobSearchActions {
  initPageSearch: (searchOption: number) => Promise<void>
  searchButtonHook: () => Promise<void>
  checkJobPartHook: (chooseJobPart: JobPart[]) => Promise<void>
  checkCityHook: (chooseCity: string[]) => Promise<void>
  changePageHook: (pageNum: number) => Promise<void>
  clearButtonHook: () => Promise<void>
  resetState: () => void
  setSearchKeywords: (keywords: string) => void
}

type JobSearchStore = JobSearchState & JobSearchActions

/**
 * 创建一份独立的搜索状态实例。同一搜索 UI 用于首页与「我的发布」两个页面，
 * 各自持有独立实例，避免筛选/分页/关键词跨页串扰。
 */
export const createJobSearchStore = () => {
  // 请求序号：旧响应返回时若已被新请求取代则丢弃，防止竞态覆盖
  let requestSeq = 0

  return create<JobSearchStore>()((set, get) => ({
    searchOption: 0,
    searchKeywords: '',
    chooseJobPart: [],
    chooseCity: [],
    pageNum: 1,
    pageSize: 10,
    pageDataList: [],
    total: 0,
    isLoading: false,

    setSearchKeywords: (keywords: string) => {
      set({ searchKeywords: keywords })
    },

    initPageSearch: async (searchOption: number) => {
      if (searchOption < 4) {
        set({ searchOption })
      }
      await get().searchButtonHook()
    },

    searchButtonHook: async () => {
      const state = get()
      const seq = ++requestSeq
      set({ isLoading: true })

      try {
        const requestBody: DtoJobSearchReq = {
          JobCity: state.chooseCity,
          JobPart: state.chooseJobPart,
          KeyWord: state.searchKeywords.trim(),
          PageNum: state.pageNum,
          PageSize: state.pageSize,
          ReturnCount: true,
          SearchOption: state.searchOption,
        }
        const res = await jobApi.jobSearch(requestBody)
        if (seq !== requestSeq) return
        set({
          pageDataList: res.DataList as DtoJobMutiData[],
          total: res.TotalCount ?? 0,
        })
      } finally {
        if (seq === requestSeq) {
          set({ isLoading: false })
        }
      }
    },

    checkJobPartHook: async (chooseJobPart: JobPart[]) => {
      set({ chooseJobPart: chooseJobPart ?? [], pageNum: 1 })
      await get().searchButtonHook()
    },

    checkCityHook: async (chooseCity: string[]) => {
      set({ chooseCity: chooseCity ?? [], pageNum: 1 })
      await get().searchButtonHook()
    },

    changePageHook: async (pageNum: number) => {
      set({ pageNum })
      await get().searchButtonHook()
    },

    clearButtonHook: async () => {
      const { chooseJobPart, chooseCity } = get()
      if (chooseJobPart.length === 0 && chooseCity.length === 0) {
        return
      }
      set({ chooseJobPart: [], chooseCity: [], pageNum: 1 })
      await get().searchButtonHook()
    },

    resetState: () => {
      set({
        searchKeywords: '',
        chooseJobPart: [],
        chooseCity: [],
        pageNum: 1,
        pageDataList: [],
        total: 0,
      })
    },
  }))
}

export type JobSearchStoreHook = ReturnType<typeof createJobSearchStore>

// 首页职位搜索（searchOption=0）
export const useHomeJobSearchStore = createJobSearchStore()

// 「我的发布」HR 侧搜索（searchOption=1/2/3）
export const usePublishJobSearchStore = createJobSearchStore()
