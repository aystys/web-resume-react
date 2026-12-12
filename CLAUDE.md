# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

web-resume-react is a React 19 + TypeScript + Vite frontend for a job-hunting/resume portal **plus an AI voice-interview client**. It has two main user roles — HR (job posters) and SEEKER (applicants) — and the UI copy is Chinese.

Backend services:
- **REST/HTTP** → Go backend `go-resume`, port **50052**; its OpenAPI spec is `docs/swagger.yaml`.
- **AI interview WebSocket** → Python backend `interview-master`, port **8100** (dev-time proxied through Vite `/interview`).

## Commands

- `npm run dev` — Vite dev server. Serves over **HTTPS** using certs in this repo (`./certs/server.key` + `./certs/server.pem`). Proxies `/api` → `VITE_PROXY_TARGET` (default `http://localhost:50052`, with `/api` prefix stripped) and `/interview` (WS) → `ws://127.0.0.1:8100`. Fails to start if certs are missing.
- `npm run build` — `tsc -b && vite build`
- `npm run lint` — ESLint (`eslint .`)
- `npm run preview` — preview the production build
- `gen_api.bat` — regenerates the API client (see below)

There is no test setup.

## API codegen (important workflow)

All API clients and DTOs are code-generated, never hand-written:

- Source of truth: `docs/swagger.yaml` (OpenAPI 3.1, title "工程项目名字"), kept in sync with the Go backend.
- Run `gen_api.bat` (wraps `npx swagger-typescript-api` with `--modular --module-name-first-tag --axios --single-http-client --unwrap-response-data`) to regenerate into `src/shared/services/gen/`: **`Captcha.ts`, `Interview.ts`, `Job.ts`, `Resume.ts`, `User.ts`**, `data-contracts.ts`, `http-client.ts`.
- Generated files are marked `@ts-nocheck` / `eslint-disable` — do not edit them.
- All generated types are prefixed `Dto` (e.g. `DtoJobSearchReq`, `DtoUserRole`), and enums like `DtoErrno` / `DtoUserRole` carry the backend's status codes / role numbers.

After the backend or `swagger.yaml` changes, regenerate so endpoints and types stay in sync.

## HTTP layer

`src/shared/services/httpClient.ts` is the single place HTTP is wired up. It instantiates the generated `HttpClient` (`baseURL = VITE_API_BASE_URL`, `timeout 5000`, `withCredentials`) and adds axios interceptors:

- **Envelope unwrapping**: the backend wraps every response as `{ Code, Msg, Data }`. The response interceptor rejects when `Code !== 0` (showing `message.error`), otherwise sets `response.data = res.Data`. API calls resolve to the unwrapped `Data` payload.
- **Auth**: the request interceptor injects `Authorization: Bearer <token>` from `useUserStore`. On a 401 with `DtoErrno.ErrAuthRefresh` (-3001), it calls `/user/refresh` (single-flight via `failedQueue`), retries the original request, and queues any concurrent 401s. Failed refresh, a 401 on `/user/refresh` itself, or any other 401 clears auth and pops the login dialog.
- Exported API singletons: `resumeApi`, `jobApi`, `userApi`, `captchaApi`, **`interviewApi`** (plus `axiosInstance`). Feature code calls these directly (e.g. `jobApi.jobSearch(...)`) — never `axios` itself.

## State management

Zustand is the store library. Three stores:

- `src/store/userStore.ts` — auth/user state. Persisted to localStorage via zustand `persist`, AES-encrypted with `crypto-js` using `VITE_APP_CRYPTO_KEY` (storage key `user-store`). Only `token` and `userInfo` are persisted (`partialize`); UI flags (`loginDialogVisible`, `changePwdDialogVisible`) are not. Contains async actions `login` / `register` / `changePassword` / `logout` backed by `userApi`.
- `src/store/jobSearchStore.ts` — job search + pagination state (filters, keywords, pageNum/pageSize, results, `isLoading`). Each action re-runs `jobApi.jobSearch` with a request-sequence guard against out-of-order responses. Exported as a factory (`createJobSearchStore`) plus two page-scoped instances (`useHomeJobSearchStore` for the home search, `usePublishJobSearchStore` for "my publish") — pass the instance to `JobSearchContent`/`JobPublishMain` via a `store` prop so the two pages never share filter state. Not persisted.
- `src/store/interviewStore.ts` — **AI interview state**: `connected` / `state` (idle/greeting/listening/processing/speaking/done/error) / `transcripts` (live captions) / `report`, plus setters and `reset`. Not persisted.

