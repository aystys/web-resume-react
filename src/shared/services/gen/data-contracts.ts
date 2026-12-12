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

export enum DtoUserRole {
  Invalid = 0,
  Admin = 1,
  PM = 2,
  HR = 3,
  Seeker = 4,
}

export enum DtoErrno {
  Success = 0,
  ErrParam = -1000,
  ErrSys = -2000,
  ErrAuth = -3000,
  ErrAuthRefresh = -3001,
  ErrAuthReLogin = -3002,
  ErrPure = -4000,
  ErrNoData = -5000,
  ErrInvalidOperate = -6000,
}

export interface DtoCaptchaGetRsp {
  captchaId: string;
  height: number;
  /** 主图 base64 */
  image: string;
  /** click / slide / rotate */
  mode: string;
  /** 缩略图 base64 */
  thumb: string;
  thumbHeight: number;
  thumbWidth: number;
  /** Slide 模式额外字段 */
  thumbY?: number;
  title: string;
  width: number;
}

export interface DtoCaptchaVerifyReq {
  /** rotate模式：旋转角度 */
  angle?: number;
  captchaId: string;
  /**
   * click模式：点击坐标
   * @uniqueItems false
   */
  dots?: DtoDot[];
  /** click / slide / rotate */
  mode: string;
  /** slide模式：横向偏移量 */
  x?: number;
  /** slide模式：纵向偏移量 */
  y?: number;
}

export interface DtoCaptchaVerifyRsp {
  pass: boolean;
  token?: string;
}

export interface DtoDot {
  x: number;
  y: number;
}

export interface DtoInterviewGetReportRsp {
  report?: string;
  session_id?: string;
}

export interface DtoInterviewStartReq {
  /**
   * @minLength 2
   * @maxLength 30
   */
  job_id: string;
}

export interface DtoInterviewStartRsp {
  interviewer_type?: string;
  is_reconnected?: boolean;
  session_id: string;
}

export interface DtoJobApplyResume {
  ResumeData: string;
  username: string;
}

export interface DtoJobBaseData {
  JobCity: string;
  JobCreateTime: string;
  JobDemand: string;
  JobDescrib: string;
  JobId: string;
  JobPart1: string;
  JobPart2: string;
  JobTitle: string;
}

export interface DtoJobChangeReq {
  Data: DtoJobCreateReq;
  /**
   * @minLength 2
   * @maxLength 7
   */
  JobId: string;
}

export interface DtoJobChangeStatusReq {
  /**
   * @minLength 2
   * @maxLength 7
   */
  JobId: string;
}

export interface DtoJobChangeStatusRsp {
  IsStopped: boolean;
}

export interface DtoJobCreateReq {
  /**
   * @minLength 2
   * @maxLength 30
   */
  JobCity: string;
  /**
   * @minLength 10
   * @maxLength 1024
   */
  JobDemand: string;
  /**
   * @minLength 10
   * @maxLength 1024
   */
  JobDescrib: string;
  /**
   * @minLength 1
   * @maxLength 30
   */
  JobPart1: string;
  /**
   * @minLength 1
   * @maxLength 30
   */
  JobPart2: string;
  /**
   * @minLength 4
   * @maxLength 100
   */
  JobTitle: string;
}

export interface DtoJobCreateSharedReq {
  /**
   * @maxItems 100
   * @minItems 1
   * @uniqueItems false
   */
  applyUsers: string[];
  /**
   * @minLength 2
   * @maxLength 7
   */
  jobId: string;
}

export interface DtoJobCreateSharedRsp {
  /**
   * @minLength 2
   * @maxLength 7
   */
  sharedId: string;
}

export interface DtoJobDeleteReq {
  /**
   * @minLength 2
   * @maxLength 7
   */
  JobId: string;
}

export interface DtoJobGetApplyResumeListRsp {
  /** @uniqueItems false */
  ResumeList: DtoJobApplyResume[];
  TotalCount: number;
}

export interface DtoJobGetApplyRsp {
  /** @uniqueItems false */
  JobBaseList: DtoJobBaseData[];
  TotalCount: number;
}

export interface DtoJobGetCreateInfoRsp {
  TotalPublish: number;
  TotalStop: number;
}

export interface DtoJobGetFilterRsp {
  /** @uniqueItems false */
  JobCity: string[];
  /** @uniqueItems false */
  JobPart: DtoJobPartData[];
}

export interface DtoJobGetSharedResumeListRsp {
  /** @uniqueItems false */
  ResumeList: DtoJobApplyResume[];
}

export interface DtoJobInfo {
  IsStopped: boolean;
  TotalApply: number;
}

export interface DtoJobMutiData {
  JobBase: DtoJobBaseData;
  JobInfo?: DtoJobInfo;
}

export interface DtoJobOpenRsp {
  JobBase: DtoJobBaseData;
  JobInfo?: DtoJobInfo;
}

