# zero-password-api 기획

이 문서는 zero-password-api 에 대해 확정한 내용을 정리한 것이다.
**[계획]** 표시는 하기로 정했지만 아직 구현하지 않은 항목이다.
**[제안]** 표시는 아직 정하지 않은 후보안이다. 하기로 정하면 이 문서를 고친 뒤 구현한다.

---

## 1. 개요

### 1.0 0Password 와 이 저장소

- 0Password 는 비밀번호를 저장하지 않고 사이트별 비밀번호 **규칙**만 모아, 크롬 익스텐션이 로그인 화면에서 보여주는 서비스다. 1.0 은 크롬 웹스토어 출시가 기준이다.
- 세 저장소가 한 방향으로 이어진다: 규칙 데이터 zero-password-db → 이 API → 익스텐션 zero-password-chrome.
- db 는 두 배포판이 있다. 이 저장소는 데이터가 들어 있는 full 버전(npm `zero-password`)을 설치하고, 익스텐션은 데이터 없이 이 API 를 부르는 lite 버전(`zero-password/lite`)을 쓴다.
- 규칙 스키마와 매칭 규칙은 db 저장소가, 화면 표시는 chrome 저장소가 정한다. 이 저장소는 그대로 전달만 한다.

### 1.1 역할

- 익스텐션(zero-password lite)이 부르는 규칙 조회 API 를 서빙한다.
- 크롬 웹스토어 출시에 필요한 짧은 소개 랜딩과 개인정보처리방침 페이지를 서빙한다.
- 하나의 Next.js 앱으로 Vercel 에서 `https://0password.startergate.dev` 로 서비스한다.

### 1.2 하지 않는 것 (1.0)

- 웹 규칙 검색 페이지
- CORS 허용 (웹 페이지에서 직접 호출)
- 규칙 등록·수정 API. 규칙은 db 저장소의 이슈 폼과 PR 로만 추가한다.
- 로그인, 사용자 데이터 저장, 통계 수집

### 1.3 받는 데이터

- 요청 경로의 호스트 이름 하나뿐이다. 비밀번호, 입력 내용, 전체 URL 은 오지 않는다.

## 2. 조회 API

### 2.1 요청

- `GET /api/{domain}`
- `{domain}` 은 익스텐션이 보낸 현재 탭의 호스트 이름이다.
- `GET`, `HEAD` 만 받고 나머지 메서드(`OPTIONS`, `POST`, `PUT`, `PATCH`, `DELETE`)는 `405` 에 `Allow: GET, HEAD` 를 붙여 답한다 (호승 결정). App Router 기본 동작은 `OPTIONS` 에 `204`, 나머지에 `Allow` 없는 `405` 라서 route 에서 직접 답한다.

### 2.2 응답

- `200 { domain, rule }`
  - `domain`: 실제로 매칭된 DB 항목. 요청과 다를 수 있다 (예: `login.coupang.com` 요청 → `www.coupang.com`).
  - `rule`: `$ref` 를 풀어 낸 규칙 객체 (형태는 db 저장소 spec).
- `404 { error: "not_found" }`: 규칙이 없다.
- 이 형식은 lite 와의 계약이다.

### 2.3 하위 호환

- 응답은 하위 호환을 항상 지킨다. 이미 배포된 익스텐션이 새 응답을 받아도 그대로 동작해야 한다.
- 바꿀 때는 **선택 필드를 추가하는 것만** 한다. 기존 필드를 지우거나, 이름·타입·의미를 바꾸지 않는다.
- 읽는 쪽(lite, 익스텐션)은 모르는 필드를 무시한다.
- `rule` 은 db 의 규칙 객체를 그대로 전달한다. db 가 규칙에 새 선택 필드를 추가해도 이 저장소는 고칠 것이 없다.
- 상태 코드의 의미도 유지한다. lite 는 `404` 만 "규칙 없음"으로 보고, 그 밖의 실패 코드는 오류로 처리한다. 그래서 규칙 없음과 잘못된 입력은 계속 `404` 로 답한다.
- 호환이 깨지는 변경이 필요하지 않도록 만들기 때문에 `/api/v2` 같은 버전 경로는 두지 않는다.

