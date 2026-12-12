/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

import {
  DtoJobChangeReq,
  DtoJobChangeStatusReq,
  DtoJobChangeStatusRsp,
  DtoJobCreateReq,
  DtoJobCreateSharedReq,
  DtoJobCreateSharedRsp,
  DtoJobDeleteReq,
  DtoJobGetApplyResumeListRsp,
  DtoJobGetApplyRsp,
  DtoJobGetCreateInfoRsp,
  DtoJobGetFilterRsp,
  DtoJobGetSharedResumeListRsp,
  DtoJobOpenRsp,
  DtoJobSearchReq,
  DtoJobSearchRsp,
  DtoResponseAny,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Job<SecurityDataType = unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  /**
   * @description Change接口
   *
   * @tags Job
   * @name JobChange
   * @summary Change
   * @request POST:/job/change
   */
  jobChange = (data: object | DtoJobChangeReq, params: RequestParams = {}) =>
    this.http.request<DtoResponseAny, any>({
      path: `/job/change`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description ChangeStatus接口
   *
   * @tags Job
   * @name JobChangeStatus
   * @summary ChangeStatus
   * @request POST:/job/change_status
   */
  jobChangeStatus = (
    data: object | DtoJobChangeStatusReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoJobChangeStatusRsp, any>({
      path: `/job/change_status`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Create接口
   *
   * @tags Job
   * @name JobCreate
   * @summary Create
   * @request POST:/job/create
   */
  jobCreate = (data: object | DtoJobCreateReq, params: RequestParams = {}) =>
    this.http.request<DtoResponseAny, any>({
      path: `/job/create`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description CreateShared接口
   *
   * @tags Job
   * @name JobCreateShared
   * @summary CreateShared
   * @request POST:/job/create_shared
   */
  jobCreateShared = (
    data: object | DtoJobCreateSharedReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoJobCreateSharedRsp, any>({
      path: `/job/create_shared`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Delete接口
   *
   * @tags Job
   * @name JobDelete
   * @summary Delete
   * @request POST:/job/delete
   */
  jobDelete = (data: object | DtoJobDeleteReq, params: RequestParams = {}) =>
    this.http.request<DtoResponseAny, any>({
      path: `/job/delete`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description GetApply接口
   *
   * @tags Job
   * @name JobGetApply
   * @summary GetApply
   * @request GET:/job/get_apply
   */
  jobGetApply = (
    query: {
      /**
       * PageNum
       * @min 1
       * @max 1000
       */
      PageNum: number;
      /**
       * PageSize
       * @min 1
       * @max 100
       */
      PageSize: number;
      /** ReturnCount */
      ReturnCount?: boolean;
    },
    params: RequestParams = {},
  ) =>
    this.http.request<DtoJobGetApplyRsp, any>({
      path: `/job/get_apply`,
      method: "GET",
      query: query,
      format: "json",
      ...params,
    });
  /**
   * @description GetCreateInfo接口
   *
   * @tags Job
   * @name JobGetCreateInfo
   * @summary GetCreateInfo
   * @request GET:/job/get_create_info
   */
  jobGetCreateInfo = (params: RequestParams = {}) =>
    this.http.request<DtoJobGetCreateInfoRsp, any>({
      path: `/job/get_create_info`,
      method: "GET",
      format: "json",
      ...params,
    });
  /**
   * @description GetFilter接口
   *
   * @tags Job
   * @name JobGetFilter
   * @summary GetFilter
   * @request GET:/job/get_filter
   */
  jobGetFilter = (params: RequestParams = {}) =>
    this.http.request<DtoJobGetFilterRsp, any>({
      path: `/job/get_filter`,
      method: "GET",
      format: "json",
      ...params,
    });
  /**
   * @description GetApplyResume接口
   *
   * @tags Job
   * @name JobGetApplyResume
   * @summary GetApplyResume
   * @request GET:/job/get_resume
   */
  jobGetApplyResume = (
    query: {
      /**
       * JobId
       * @minLength 2
       * @maxLength 30
       */
      JobId: string;
      /**
       * UserName
       * @minLength 2
       * @maxLength 100
       */
      UserName: string;
    },
    params: RequestParams = {},
  ) =>
    this.http.request<string, any>({
      path: `/job/get_resume`,
      method: "GET",
      query: query,
      format: "json",
      ...params,
    });
  /**
   * @description GetApplyResumeList接口
   *
   * @tags Job
   * @name JobGetApplyResumeList
   * @summary GetApplyResumeList
   * @request GET:/job/get_resume_list
   */
  jobGetApplyResumeList = (
    query: {
      /**
       * JobId
       * @minLength 2
       * @maxLength 7
       */
      JobId: string;
      /**
       * PageNum
       * @min 1
       * @max 1000
       */
      PageNum: number;
      /**
       * PageSize
       * @min 1
       * @max 100
       */
      PageSize: number;
      /** ReturnCount */
      ReturnCount?: boolean;
    },
    params: RequestParams = {},
  ) =>
    this.http.request<DtoJobGetApplyResumeListRsp, any>({
      path: `/job/get_resume_list`,
      method: "GET",
      query: query,
      format: "json",
      ...params,
    });
  /**
   * @description GetSharedResumeList接口
   *
   * @tags Job
   * @name JobGetSharedResumeList
   * @summary GetSharedResumeList
   * @request GET:/job/get_shared_resume_list
   */
  jobGetSharedResumeList = (
    query: {
      /**
       * jobId
       * @minLength 2
       * @maxLength 7
       */
      jobId: string;
      /**
       * sharedId
       * @minLength 2
       * @maxLength 7
       */
      sharedId: string;
    },
    params: RequestParams = {},
  ) =>
    this.http.request<DtoJobGetSharedResumeListRsp, any>({
      path: `/job/get_shared_resume_list`,
      method: "GET",
      query: query,
      format: "json",
      ...params,
    });
  /**
   * @description Open接口
   *
   * @tags Job
   * @name JobOpen
   * @summary Open
   * @request GET:/job/open
   */
  jobOpen = (
    query: {
      /**
       * JobId
       * @minLength 2
       * @maxLength 7
       */
      JobId: string;
    },
    params: RequestParams = {},
  ) =>
    this.http.request<DtoJobOpenRsp, any>({
      path: `/job/open`,
      method: "GET",
      query: query,
      format: "json",
      ...params,
    });
  /**
   * @description Search接口
   *
   * @tags Job
   * @name JobSearch
   * @summary Search
   * @request POST:/job/search
   */
  jobSearch = (data: object | DtoJobSearchReq, params: RequestParams = {}) =>
    this.http.request<DtoJobSearchRsp, any>({
      path: `/job/search`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
}
