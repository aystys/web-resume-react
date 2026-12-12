import { jobApi } from './httpClient'
import type { DtoJobGetFilterRsp } from '@/shared/services/gen/data-contracts'

/**
 * 职位筛选字典（分类/城市）会话内不变，模块级缓存避免多页面重复请求。
 */
let filterPromise: Promise<DtoJobGetFilterRsp> | null = null

export function getJobFilter(): Promise<DtoJobGetFilterRsp> {
  filterPromise ??= jobApi.jobGetFilter()
  return filterPromise
}