The global `LoginDialog` / `ChangePwdDialog` are mounted once at the App level (`src/app/App.tsx`) and driven by userStore flags — components open them by setting the flag, not by rendering the dialog.

## Routing & auth

- `src/app/router.tsx` — `createBrowserRouter` (react-router-dom v7). Routes wrapped in `BaseLayout` (NavBar + optional header carousel + FooterBar); the home page uses `HomeLayout`.

| Path | Page | Guard |
|------|------|-------|
| `/` | `HomePage` | public (`/home`, `/index` redirect here) |
| `/job/:id/detail` | `JobDetailPage` | public |
| `/job/create` | `JobDetailPage` (create mode) | `RequireAuth roles=['HR']` |
| `/job/my-publish` | `MyPublishPage` | `RequireAuth roles=['HR']` |
| `/job/my-apply` | `MyApplyPage` | `RequireAuth roles=['SEEKER']` |
| `/resume/my` | `ResumePage` | `RequireAuth roles=['SEEKER']` |
| `/resume/:resume_id` | `ResumePage` | `RequireAuth` (any logged in) |
| `/resume/list` | `ResumeListPage` | `RequireAuth roles=['HR']` |
| `/interview/:job_id` | `InterviewPage` | `RequireAuth roles=['SEEKER']` |
| `/interview/report/:session_id` | `InterviewReportPage` | `RequireAuth` (any logged in) |
| `/403` `/500` | Forbidden / ServerError | public |
| `*` | `NotFoundPage` | public |

Notes:
- `RequireAuth` reads `userInfo.role` (a `DtoUserRole` number). **Logged out → shows a placeholder and pops the login dialog (no redirect)**; role mismatch → `Navigate` to `/403`. The login dialog has no redirect-on-success behavior.
- react-router v7 static-segment priority keeps `/interview/report/:session_id` from being swallowed by `/interview/:job_id`.
- NavBar "热门 `/hot`" / "关于 `/about`" have **no routes** (they fall to `*` → 404); message / favorite / history icons are `console.log` placeholders.

## AI interview feature (`src/features/interview/`)

The voice-interview client. Flow: on entry `InterviewPage` **立即调 `POST /interview/start`**（没有独立的"查询未完成会话"接口）→ 响应 `is_reconnected=true` 时弹 **Modal「继续 / 开始新会话」**（`InterviewPage.tsx` 的 `Gate` 状态机：`checking → pending | decided`）→ 选「继续」走 `resume(sessionId)`（`resume=true` 连 WS），选「新会话」走 `start()` → 打开 WS。

> ⚠ **已知缺陷（待修）**：`start()`（`useInterviewSession.ts:52`）会**再调一次 `interviewStart`**，而 go-resume 的 `Start` 只看 `JSess` 里最后一个会话：状态为 `running` 时会直接返回同一个 session_id 并置 `is_reconnected=true`。因此用户选「开始新会话」实际仍是**重连旧会话**；且 `InterviewPage` 已经调过一次 start，一次进入页面会创建/复用两次。修法需要跨仓库改动：go 侧给 `Start` 加 `force_new`（或新增 `DELETE /interview/session`）真正作废旧会话，前端「新会话」分支显式传该标记并把 `InterviewPage` 拿到的 session_id 传下去复用。

