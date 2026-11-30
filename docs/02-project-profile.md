# 02. 프로젝트 프로필

도입하기 전에 아래 표를 채운다. 각 항목은 정해진 자리 하나로만 들어간다([01의 결합 모델](01-concepts.md#결합-모델-프로젝트-특성은-정해진-자리로만-들어간다)).
에이전트에게 도입을 맡길 때는 채운 프로필을 함께 넘긴다. 모르는 항목은 저장소를 조사해서 채우고, 판단이 필요한 항목만 사용자에게 묻는다.

"예시"는 eigent(Electron + React 렌더러, Python 백엔드·서버, eigent-ai/eigent 포크)에서 실제로 쓴 값이다.

## 기본 모듈

| 항목 | 질문 | 들어가는 곳 | 예시(eigent) |
|---|---|---|---|
| 프로젝트 이름 | 문서 제목에 쓸 이름은? | `WORKFLOW_PROJECT_NAME` | `Eigent 포크` |
| 기본 브랜치 | 공표 기준 브랜치는? | `WORKFLOW_MAIN_BRANCH` | `main` |
| 에이전트 | 팀이 쓰는 코딩 에이전트는? | `WORKFLOW_AGENTS` | `claude codex` |
| 기본 에이전트 | 가장 많이 쓰는 에이전트는? preset이 먼저 합성되는 통합이다 | `WORKFLOW_DEFAULT_AGENT` | `claude` |
| 문맥 파일 | 에이전트가 읽는 지침 파일은? 모두 같은 파일을 읽으면 하나 | `WORKFLOW_CONTEXT_FILES` | `AGENTS.md`(Claude Code와 Codex 모두 읽음) |
| 운영 문서 | 대상 저장소의 워크플로 문서를 어디에 둘까? | `WORKFLOW_DOC` | `docs/fork-workflow.md` |
| 아키텍처 영역 | 영역과 경계는? 먼저 읽어야 할 규칙 문서는? | constitution 원칙 II | 렌더러·Electron·backend·server, `docs/design-system/design.md`, `docs/product-terminology.md` |
| 생성 파일 | 직접 고치면 안 되는 생성물은? | constitution 원칙 II | `src/style/generated` |
| 라이선스 | 새 파일의 저작권 헤더 정책은? | constitution 원칙 II | 업스트림 관례 유지(Eigent.ai 헤더), `.specify/`는 제외 |
| 도구 | 패키지 관리자와 실행 도구는? | constitution 원칙 III | npm(lockfile 커밋 금지), Python은 uv |
| 품질 게이트 | push 전에 반드시 통과해야 할 검사는? | constitution 원칙 III, 운영 문서 | `npm run lint`, `npm run type-check`, 변경 관련 vitest |
| 기준선 | 이미 실패하는 검사가 있나? | constitution 원칙 III, 구현 규율 | eslint 오류 44개(업스트림), 전체 vitest의 기존 실패 |
| 영역별 검증 | 영역마다 쓰는 검증 명령은? | 구현 규율의 "이 프로젝트의 검증 수단" | 변경 vitest, `uv run --group dev pytest`, Electron e2e 스크립트 |
| 다국어·도메인 원칙 | 프로젝트에 필요한 추가 원칙은? | constitution 원칙 VIII 이후 | 로캘 구조와 `check:i18n` |
| 커밋 훅·포매터 | 커밋 때 파일을 고치는 도구가 있나? spec-kit 관리 파일을 건드리나? | `.prettierignore` 등 + `WORKFLOW_EXTRA_CHECKS` | lint-staged가 `*.py`에 라이선스 헤더, `*.json`에 prettier → `.specify/` 제외 |
| 에이전트 디렉터리 무시 | `.claude/`·`.agents/`가 통째로 무시되나? | `.gitignore` 재포함 규칙 | 업스트림이 둘 다 무시 → `speckit-*`만 재포함 |
| CI | 워크플로 검사를 어디서 돌릴까? | `.github/workflows/workflow-check.yml` | GitHub Actions |

## 포크 모듈(원본을 포크한 경우)

| 항목 | 질문 | 들어가는 곳 | 예시(eigent) |
|---|---|---|---|
| 원본 원격 | 원본을 가리키는 원격 이름과 브랜치는? | `UPSTREAM_REMOTE`, `UPSTREAM_BRANCH` | `upstream`, `main` |
| mirror | 원본을 따라가는 로컬 브랜치 이름은? | `UPSTREAM_MIRROR` | `upstream-main` |
| 원본 링크 | 원본 커밋 URL의 앞부분은? | `UPSTREAM_COMMIT_URL` | `https://github.com/eigent-ai/eigent/commit` |
| ledger | 미반영 목록을 어디에 둘까? | `UPSTREAM_LEDGER` | `spec-docs/upstream/upstream-main-unmerged-commits.md` |
| 보호 경로 | 원본 변경을 특히 조심해서 볼 경로는? | `UPSTREAM_PROTECTED_PATHS` | DB 마이그레이션, `.github/workflows/`, 생성 토큰, 로캘, 서명·빌드 설정, 포크가 수정한 원본 파일 |
| 마이그레이션 | DB 마이그레이션 경로는? | `UPSTREAM_MIGRATION_PATHS` | `alembic/versions/`, `migrations/` |
| 수정한 원본 파일 | 포크가 고친 원본 소유 파일은? | 운영 문서의 "수정한 원본 소유 파일" 표 | `AGENTS.md`, `.gitignore`, `.prettierignore`, `.markdownlintignore`, `licenses/update_license.js` |
| 시작 상태 | 원본과 이력을 공유하나? 원본 기록 없이 받아 온 커밋이 있나? | 기준선 필요 여부([04의 2절](04-adopt-fork.md#2-시작-상태를-판정한다)) | 공유, 분기점 이후 기록 없는 반영 없음 → 기준선 불필요 |
| 커밋 직후 검증 | 원본 커밋을 반영한 직후 영역별로 무엇을 돌릴까? | 동기화 스킬 2-5절 | 변경 vitest, backend `--group dev`, server `--extra dev` + 테스트 전용 환경 변수 |
| 운영상 확인 | 원본 변경이 배포·사용자 데이터에 미칠 영향을 어디까지 볼까? | 동기화 스킬의 분석 단계 | 릴리스 워크플로의 비밀값 전제, 기기 데이터 이전 |

## 프로필을 채우는 요령

- 값은 저장소에서 확인한다. 예를 들어 품질 게이트는 CI 설정에서, 커밋 훅은 `.husky/`·`.lintstagedrc*`·`pre-commit` 설정에서 찾는다.
- 이미 실패하는 검사는 도입 전에 한 번 실행해서 기준선을 저장한다. 기준선 없이 "통과"를 요구하면 첫날부터 모든 작업이 실패한다.
- 정하기 어려운 값(기본 에이전트, 라이선스 정책, 기준선 커밋)은 사용자에게 묻는다. 나머지는 근거와 함께 제안한다.
