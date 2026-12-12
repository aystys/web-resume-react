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
  DtoResponseAny,
  DtoResumeApplyReq,
  DtoResumeChangeReq,
  DtoResumeCreateReq,
  DtoResumeCreateRsp,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Resume<SecurityDataType = unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  /**
   * @description Apply接口
   *
   * @tags Resume
   * @name ResumeApply
   * @summary Apply
   * @request POST:/resume/apply
   */
  resumeApply = (
    data: object | DtoResumeApplyReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoResponseAny, any>({
      path: `/resume/apply`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Change接口
   *
   * @tags Resume
   * @name ResumeChange
   * @summary Change
   * @request POST:/resume/change
   */
  resumeChange = (
    data: object | DtoResumeChangeReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoResponseAny, any>({
      path: `/resume/change`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Create接口
   *
   * @tags Resume
   * @name ResumeCreate
   * @summary Create
   * @request POST:/resume/create
   */
  resumeCreate = (
    data: object | DtoResumeCreateReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoResumeCreateRsp, any>({
      path: `/resume/create`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Get接口
   *
   * @tags Resume
   * @name ResumeGet
   * @summary Get
   * @request GET:/resume/get
   */
  resumeGet = (
    query?: {
      /**
       * resume_id
       * @maxLength 100
       */
      resume_id?: string;
    },
    params: RequestParams = {},
  ) =>
    this.http.request<string, any>({
      path: `/resume/get`,
      method: "GET",
      query: query,
      format: "json",
      ...params,
    });
}