- `services/protocol.ts` — WS event-name constants + message types (single source of truth for event names; `WS_OUT`, `WS_IN`, `AUDIO_EVENT`).
- `services/interviewSocket.ts` — WebSocket singleton (`getInterviewSocket` / `destroyInterviewSocket`). **Protocol**: text frames = JSON signaling; binary frames = audio. Sends `hello { session_id, resume, interviewer_type }`（面试官角色 base/manager/hr，默认 base）; **auto-responds `pong` on `ping`** (keeps long interviews alive). `sendPlayEnd()` — 面试官语音播放完成后发 C→S `play_end` 通知后端播放确实结束（播放完成同步，**必选**；S→C 的 `audio_end` 是「数据发完」，两者不是同一事件）。WS URL defaults to same-origin `ws(s)://${location.host}/interview/ws` (scheme derived from `location.protocol`; requires reverse-proxying `/interview/ws`, see `.env.production` comment). Only set `VITE_WS_URL` for cross-origin WS — do **not** hardcode `localhost` in dev, because the self-signed cert only covers `127.0.0.1` (access the app at `https://127.0.0.1:5173`).
- `hooks/useInterviewSession.ts` — **session-lifecycle hook** (the old `InterviewRoom` logic): `start()` / `resume(sessionId)` → WS connect → event subscriptions (`hello_ack`/`transcript`/`partial`/`done`/`error`) → mic/speaker orchestration → navigate to report on `done`. **麦克风从 `hello_ack` 后全程常开**（配合回声消除），仅 `done`/主动结束停止。`resume()` 只连 WS、不拉历史字幕（go-resume 当前没有 conversation 读接口）；重连后的上下文由服务端在 `_handle_reconnect` 里重述被打断的题目承担。
- `hooks/useMicrophone.ts` + `public/worklets/pcm16k-worklet.js` — `getUserMedia` → AudioContext → AudioWorklet downsampling to **16kHz 16-bit mono PCM, 640 bytes/frame** → WS binary frames.
- `hooks/useSpeaker.ts` — decodes TTS **MP3 chunks**（`__audio` 累积）into a play queue，S→C `audio_end` 触发解码播放。**播放完成同步（ack）**：`audio_end` 到达即置 `ackPendingRef`，并立刻尝试 `sendAckIfDrained()`；`source.onended` 与 `playNext()` 空队列分支也调用它。`sendAckIfDrained()` 仅在「ack 未发 + 无音频在播 + 队列空 + `decodingRef === 0`（无 decodeAudioData 在途）」时才发 C→S `play_end`。
  - 关键点：**不能只在 `onended` 里 ack**——若 `audio_end` 到达时队列已空（TTS 一个 chunk 都没产出，或最后一块先播完、`audio_end` 后到），会永不回 `play_end`，服务端只能等满 `ack_timeout_s`（默认 10s）。`decodingRef` 用于覆盖 `decodeAudioData` 异步回调尚未返回的窗口。
  - 服务端下行只是「发完分块」就发 `audio_end`，不代表播放结束；播放结束由前端 ack。新协议无 `interrupt`/`candidate_interrupt` 事件（服务端自行检测打断；麦克风常开+回声消除）。
- `components/InterviewRoom.tsx` — thin UI shell (job title + `StatusBar` + `TranscriptPanel` + mic/end controls); all logic lives in `useInterviewSession`. **状态展示做了播放同步**：`displayState = speaking ? 'speaking' : state` —— 只要客户端音频队列仍在播放就显示「面试官提问中」，避免服务端已转 listening 但音频尾部未播完时出现「正在聆听」与播放不同步。
- `components/StatusBar.tsx` — connection / mic / playback / interview-state indicators.
- `components/TranscriptPanel.tsx` — live caption bubbles, auto-scroll.
- `views/InterviewReportPage.tsx` — `interviewGetReport`, JSON.parse, renders dimensions / summary / per-question Q&A. **注意 DTO 字段名是小写的 `res.report` / `res.Report` 不存在**（后端 JSON tag 为 `report`）；总分显示口径是 `/ 100`（`total_score` 为百分制整数）。