export interface DtoJobPartData {
  /**
   * @minLength 2
   * @maxLength 30
   */
  JobPart1: string;
  /**
   * @maxItems 30
   * @minItems 2
   * @uniqueItems false
   */
  JobPart2: string[];
}

export interface DtoJobSearchReq {
  /**
   * @maxItems 10
   * @uniqueItems false
   */
  JobCity?: string[];
  /**
   * @maxItems 9
   * @uniqueItems false
   */
  JobPart?: DtoJobPartData[];
  /** @maxLength 60 */
  KeyWord?: string;
  /**
   * @min 1
   * @max 1000
   */
  PageNum: number;
  /**
   * @min 1
   * @max 50
   */
  PageSize: number;
  ReturnCount?: boolean;
  /**
   * @min 0
   * @max 3
   */
  SearchOption?: number;
}

export interface DtoJobSearchRsp {
  /** @uniqueItems false */
  DataList: DtoJobMutiData[];
  TotalCount?: number;
}

export interface DtoResponseAny {
  Code: DtoErrno;
  Data: any;
  Msg: string;
}

export interface DtoResumeApplyReq {
  /**
   * @minLength 2
   * @maxLength 30
   */
  JobId: string;
}

export interface DtoResumeChangeReq {
  birthdate: string;
  /**
   * @minLength 1
   * @maxLength 30
   */
  dstjob: string;
  /**
   * @maxItems 3
   * @minItems 1
   * @uniqueItems false
   */
  education: DtoResumeEducation[];
  /**
   * @minLength 1
   * @maxLength 30
   */
  email: string;
  /**
   * @maxItems 6
   * @minItems 1
   * @uniqueItems false
   */
  experience: DtoResumeExperience[];
  /**
   * @minLength 1
   * @maxLength 50
   */
  judge: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  live: string;
  /**
   * @minLength 1
   * @maxLength 30
   */
  name: string;
  /**
   * @maxItems 7
   * @minItems 1
   * @uniqueItems false
   */
  project: DtoResumeProject[];
  /**
   * @maxItems 5
   * @minItems 1
   * @uniqueItems false
   */
  skill: string[];
  /**
   * @minLength 1
   * @maxLength 20
   */
  telephone: string;
}

export interface DtoResumeCreateReq {
  birthdate: string;
  /**
   * @minLength 1
   * @maxLength 30
   */
  dstjob: string;
  /**
   * @maxItems 3
   * @minItems 1
   * @uniqueItems false
   */
  education: DtoResumeEducation[];
  /**
   * @minLength 1
   * @maxLength 30
   */
  email: string;
  /**
   * @maxItems 6
   * @minItems 1
   * @uniqueItems false
   */
  experience: DtoResumeExperience[];
  /**
   * @minLength 1
   * @maxLength 50
   */
  judge: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  live: string;
  /**
   * @minLength 1
   * @maxLength 30
   */
  name: string;
  /**
   * @maxItems 7
   * @minItems 1
   * @uniqueItems false
   */
  project: DtoResumeProject[];
  /**
   * @maxItems 5
   * @minItems 1
   * @uniqueItems false
   */
  skill: string[];
  /**
   * @minLength 1
   * @maxLength 20
   */
  telephone: string;
}

export interface DtoResumeCreateRsp {
  /** @maxLength 100 */
  resume_id: string;
}

export interface DtoResumeEducation {
  beginTime: string;
  /**
   * @minLength 2
   * @maxLength 4
   */
  degree: string;
  endTime: string;
  /**
   * @minLength 2
   * @maxLength 15
   */
  major: string;
  /**
   * @minLength 4
   * @maxLength 15
   */
  school: string;
}

export interface DtoResumeExperience {
  beginTime: string;
  /**
   * @minLength 2
   * @maxLength 30
   */
  company: string;
  /**
   * @minLength 3
   * @maxLength 30
   */
  describe: string;
  endTime: string;
}

export interface DtoResumeProject {
  /**
   * @minLength 1
   * @maxLength 30
   */
  describe: string;
  /**
   * @minLength 1
   * @maxLength 30
   */
  name: string;
}

export interface DtoUserChangePWReq {
  /**
   * @minLength 6
   * @maxLength 30
   */
  newpw: string;
  /**
   * @minLength 6
   * @maxLength 30
   */
  oldpw: string;
  token: string;
}

export interface DtoUserLoginReq {
  /**
   * @minLength 6
   * @maxLength 30
   */
  password: string;
  token: string;
  /**
   * @minLength 6
   * @maxLength 30
   */
  username: string;
}

export interface DtoUserLoginRsp {
  AccessToken: string;
  Role: DtoUserRole;
}

export interface DtoUserRefreshAccessTokenRsp {
  AccessToken: string;
}

export interface DtoUserRegisterReq {
  Role: DtoUserRole;
  /**
   * @minLength 6
   * @maxLength 30
   */
  password: string;
  token: string;
  /**
   * @minLength 6
   * @maxLength 30
   */
  username: string;
}