### 2.4 도메인 매칭

- db 의 `findRule` 에 맡긴다 (정확히 일치 → `www.` → 상위 도메인 순). API 는 매칭 로직을 따로 갖지 않는다.

### 2.5 입력 검증

- 조회하기 전에 db 의 `normalizeDomain` 으로 거른다. lite 가 요청 전에 쓰는 함수와 같아서 둘의 판정이 늘 같다 (호승 결정).
  - 앞뒤 공백과 끝의 점을 빼고 소문자로 바꾼다.
  - 라벨 2개 이상, 라벨마다 영문·숫자·`-` 1~63자(`-` 로 시작하거나 끝나지 않음), 전체 253자 이하가 아니면 거절한다. IP 주소(마지막 라벨이 숫자뿐인 호스트)도 거절한다 (`zero-password` 0.2.1 부터).
- 거절 응답은 `404 { error: "not_found" }` 로 둔다 (lite 계약을 바꾸지 않음).

### 2.6 캐시

- 규칙은 하루 한 번만 바뀌고, Vercel 은 새 배포마다 CDN 캐시를 새로 시작하므로 재배포 즉시 반영된다.

| 응답 | Cache-Control |
| --- | --- |
| 200 | `public, max-age=3600, s-maxage=86400` |
| 404 (도메인 형식이 틀린 경우 포함) | `public, max-age=600, s-maxage=3600` |
| 405 | 보내지 않음 |

- 익스텐션 쪽 보관 기간은 lite 캐시가 따로 정한다. `max-age` 는 브라우저 HTTP 캐시에만 해당한다.

### 2.7 CORS

- CORS 헤더는 보내지 않는다. 익스텐션은 `host_permissions` 로 호출한다.

### 2.8 위치

- API 는 `app/api/[domain]/route.ts`, 화면은 `app/` 에 있어 모두 App Router 를 쓴다.
- `next.config.ts` 의 `outputFileTracingIncludes` 키(`/api/\[domain\]`)가 이 경로에 맞춰져 있다. API 경로를 옮기면 이 키도 같이 고친다.

## 3. 페이지

### 3.0 언어

- 페이지는 언어별 경로 `/{lang}/...` 로 나눈다. 지원 언어는 `ko`, `en` (`lib/locale.ts`). 페이지는 `app/[lang]/` 아래에 둔다.
- 언어가 없는 주소(`/`, `/privacy`)는 브라우저 설정(`Accept-Language`)을 보고 `/ko/...` 또는 `/en/...` 로 리다이렉트한다 (`proxy.ts`). q 값이 가장 높은 지원 언어를 언어 부분만 비교해 고르고(`ko-KR` → `ko`), 지원하지 않는 언어나 헤더가 없으면 `en` 으로 보낸다. 질의 문자열은 유지한다.
  - 첫 경로 조각이 `ko`·`en` 이 아니면 언어 없는 주소로 본다. 페이지 이름과 언어 코드를 구분할 수 없어서 `/fr` 도 `/en/fr` 같은 주소로 리다이렉트되고, 그런 페이지가 없으므로 404 가 된다.
  - 헤더에 따라 갈 곳이 달라지므로 `307`(임시) 에 `Vary: Accept-Language` 를 붙인다 (호승 결정).
  - 언어 쿠키와 언어 전환 링크는 두지 않는다 (호승 결정).
- 각 페이지 메타데이터에 hreflang alternates(`ko`, `en`, 언어 없는 주소를 `x-default`)와 canonical 을 넣는다 (호승 결정).
- API(`/api/...`)와 확장자가 있는 파일(`/icon.svg` 등), Next 내부 경로는 리다이렉트하지 않는다.

### 3.1 소개 랜딩 (`/{lang}`)