Event names sent by the backend (see interview-master CLAUDE.md for the full protocol): `hello_ack` / `ping` / `partial` / `transcript` / `audio_end` / `done` / `error` + 二进制 MP3（**无 `state` / `interrupt` / `bot_speech` / `audio_start` / `candidate_interrupt`**）。

**Store usage note**: components subscribe to `interviewStore` **selectively** (`useInterviewStore(s => s.xxx)`) — avoid whole-store subscription which re-renders on every transcript.

## Project structure

Feature-based layout under `src/`:

- `src/app/` — app shell: `main.tsx` (entry, QueryClientProvider, ErrorBoundary, window error listener), `App.tsx` (antd `ConfigProvider` zhCN + global dialogs), `ErrorBoundary.tsx`, `router.tsx`.
- `src/core/` — layout (`layouts/BaseLayout` / `NavBar` / `FooterBar`) and `styles/global.css` (`--el-color-primary:#409eff`).
- `src/features/<feature>/` — per-feature code split into `views/` (route pages), `components/`, `services/` (and `hooks/` for interview).
  - `auth/` — login / register / captcha / change-password. The login dialog is split into `LoginForm` / `RegisterForm` / `RoleSelect` / `CaptchaField` with shared validation rules in `formRules.ts`. Captcha renders the **backend-issued captcha** via `go-captcha-react` (click / slide / rotate modes) — no longer a local slider.
  - `job/` — job search (`JobSearchContent` / `SearchFilter` / `JobPageList`), detail/create (`JobMain`), my-publish (`JobPublishMain`), my-apply (`JobApplyMain`).
  - `resume/` — resume editor (`ResumeMain`, four modes create/owner_view/change/other_view) and HR-side resume list (`ResumeListMain`).
  - `interview/` — AI interview client (see above).
  - `error/` — 403 / 404 / 500 pages.
- `src/shared/` — cross-cutting code: `services/` (httpClient + generated clients, plus `jobFilter.ts` which memoizes the `jobGetFilter` dictionary fetch so multiple pages share one request), `types/` (re-exports gen DTOs plus app types like `UserInfo`, `JobPart`), `components/` (`DataRange`; **`SlideVerify` is dead code** — the local slider was replaced by backend captcha), `utils/` (`encryption`).
- `src/store/` — zustand stores.
- `public/worklets/` — `pcm16k-worklet.js` audio worklet.
- Path alias `@` → `src/` (in `vite.config.ts` and tsconfig).

## Environment & Vite config

- `.env.development` — `VITE_PROXY_TARGET=http://localhost:50052`, `VITE_API_BASE_URL=/api`, `VITE_APP_CRYPTO_KEY`, `VITE_INTERVIEW_WS_TARGET=ws://127.0.0.1:8100`.
- `.env.production` — `VITE_API_BASE_URL=http://localhost:50052` (direct), `VITE_APP_CRYPTO_KEY`, `VITE_INTERVIEW_WS_TARGET=ws://localhost:8100`.
- `vite.config.ts` — alias `@`→`./src`, `server.host: '0.0.0.0'`, HTTPS with `./certs/`, `/api` proxy (rewrite strips `/api`, `cookiePathRewrite` keeps the `/user/refresh` refresh-cookie path under `/api`), `/interview` WS proxy (`ws: true`).

## Conventions

- Data fetching is done with `useEffect` + `useState` calling the API singletons directly. `@tanstack/react-query` (QueryClientProvider, `retry: 2`, `refetchOnWindowFocus: false`) is wired up in `main.tsx` but **not used in any feature** — keep to the existing pattern unless asked otherwise.
- UI is **antd 6.5.1** with locale `zh_CN` and primary color `#409eff`; UI copy is Chinese.
- New app-level types go in `src/shared/types/index.ts`; backend DTOs come from the generated `data-contracts`.
- `DtoUserRole`: Invalid / Admin / PM / HR / Seeker — the frontend uses the enum names (`Seeker` for value 4); keep these in sync with the Go backend's role enum.
