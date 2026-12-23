# Movie Checklist (감독 체크리스트)

## 1. 프로젝트 소개

시네필을 위한 감독별 영화 체크리스트 웹앱입니다. 감독의 필모그래피를 목록으로 보면서 본 영화를 체크하고 별점을 매겨, 어떤 감독의 작품을 얼마나 봤는지 관리하는 것이 목적입니다.

## 2. 기술 스택

- **프레임워크:** Next.js 16, React 19, TypeScript
- **로그인·데이터:** Firebase Authentication, Cloud Firestore
- **테스트:** Vitest, Testing Library
- **배포:** Vercel

## 3. 이용 방법

**웹사이트:** https://movie-checklist-psi.vercel.app

- 이메일과 비밀번호로 가입하고 로그인합니다.
- 감독별 영화 목록에서 본 영화를 체크하고 0.5점 단위로 별점을 매깁니다.
- 감독명이나 영화명으로 검색하고, 전체·본 영화·안 본 영화·별점 매긴 영화로 걸러 봅니다.
- 관리자 계정은 관리자 페이지에서 감독과 영화 목록을 추가·수정할 수 있습니다.

직접 운영하려면 Firebase 프로젝트가 필요합니다.

```bash
git clone https://github.com/imjw0826/movie_checklist.git
cd movie_checklist
npm install
npm run dev
```

1. `.env.local`에 Firebase 설정값(`NEXT_PUBLIC_FIREBASE_API_KEY` 등 `src/lib/firebase/config.ts`에서 읽는 값)을 넣습니다.
2. Firebase Authentication에서 Email/Password 로그인을 켭니다.
3. Firestore를 만들고 `firestore.rules`의 규칙을 적용합니다.

## 4. 최근 업데이트

2026-12-23

- 영화 목록에 TMDB 포스터를 작게 보여 줍니다. 포스터 경로는 `scripts/fetch-posters.mjs`가 모아 `src/data/posters.json`에 저장합니다. GitHub Actions의 **Fetch TMDB posters**를 실행하면 되고, 저장소 Secrets에 `TMDB_API_KEY`가 있어야 합니다. 관리자 페이지에서 영화마다 포스터 경로를 직접 넣을 수도 있습니다.
- 설정 화면에 **감독·영화 추가 요청**을 넣었습니다. 사용자가 목록에 없는 영화나 감독을 보내면 관리자 페이지 맨 위에 요청이 쌓이고, 승인하면 카탈로그에 바로 추가됩니다. 새 Firestore 규칙(`firestore.rules`의 `requests`)을 배포해야 동작합니다.

2026-06-17