- **[계획]** create-next-app 기본 화면을 교체한다.
- 내용: 한 줄 소개, 로그인 화면에서 규칙을 보여 주는 예시 그림 1장, 크롬 웹스토어 설치 버튼, 규칙 제보 링크(db 저장소 이슈 폼), 개인정보처리방침 링크, GitHub 저장소 링크(db·api·chrome 세 저장소).
- 웹스토어 주소가 생기기 전에는 설치 버튼을 "준비 중"으로 둔다.
- **[계획]** README 도 프로젝트 설명으로 교체한다.

### 3.2 개인정보처리방침 (`/{lang}/privacy`)

- 방문 사이트 도메인을 API 로 보내는 것은 웹스토어 정책상 web browsing activity 처리라서 방침 페이지가 필요하다.
- 언어별로 페이지를 나눠 `/{lang}/privacy` 로 둔다: `/ko/privacy`, `/en/privacy` (웹스토어 심사 대비 영어 포함). 문구는 `app/dictionaries.ts` 의 `privacyDictionaries`.
- 랜딩 아래쪽(소스 코드 목록 밑)에 이 페이지로 가는 링크를 둔다.
- 담을 내용:
  - 보내는 것: 로그인 화면을 찾았거나 팝업을 열었을 때 그 탭의 호스트 이름. 규칙 조회에만 쓴다. 한 호스트의 결과는 익스텐션에 하루 동안 캐시되어 그동안 다시 보내지 않는다.
  - 보내지 않는 것: 비밀번호, 입력 내용, 전체 URL·경로·쿼리, 쿠키, 계정 정보.
  - 익스텐션 안: 규칙 충족 여부를 보여 주려고 입력 중인 비밀번호와 같은 폼의 아이디 값을 페이지 안에서만 읽고, 어디에도 보내거나 저장하지 않는다. 조회한 호스트 이름마다 받아 온 규칙(규칙 없음 결과 포함)과 받은 시각을 `chrome.storage.local` 에 저장한다. 하루가 지나면 다시 조회하지만 지난 항목은 지우지 않고 익스텐션을 삭제할 때 함께 지워진다 (chrome 의 `ruleStorage.ts`, lite 클라이언트 기준).
  - 제보하기: 사용자가 팝업의 제보하기를 누를 때만 GitHub 규칙 요청 이슈 폼을 새 탭으로 열고, 도메인·페이지 주소(질의 문자열과 `#` 뒷부분 제외)·현재 규칙을 미리 채운다. 비밀번호는 넣지 않는다. 값이 주소에 들어 있어 탭이 열릴 때 GitHub 에 전달되고(제출 전이라도), 이슈로 공개되는 것은 사용자가 제출했을 때다. 방침의 "보내지 않는 것"·"제3자 제공 없음"은 이 제보를 예외로 밝힌다.
  - 서버 저장: 따로 저장하지 않는다. 호스팅(Vercel) 접근 로그에 요청 경로가 남을 수 있고 보관 기간은 Vercel 정책을 따른다.
  - 제3자 제공·판매 없음.
  - 문의처: 이 저장소의 GitHub 이슈(https://github.com/startergate/zero-password-api/issues). 이메일은 두지 않는다 (@startergate 결정).
  - 시행일을 표시하고, 방침이 바뀌면 페이지와 시행일을 함께 고친다.
- 메타데이터: 제목 `개인정보처리방침 · 0Password` / `Privacy policy · 0Password`, hreflang alternates 와 canonical (§3.0, `x-default` 는 `/privacy`).

### 3.3 404 화면

- 언어가 있는 주소에서 없는 페이지(`/en/nope`, `/ko/a/b`)는 그 언어의 404 화면을 `404` 상태 코드로 보여 준다. 랜딩과 같은 머리(로고·이름)와 레이아웃을 쓰고 `<html lang>` 을 유지한다.
- 문구 (@startergate 결정):

  | | ko | en |
  | --- | --- | --- |
  | 제목 | 페이지를 찾을 수 없어요 | Page not found |
  | 본문 | 주소가 바뀌었거나 없는 페이지예요. | This page doesn't exist or has moved. |
  | 링크 | 처음으로 | Go to home |
  | 탭 제목 | 페이지를 찾을 수 없어요 · 0Password | Page not found · 0Password |

- 링크는 같은 언어 랜딩(`/ko`, `/en`)으로 간다.
- 구현: 루트 레이아웃이 `app/[lang]/` 아래에 있어서 `[lang]/not-found.tsx` + `notFound()` 로는 서버 HTML 이 에러 껍데기(`<html id="__next_error__">`)로 나가고 화면은 클라이언트에서만 그려진다. 그래서 `app/global-not-found.tsx`(`experimental.globalNotFound`)로 없는 페이지 전체를 받는다. 이 파일은 route params 를 받지 못하므로 `proxy.ts` 가 경로의 언어를 요청 헤더 `x-zero-password-locale` 로 넘기고, 헤더가 없거나 지원하지 않는 값이면 `en` 으로 그린다.

## 4. 데이터

- npm 패키지 `zero-password` 의 full 버전을 의존성으로 설치해 패키지 안의 `databases/` 를 읽는다.
- `databases/` 는 요청 시점에 경로를 만들어 읽기 때문에 Next 파일 추적이 못 찾는다. `next.config.ts` 의 `outputFileTracingIncludes` 로 API 번들에 포함한다.
- 버전은 `bun.lock` 으로 고정된다. 새 규칙은 패키지 버전이 올라가고 lock 이 갱신돼야 API 에 반영된다.

## 5. 배포

### 5.1 배포

- `main` 머지 → Vercel 자동 배포.
- 규칙 갱신은 §5.2 의 자동 흐름으로 한다. 손으로 돌릴 때는 Actions 의 `update-rules` 를 `workflow_dispatch` 로 실행한다(버전을 비우면 npm 의 최신 버전).

### 5.2 규칙 갱신 시 자동 재배포

- 지난 배포 뒤 바뀐 규칙이 있을 때만 하루 한 번 npm 배포와 API 재배포가 자동으로 돈다 (전체 기획 확정).
- 흐름:
  1. db 저장소 Actions 가 매일 돌아, 바뀐 규칙이 있으면 패치 버전을 올려 npm 에 배포한다 (db 저장소 참고).
  2. 배포가 끝나면 이 저장소에 `repository_dispatch` 를 보낸다: `event_type: zero-password-released`, `client_payload: { "version": "<배포한 버전>" }`.
  3. 이 저장소의 `.github/workflows/update-rules.yml` 이 `main` 을 체크아웃해 `bun add zero-password@^<버전>` 으로 `package.json`·`bun.lock` 을 갱신하고, `feature/bump-zero-password-<버전>` 브랜치로 커밋·푸시한 뒤 `main` 대상 PR(`chore: bump zero-password to <버전>`)을 열고 자동 머지(merge commit)를 켠다.
     - 버전이 npm 에 아직 안 보이면 30초 간격으로 10번까지 기다린다.
     - 요청 버전이 `main` 에 고정된 버전보다 새롭지 않으면(늦게 오거나 반복된 dispatch) 아무것도 하지 않는다.
     - `^<버전>` 범위라 더 새 호환 버전이 이미 있으면 그 버전이 설치된다. 브랜치·PR 이름은 실제로 `bun.lock` 에 고정된 버전을 쓴다.
     - 새 PR 을 열고 자동 머지를 켠 뒤, 아직 열려 있는 더 낮은 버전의 갱신 PR(이 App 이 연 것)을 닫고 브랜치를 지운다. 둘 다 `bun.lock` 의 같은 줄을 바꿔서 하나가 머지되면 다른 하나는 충돌하기 때문이다. 더 높은 버전의 PR 은 건드리지 않는다.
     - 같은 브랜치로 이 App 이 연 열린 PR 이 있으면(반복된 dispatch) 새로 만들지 않는다. 그 PR 의 자동 머지가 꺼져 있으면(PR 을 연 직후 실패한 경우) 워크플로가 켜지 않고 실패하므로, 사람이 PR 을 확인하고 켠다. 처음 켤 때는 워크플로가 푸시한 커밋으로 고정(`--match-head-commit`)한다. 그 밖에 같은 이름의 브랜치가 이미 있으면 누가 만들었든 덮어쓰지 않고 실패한다. 닫힌 PR 이 남긴 브랜치는 지우고 다시 실행한다. 머지된 갱신 브랜치는 남아도 같은 버전을 다시 처리하지 않으므로 문제가 없다 ("Automatically delete head branches" 는 `develop` → `main` 머지 뒤 `develop` 을 지울 수 있어 켜지 않는다).
  4. 필수 검사(`ci`, `version-check`)가 통과하면 PR 이 자동 머지된다. 실패하면 머지되지 않고 PR 이 남는다.
  5. `main` 머지로 Vercel 이 다시 배포한다.
- Vercel Deploy Hook 만 부르는 방식은 `bun.lock` 이 이전 버전을 고정하고 있어 새 규칙이 들어오지 않으므로 쓰지 않는다.
- 토큰: 개인 GitHub App 을 만들어 db·api 저장소에 설치하고, 워크플로에서 `actions/create-github-app-token` 으로 설치 토큰을 만든다 (@startergate 결정). 기본 `GITHUB_TOKEN` 으로 만든 push·PR 은 다른 워크플로를 실행하지 않아 필수 검사가 돌지 않으므로, push·PR·자동 머지는 모두 App 토큰으로 한다.
  - api 저장소: 변수 `ZP_APP_CLIENT_ID`(App 의 Client ID), secret `ZP_APP_PRIVATE_KEY`(App 의 private key).
  - db 저장소도 같은 App 으로 api 저장소에 dispatch 를 보낸다 (db 저장소 참고).
- 검사 (`.github/workflows/`):
  - `ci`: `main`·`develop` 대상 PR 과 두 브랜치 push 에서 `bun install --frozen-lockfile`, `bun test`, `bun run lint`, `bun run build`.
  - `version-check`: `main` 대상 PR 의 머지 결과(GitHub 의 PR merge ref, 머지되면 `main` 이 갖게 될 `bun.lock`)에 고정된 `zero-password` 버전이 머지 결과를 만든 `main`(첫 부모)의 것보다 낮으면 실패한다. `develop` 이 `zero-password` 를 건드리지 않았으면 머지 결과는 `main` 의 버전을 따르므로 통과한다. 비교는 `scripts/zero-password-version.ts`(`bun test`).
- 자동 갱신은 `develop` 에 반영하지 않는다 (머지 커밋이 너무 잦아짐). `develop` → `main` PR 에서 `version-check` 가 실패하면 `develop` 의 `bun.lock` 을 `main` 의 `zero-password` 버전 이상으로 올린 뒤 다시 머지한다.
- 저장소 설정 (@startergate 가 한 번 해 둘 것):
  1. GitHub App 만들기 (개인 계정 소유, webhook 끔). 저장소 권한: Contents 읽기·쓰기, Pull requests 읽기·쓰기 (Metadata 읽기는 자동). 워크플로 파일은 건드리지 않으므로 Workflows 권한은 필요 없다.
  2. App 을 `zero-password-db`·`zero-password-api` 에만 설치한다.
  3. api 저장소에 변수 `ZP_APP_CLIENT_ID`, secret `ZP_APP_PRIVATE_KEY` 를 등록한다 (db 저장소에도 db 워크플로가 쓰는 이름으로 등록).
  4. api 저장소 Settings → General → "Allow auto-merge" 와 "Allow merge commits" 를 켠다 (갱신 PR 은 merge commit 으로 머지한다).
  5. `main` 보호 규칙(또는 ruleset)에 PR 필수와 필수 검사 `ci`, `version-check` 를 건다. 필수 검사가 없으면 자동 머지가 검사를 기다리지 않는다. "Require branches to be up to date before merging" 은 켜지 않는다: 켜면 자동 갱신이 있을 때마다 `develop` → `main` 전에 `main` 을 `develop` 에 받아야 한다. 대신 `version-check` 는 PR 머지 결과와 그 첫 부모(`main`)를 비교하고, `develop` 이 `zero-password` 줄을 바꾸지 않았으면 머지 결과가 `main` 의 버전을 따른다.

