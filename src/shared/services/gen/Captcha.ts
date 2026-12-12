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
  DtoCaptchaGetRsp,
  DtoCaptchaVerifyReq,
  DtoCaptchaVerifyRsp,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class Captcha<SecurityDataType = unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  /**
   * @description Get接口
   *
   * @tags Captcha
   * @name CaptchaGet
   * @summary Get
   * @request GET:/captcha
   */
  captchaGet = (params: RequestParams = {}) =>
    this.http.request<DtoCaptchaGetRsp, any>({
      path: `/captcha`,
      method: "GET",
      format: "json",
      ...params,
    });
  /**
   * @description Verify接口
   *
   * @tags Captcha
   * @name CaptchaVerify
   * @summary Verify
   * @request POST:/captcha/verify
   */
  captchaVerify = (
    data: object | DtoCaptchaVerifyReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoCaptchaVerifyRsp, any>({
      path: `/captcha/verify`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
}
