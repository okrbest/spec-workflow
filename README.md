# spec-workflow — spec-kit + Superpowers 결합 워크플로 표준

이 저장소는 spec-kit(명세 파이프라인)과 Superpowers(구현 규율)를 함께 쓰는 개발 워크플로를 다른 프로젝트에
반복해서 도입하기 위한 설치 가이드와 템플릿이다. 다른 제품 저장소의 정보 없이 새 환경에서 시작할 수 있다.
Claude·Codex·Cursor에 같은 명세 흐름과 Superpowers 실행 절차를 연결한다.

| 유형 | 언제 | 도입하는 것 |
|---|---|---|
| 독자 프로젝트 | 저장소를 직접 만들어 개발한다 | 기본 모듈 |
| 포크 프로젝트 | 원본 저장소를 포크해서 독자적으로 개발하고, 원본의 변경도 계속 받아 온다 | 기본 모듈 + 원본 동기화 모듈 |

표준 판: **spec-workflow v1.4.0**([변경 기록](CHANGELOG.md))

## 결합 흐름

모든 요청은 먼저 조회·검토, 원본 동기화, 원칙 변경, 기존 작업 재개, 단순 수정, 국소 버그 수정, 전체 결합 흐름으로 분류한다.
동작·계약·영향 범위로 판단하고 편집 전에 분류와 근거를 알린다. [분류 기준과 전환 절차](docs/06-daily-workflow.md#요청을-먼저-분류한다)를 따른다.
새 기능·설계 변경에는 다음 흐름을 적용한다.

```text
brainstorming → constitution → specify → (clarify) → plan → tasks → (analyze)
  → implement [worktree 준비 → Superpowers 실행·TDD → 리뷰·검증]
  → converge → finishing-a-development-branch
```

원칙은 처음 수립하고 이후 기능에서는 기존 원칙을 확인한다. 계획·태스크는 spec-kit이 관리한다.
implement에서는 서브에이전트를 지원하면 `subagent-driven-development`, 순차 실행이면 `executing-plans`를 사용한다.

## 무엇이 들어 있나

```text
spec-workflow/
├── docs/        표준 가이드(아래 문서 지도)
├── templates/   대상 저장소로 렌더링해 복사하는 원본
├── scripts/     대상 저장소의 .specify/scripts/로 그대로 복사하는 검사·도구와 테스트
└── tools/       도입할 때만 쓰는 렌더링 도구(대상 저장소로 복사하지 않는다)
```

## 문서 지도

| 문서 | 읽는 때 |
|---|---|
| [00 환경 준비](docs/00-prerequisites.md) | 도구가 없는 환경에서 Git·Node·uv·specify CLI와 에이전트·Superpowers를 설치한다 |
| [01 개념과 결합 모델](docs/01-concepts.md) | 처음. 두 도구의 역할과, 표준과 프로젝트 고유 값이 어디서 만나는지 |
| [02 프로젝트 프로필](docs/02-project-profile.md) | 도입 전. 프로젝트의 특성을 정리하고 각 값이 들어갈 곳을 정한다 |
| [03 독자 프로젝트 도입](docs/03-adopt-standalone.md) | 기본 모듈을 설치한다(포크도 여기서 시작) |
| [04 포크 프로젝트 도입](docs/04-adopt-fork.md) | 원본 동기화 모듈을 추가한다 |
| [05 원본 동기화](docs/05-upstream-sync.md) | 원본 커밋을 하나씩 평가해서 반영하는 방법 |
| [06 일상 개발 흐름](docs/06-daily-workflow.md) | 도입 뒤 기능·수정 작업을 할 때 |
| [07 검증과 CI](docs/07-verification.md) | 구성 검사가 무엇을 잡는지, 기준선 비교 방법 |
| [08 업그레이드](docs/08-upgrade.md) | spec-kit·Superpowers·이 표준이 바뀌었을 때 |
| [09 문제 해결](docs/09-troubleshooting.md) | 증상별 원인과 해결 |
| [10 기존 프로젝트 적용](docs/10-adopt-existing.md) | 기존 spec-kit·코드·규칙을 보존하며 표준을 적용한다 |
| [11 설치 후 동작 확인](docs/11-smoke-test.md) | 세 앱에서 실제 스킬 실행과 연결을 확인한다 |
| [12 에이전트별 설치와 상태 확인](docs/12-agent-setup.md) | 앱마다 spec-kit·Superpowers가 적용됐는지 확인하고 빠진 것을 설치한다 |
| [13 UI 디자인 스킬 결합](docs/13-ui-design-workflow.md) | 프론트엔드 작업에서 디자인·UX 검색·코드 리뷰를 기존 단계에 연결하고, 스킬 설치 상태와 사본의 판 차이를 확인한다 |

## 빠른 시작

아래에서 `$SPEC_WORKFLOW`는 이 저장소를 clone한 위치, `$TARGET`은 도입할 저장소다.

```bash
git clone https://github.com/okrbest/spec-workflow.git
export SPEC_WORKFLOW="$PWD/spec-workflow"
```

1. [00 환경 준비](docs/00-prerequisites.md)로 specify CLI 1.4.5와 에이전트별 Superpowers를 설치한다.
   `$TARGET`에서 `node "$SPEC_WORKFLOW/scripts/check-agent-setup.mjs"`로 [설치 상태](docs/12-agent-setup.md)를 확인한다.
2. [02 프로젝트 프로필](docs/02-project-profile.md)을 채운다.
3. `$TARGET`에서 작업 브랜치를 만들고 [03 독자 프로젝트 도입](docs/03-adopt-standalone.md)을 순서대로 따라 한다.
4. 포크 프로젝트라면 03의 11단계 뒤에 [04 포크 프로젝트 도입](docs/04-adopt-fork.md#도입-순서)의 1~5절을 끼워 넣는다.
   기본 모듈을 이미 쓰는 저장소에 동기화 모듈만 더할 때는 [04의 6절](docs/04-adopt-fork.md#6-기본-모듈을-쓰던-저장소에-추가한다)을 따른다.
5. `node .specify/scripts/check-workflow-wiring.mjs`와 테스트를 실행하고, [11](docs/11-smoke-test.md)로 세 도구의 실제 동작을 확인한다.

에이전트에게 도입을 맡길 때는 "`$SPEC_WORKFLOW/docs/03-adopt-standalone.md`(포크면 04도)를 따라 대상 저장소에 워크플로를 도입해 줘"라고
지시하고, 02의 프로필을 함께 넘긴다.

## 이 저장소 자체를 검증한다

```bash
node scripts/tests/workflow-env.test.mjs
node scripts/tests/agent-setup.test.mjs
node scripts/tests/ui-skills.test.mjs
node scripts/tests/upstream-sync.test.mjs
node tools/tests/render.test.mjs
# specify CLI 1.4.5가 설치된 환경에서 실제 도입까지 확인한다.
node tools/tests/adoption.test.mjs
```

`adoption.test.mjs`는 임시 저장소에서 세 도구를 함께 설치하고, 독자·포크 유형과 기본 도구를 바꾼 6개 조합을 검증한다.
그 안에서 `workflow-wiring`과 `upgrade-integrations` 테스트도 실행한다. 두 테스트는 대상 저장소에서도 직접 실행할 수 있다.
구성 검사와 실제 에이전트 실행의 차이는 [설치 후 동작 확인](docs/11-smoke-test.md)에 정리했다.
