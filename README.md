# spec-workflow — spec-kit + Superpowers 결합 워크플로 표준

이 저장소는 spec-kit(명세 파이프라인)과 Superpowers(구현 규율)를 함께 쓰는 개발 워크플로를 다른 프로젝트에
반복해서 도입하기 위한 표준이다. okrbest, okrbest-os(cloudflare-os 포크), eigent에서 실제로 쓰면서 고친 방식을
두 가지 프로젝트 유형으로 정리했다.

| 유형 | 언제 | 도입하는 것 |
|---|---|---|
| 독자 프로젝트 | 저장소를 직접 만들어 개발한다 | 기본 모듈 |
| 포크 프로젝트 | 원본 저장소를 포크해서 독자적으로 개발하고, 원본의 변경도 계속 받아 온다 | 기본 모듈 + 원본 동기화 모듈 |

표준 판: **spec-workflow v1.0.0**([변경 기록](CHANGELOG.md))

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
| [01 개념과 결합 모델](docs/01-concepts.md) | 처음. 두 도구의 역할과, 표준과 프로젝트 고유 값이 어디서 만나는지 |
| [02 프로젝트 프로필](docs/02-project-profile.md) | 도입 전. 프로젝트의 특성을 정리하고 각 값이 들어갈 곳을 정한다 |
| [03 독자 프로젝트 도입](docs/03-adopt-standalone.md) | 기본 모듈을 설치한다(포크도 여기서 시작) |
| [04 포크 프로젝트 도입](docs/04-adopt-fork.md) | 원본 동기화 모듈을 추가한다 |
| [05 원본 동기화](docs/05-upstream-sync.md) | 원본 커밋을 하나씩 평가해서 반영하는 방법 |
| [06 일상 개발 흐름](docs/06-daily-workflow.md) | 도입 뒤 기능·수정 작업을 할 때 |
| [07 검증과 CI](docs/07-verification.md) | 구성 검사가 무엇을 잡는지, 기준선 비교 방법 |
| [08 업그레이드](docs/08-upgrade.md) | spec-kit·Superpowers·이 표준이 바뀌었을 때 |
| [09 문제 해결](docs/09-troubleshooting.md) | 증상별 원인과 해결 |
| [10 참조 프로젝트](docs/10-reference-projects.md) | 세 프로젝트가 표준과 다른 점 |

## 빠른 시작

아래에서 `$SPEC_WORKFLOW`는 이 저장소를 clone한 위치, `$TARGET`은 도입할 저장소다.

```bash
git clone https://github.com/okrbest/spec-workflow.git
export SPEC_WORKFLOW="$PWD/spec-workflow"
```

1. 개발자 환경에 specify CLI 1.4.5와 Superpowers를 설치한다([03의 0절](docs/03-adopt-standalone.md#0-준비한다)).
2. [02 프로젝트 프로필](docs/02-project-profile.md)을 채운다.
3. `$TARGET`에서 작업 브랜치를 만들고 [03 독자 프로젝트 도입](docs/03-adopt-standalone.md)을 순서대로 따라 한다.
4. 포크 프로젝트라면 03의 11단계 뒤에 [04 포크 프로젝트 도입](docs/04-adopt-fork.md#도입-순서)의 1~5절을 끼워 넣는다.
   기본 모듈을 이미 쓰는 저장소에 동기화 모듈만 더할 때는 [04의 6절](docs/04-adopt-fork.md#6-기본-모듈을-쓰던-저장소에-추가한다)을 따른다.
5. `node .specify/scripts/check-workflow-wiring.mjs`가 `Workflow wiring OK`를 출력하면 도입이 끝난다.

에이전트에게 도입을 맡길 때는 "`$SPEC_WORKFLOW/docs/03-adopt-standalone.md`(포크면 04도)를 따라 대상 저장소에 워크플로를 도입해 줘"라고
지시하고, 02의 프로필을 함께 넘긴다.

## 이 저장소 자체를 검증한다

```bash
node scripts/tests/workflow-env.test.mjs
node scripts/tests/upstream-sync.test.mjs
node tools/tests/render.test.mjs
```

`workflow-wiring`과 `upgrade-integrations` 테스트는 구성이 끝난 대상 저장소 안에서만 돌아간다(03의 확인 단계에서 실행한다).
