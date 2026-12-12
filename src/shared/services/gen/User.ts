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
  DtoUserChangePWReq,
  DtoUserLoginReq,
  DtoUserLoginRsp,
  DtoUserRefreshAccessTokenRsp,
  DtoUserRegisterReq,
} from "./data-contracts";
import { ContentType, HttpClient, RequestParams } from "./http-client";

export class User<SecurityDataType = unknown> {
  http: HttpClient<SecurityDataType>;

  constructor(http: HttpClient<SecurityDataType>) {
    this.http = http;
  }

  /**
   * @description ChangePW接口
   *
   * @tags User
   * @name UserChangePw
   * @summary ChangePW
   * @request POST:/user/changepw
   */
  userChangePw = (
    data: object | DtoUserChangePWReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoResponseAny, any>({
      path: `/user/changepw`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Login接口
   *
   * @tags User
   * @name UserLogin
   * @summary Login
   * @request POST:/user/login
   */
  userLogin = (data: object | DtoUserLoginReq, params: RequestParams = {}) =>
    this.http.request<DtoUserLoginRsp, any>({
      path: `/user/login`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
  /**
   * @description Logout接口
   *
   * @tags User
   * @name UserLogout
   * @summary Logout
   * @request POST:/user/logout
   */
  userLogout = (params: RequestParams = {}) =>
    this.http.request<DtoResponseAny, any>({
      path: `/user/logout`,
      method: "POST",
      format: "json",
      ...params,
    });
  /**
   * @description RefreshAccessToken接口
   *
   * @tags User
   * @name UserRefreshAccessToken
   * @summary RefreshAccessToken
   * @request POST:/user/refresh
   */
  userRefreshAccessToken = (params: RequestParams = {}) =>
    this.http.request<DtoUserRefreshAccessTokenRsp, any>({
      path: `/user/refresh`,
      method: "POST",
      format: "json",
      ...params,
    });
  /**
   * @description Register接口
   *
   * @tags User
   * @name UserRegister
   * @summary Register
   * @request POST:/user/register
   */
  userRegister = (
    data: object | DtoUserRegisterReq,
    params: RequestParams = {},
  ) =>
    this.http.request<DtoResponseAny, any>({
      path: `/user/register`,
      method: "POST",
      body: data,
      type: ContentType.Json,
      format: "json",
      ...params,
    });
}
