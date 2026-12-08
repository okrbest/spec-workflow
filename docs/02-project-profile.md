# 02. 프로젝트 프로필

설치 전에 대상 저장소의 값을 정한다. 아래 기본값과 예시는 형식을 설명하기 위한 것이며 특정 제품의 설정이 아니다.
기존 프로젝트는 저장소에서 확인하고, 새 프로젝트는 사용자 요구를 바탕으로 정한다. 모르는 값을 과거 사례에서 가져오지 않는다.

## 기본 모듈

| 항목 | 들어가는 곳 | 기본값 또는 작성 방법 |
|---|---|---|
| 프로젝트 이름 | `WORKFLOW_PROJECT_NAME` | 대상 프로젝트 이름 |
| 기본 브랜치 | `WORKFLOW_MAIN_BRANCH` | `main`. 기존 저장소는 실제 기본 브랜치 |
| 에이전트 | `WORKFLOW_AGENTS` | `claude codex cursor-agent` |
| 기본 에이전트 | `WORKFLOW_DEFAULT_AGENT` | `claude`. 팀이 선택한 통합으로 변경 가능 |
| 문맥 파일 | `WORKFLOW_CONTEXT_FILES` | `AGENTS.md CLAUDE.md`. 공유하려면 CLAUDE.md에서 `@AGENTS.md` import |
| 운영 문서 | `WORKFLOW_DOC` | `spec-docs/workflow.md` |
| 아키텍처 | constitution 원칙 II | 실제 영역·경계·설계 문서. 새 프로젝트는 constitution·plan에서 정한다 |
| 생성 파일 | constitution 원칙 II | 실제 생성 경로와 재생성 명령. 없으면 없음 |
| 라이선스 | constitution 원칙 II | 대상 저장소의 라이선스·저작권 고지·헤더 규칙 |
| 개발 도구 | constitution 원칙 III | 언어·패키지 관리자·lockfile 정책. Python은 uv 사용 |
| 품질 게이트 | constitution 원칙 III, 운영 문서 | 빌드·테스트·lint·타입 검사 등 실제 실행할 명령 |
| 실패 기준선 | 구현 규율 | 시작 커밋, 실행 명령, 실패 목록. 실행 전에는 미측정으로 기록 |
| 영역별 검증 | 구현 규율 | 변경 범위별 단위·통합·종단 검사 명령과 필요한 테스트 환경 |
| 도메인 규칙 | constitution 원칙 VIII 이후 | 보안·데이터·다국어 등 프로젝트에 필요한 원칙 |
| 커밋 훅·포매터 | ignore 설정, `WORKFLOW_EXTRA_CHECKS` | 실제 관리 파일을 바꾸는 도구만 확인해서 제외 규칙 작성 |
| 에이전트 무시 규칙 | `.gitignore` | 세 통합의 `speckit-*`는 공유하고 개인 설정은 제외 |
| CI | `.github/workflows/workflow-check.yml` 또는 기존 CI | 검사 명령을 대상 CI에서 실행 |

운영 문서처럼 사용자의 요청으로 만드는 문서 가운데, 사용자에게 설명을 제공하거나 사용자에게 작성을 요청하는 문서는 `spec-docs/` 아래에 둔다.
`docs/`는 제품 문서나 원본 소유 파일이 이미 쓰는 경우가 많고, 저장소에 따라 `.gitignore`가 무시한다.

코드가 없는 새 프로젝트는 아직 실행할 수 없는 테스트를 통과로 쓰지 않는다.
첫 plan·tasks에 검증 환경 구축을 포함하고, 구현 전 기준선을 측정한다.

## 포크 모듈

| 항목 | 들어가는 곳 | 기본값 또는 작성 방법 |
|---|---|---|
| 원본 원격·브랜치 | `UPSTREAM_REMOTE`, `UPSTREAM_BRANCH` | `upstream`, 원본의 실제 기본 브랜치 |
| mirror | `UPSTREAM_MIRROR` | `upstream-main` |
| 원본 링크 | `UPSTREAM_COMMIT_URL` | `https://github.com/OWNER/REPO/commit`의 OWNER·REPO를 실제 원본으로 변경 |
| ledger | `UPSTREAM_LEDGER` | `spec-docs/upstream/upstream-unmerged-commits.md` |
| 보호 경로 | `UPSTREAM_PROTECTED_PATHS` | 포크가 고친 파일, CI, 배포, 로캘, 데이터 이전 등 실제 보호 대상의 정규식 |
| 마이그레이션 | `UPSTREAM_MIGRATION_PATHS` | 실제 DB 마이그레이션 경로의 정규식. 없으면 아무 경로도 매칭하지 않는 `a^` |
| 수정한 원본 파일 | 운영 문서의 표 | 경로·수정 내용·이유를 기록한다. 없으면 없음 |
| 시작 상태 | 기준선 여부 | 공통 조상과 이전 반영 기록을 확인한다. [04](04-adopt-fork.md#2-시작-상태를-판정한다) 참조 |
| 반영 직후 검증 | 동기화 스킬 2-5절 | 변경 영역의 회귀 테스트·타입 검사·통합 검사 등 |
| 운영 영향 | 동기화 스킬 분석 단계 | 사용자 데이터, 설정, 배포, 외부 서비스 등 실제 영향 |

원본 URL과 기준선 SHA는 추측하지 않는다. 보호할 경로를 비워 두는 대신 해당 없음과 이유를 기록한다.

## 값을 어디서 확인하나

- 기본 브랜치와 원본은 Git remote와 저장소 설정에서 확인한다.
- 품질 게이트는 CI, 패키지 스크립트, 테스트 설정에서 확인한다.
- 커밋 훅과 포매터는 해당 설정에서 확인한다. 예시는 도구가 실제로 있을 때만 적용한다.
- 이미 실패하는 검사는 시작 커밋에서 실행한 결과로 판단한다. 다른 저장소의 실패 수치를 복사하지 않는다.
