# ProductiveME 작업 지침

개인 생활(career, finance, personal-data, life)의 소스를 모아 상태를 보여주는 로컬 우선 앱이다. AI 도구가 작업 전에 읽는 요약이며, 상세 규칙은 연결된 문서가 기준이다.

- 브랜치·PR·병합·릴리스: [CONTRIBUTING.md](CONTRIBUTING.md)
- 실행·환경변수·컨테이너: [README.md](README.md)
- 화면 글꼴과 텍스트: [docs/typography.md](docs/typography.md)

## 구조

```text
ProductiveME/
├── apps/                  # 실행하는 앱
│   ├── api/               # Fastify API와 SQLite 저장
│   │   ├── src/
│   │   ├── test/
│   │   └── openapi.json   # 생성 파일
│   ├── sync/              # 수집 실행 명령
│   │   ├── src/
│   │   └── test/
│   └── web/               # React 화면 (서버 데이터는 lib/api-client.ts로만 접근)
│       └── src/
│           ├── components/  # 화면과 컴포넌트, 테스트는 같은 폴더
│           ├── lib/         # API 클라이언트, 생성한 API 타입, 날짜 계산
│           └── styles/      # 디자인 토큰
├── packages/              # 앱이 함께 쓰는 코드
│   ├── core/              # 도메인 타입, registry 검증, 신호 규칙 (다른 워크스페이스에 의존하지 않음)
│   └── sources/           # GitHub·Notion·폴더 연동, 수집 실행, 스냅샷 저장
├── docs/
│   ├── adr/               # 구조 결정 기록
│   ├── mockups/           # 화면 시안
│   └── superpowers/       # 작업별 설계(specs)와 계획(plans)
├── scripts/               # Docker 점검 스크립트
├── registry.yaml          # 초기 소스 설정
└── compose.yaml           # 로컬 컨테이너 실행 설정
```

`docs/superpowers`의 문서는 작성 시점의 기록이므로 현재 동작은 코드로 확인한다.

데이터는 소스 → 커넥터 → `Snapshot` JSON → API → 웹으로 흐른다. 할 일·계획·리뷰·자산 기록·설정과 소스 등록 변경은 SQLite에 저장한다.

## 이름

- 폴더와 TypeScript 파일은 kebab-case, React 컴포넌트 파일(`.tsx`)은 PascalCase로 짓는다. 진입점 `main.tsx`는 예외다.
- 코드와 API의 영역 ID는 `career`, `finance`, `personal-data`, `life`를 그대로 쓴다. `tools`는 소스 등록에만 쓴다.

## 변경할 때

- API 스키마를 바꾸면 `pnpm --filter @productiveme/api generate:client`를 실행한다. `apps/api/openapi.json`과 `apps/web/src/lib/openapi.d.ts`는 직접 고치지 않는다.
- `apps`끼리는 서로 import하지 않는다. 함께 쓰는 코드는 `packages`에 둔다.
- 외부 서비스는 REST API를 직접 호출하는 커넥터로 붙이고, 원본에는 쓰지 않는다.
- 커넥터를 추가할 때 함께 확인할 곳:
  - `packages/sources/src/connectors.ts`: 주소 검증과 커넥터 등록
  - `packages/sources/src/sync.ts`: 외부에 노출해도 되는 오류 문구
  - `apps/api/src/source-routes.ts`: 등록 허용 목록
  - `apps/web/src/components/SourceDialog.tsx`: 등록 화면
  - 토큰이 필요하면 `apps/sync/src/cli.ts`, `apps/api/src/main.ts`, `compose.yaml`, `.env.example`
- 실제 데이터가 없으면 빈 상태를 보여준다. 예시 수치나 성공 상태를 만들어 표시하지 않는다.

## 데이터와 보안

- 토큰은 환경변수로만 전달한다. 코드, `registry.yaml`, 스냅샷, 로그에 남기지 않는다.
- 금융 원본, `.env`, `.productiveme/`, `snapshots/`는 커밋하지 않는다. 테스트에는 가상 데이터를 쓴다.
- `.productiveme/`에는 실제 개인 데이터가 있다. 삭제하거나 초기화하기 전에 소유자에게 확인한다. `docker compose down --volumes`도 같다.

## 검증

Node 버전은 `.nvmrc`를 따른다. `pnpm` 명령이 없으면 `corepack pnpm lint`, `corepack pnpm -r typecheck`, `corepack pnpm -r test`로 실행한다. 루트의 `typecheck`와 `test`는 내부에서 `pnpm`을 다시 호출하므로 `-r`이 필요하다.

```sh
pnpm lint
pnpm typecheck
pnpm test
git diff --check
```

웹을 바꾸면 `pnpm --filter @productiveme/web build`를, Docker나 배포 설정을 바꾸면 `scripts/docker-smoke.sh`를 추가로 실행한다. 실행하지 못한 검증은 결과에 밝힌다.
