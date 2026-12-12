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
  DtoInterviewGetReportRsp,
  DtoInterviewStartReq,
  DtoInterviewStartRsp,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Interview<SecurityDataType = unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  /**
   * @description GetReport接口
   *
   * @tags Interview
   * @name InterviewGetReport
   * @summary GetReport
   * @request GET:/interview/report
   */
  interviewGetReport = (
    query: {
      /** session_id */
      session_id: string;
    },
    params: RequestParams = {},
  ) =>
    this.http.request<DtoInterviewGetReportRsp, any>({
      path: `/interview/report`,
      method: "GET",
      query: query,
      format: "json",
      ...params,
    });
  /**
   * @description Start接口
   *
   * @tags Interview
   * @name InterviewStart
   * @summary Start
   * @request POST:/interview/start
   */
  interviewStart = (
    data: object | DtoInterviewStartReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoInterviewStartRsp, any>({
      path: `/interview/start`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
}
