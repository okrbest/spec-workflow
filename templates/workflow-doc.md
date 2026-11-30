# {{WORKFLOW_PROJECT_NAME}} 개발 절차

이 문서는 이 저장소에서 spec-kit과 Superpowers를 함께 쓰는 방법을 정한다. 원칙의 정본은
[constitution]({{WORKFLOW_DOC_TO_ROOT}}/.specify/memory/constitution.md)이고, 프로젝트 값의 정본은 `.specify/workflow.env`다.
표준은 spec-workflow v1.0.0을 따른다.

## 준비

이 저장소에서 개발하는 사람마다 한 번 준비한다.

- Git 2.40 이상과 Node 20 이상
- specify CLI 1.4.5(`specify --version`으로 확인한다). 판이 다르면 아래 "업그레이드" 절을 먼저 확인한다.
- 쓰는 에이전트마다 Superpowers 플러그인. 새 세션의 스킬 목록에 `brainstorming`, `test-driven-development`,
  `verification-before-completion`, `systematic-debugging`이 보여야 한다. 설치하지 못한 에이전트에서는
  [구현 규율]({{WORKFLOW_DOC_TO_ROOT}}/.specify/implementation-discipline.md)의 절차를 직접 따르고 미설치 사실을 기록한다.

준비가 끝나면 `node .specify/scripts/check-workflow-wiring.mjs`가 `Workflow wiring OK`를 출력하는지 확인한다.

## 브랜치

| 이름 | 역할 |
|---|---|
| `{{WORKFLOW_MAIN_BRANCH}}` | 공표 기준. 모든 작업 브랜치를 선형으로만 반영한다. |
| `NNN-기능` | 기능 작업. `specs/NNN-기능/`과 이름을 맞춘다. |
| `fix/이름`, `chore/이름` | 명세 전체가 필요하지 않은 작은 수정 |
<!-- IF FORK -->
| `{{UPSTREAM_MIRROR}}` | `{{UPSTREAM_REMOTE}}/{{UPSTREAM_BRANCH}}` 브랜치를 fast-forward로만 추적하는 mirror. 자체 커밋을 넣지 않고 origin에 push하지 않는다. |
| `sync/upstream-YYYYMMDD` | 원본 커밋을 하나씩 평가해서 반영하는 작업 |
<!-- END IF FORK -->

작업은 항상 새 브랜치에서 시작한다. 사용자 변경을 stash하거나 reset해서 숨기지 않는다.

```bash
git fetch origin
git switch {{WORKFLOW_MAIN_BRANCH}} && git merge --ff-only origin/{{WORKFLOW_MAIN_BRANCH}}
git switch -c 002-기능-이름
```

spec-kit은 Git 브랜치를 만들지 않는다. 먼저 브랜치를 만든 뒤 같은 번호로 명세를 만든다.

## 기능 개발 흐름

스킬은 Claude Code에서 `/speckit-specify`, Codex에서 `$speckit-specify`, Cursor에서 `/speckit-specify`처럼 부른다.

1. 설계 선택이 남아 있으면 Superpowers `brainstorming`으로 정리하고, 사용자가 고르면 `speckit-specify`로 넘긴다.
   요청이 명확하면 바로 `speckit-specify`로 시작한다. 이미 승인한 범위는 다시 승인받지 않는다.
2. `speckit-clarify`로 필요한 불확실성만 해소하고, `speckit-plan`으로 설계를 기록한다.
3. `speckit-tasks`로 과제를 만든다. 과제 끝에는 품질 게이트·종단 검증·SC 검증 과제가 붙는다.
4. `speckit-analyze`로 명세·계획·과제의 누락과 constitution 충돌을 확인한다.
   원칙을 바꿔야 하면 구현과 분리해서 `speckit-constitution`으로 먼저 개정한다.
5. `speckit-implement`가 [구현 규율]({{WORKFLOW_DOC_TO_ROOT}}/.specify/implementation-discipline.md)을 읽고 Superpowers 스킬을 명시적으로 로드한다.
6. `speckit-converge`로 명세와 실제 구현의 차이를 확인한다. 남은 과제가 생기면 다시 구현하고 다시 평가한다.
7. 검증 명령·결과·미실행 사유를 `verification.md`에 남긴 뒤 `{{WORKFLOW_MAIN_BRANCH}}`에 선형으로 반영한다.

```bash
git switch {{WORKFLOW_MAIN_BRANCH}}
git merge --ff-only <작업 브랜치>
```

PR을 쓰면 rebase merge만 허용한다. squash와 merge commit은 쓰지 않는다. push와 PR 생성은 사용자가 결정한다.
작은 문서 수정에는 전체 파이프라인을 강제하지 않는다. 버그 수정에는 원인 조사와 회귀 테스트를 포함한다.

## 검증 명령

```bash
node .specify/scripts/check-workflow-wiring.mjs
node .specify/scripts/tests/workflow-env.test.mjs
node .specify/scripts/tests/workflow-wiring.test.mjs
node .specify/scripts/tests/upgrade-integrations.test.mjs
specify integration status --json
```
<!-- IF FORK -->

원본 동기화 도구의 테스트는 `node .specify/scripts/tests/upstream-sync.test.mjs`다.
<!-- END IF FORK -->

<!-- PROJECT: 이 프로젝트의 품질 게이트 명령(lint, 타입 검사, 테스트)과 이미 실패하는 검사의 기준선 비교 방법을 적는다. -->

## 업그레이드

spec-kit 1.4.5는 preset과 extension을 기본 통합(`{{WORKFLOW_DEFAULT_AGENT}}`)에만 합성한다. 다른 통합을 일반 upgrade하면
그 통합의 스킬에서 프로젝트 규칙이 사라지는데도 `specify integration status`는 ok를 보고한다.
그래서 통합 업그레이드는 다음 스크립트로만 한다. 먼저 `git clone`으로 만든 임시 사본에서 실행해서 diff를 확인한다.

```bash
bash .specify/scripts/bash/upgrade-integrations.sh
```

preset 원본을 고쳤다면 `specify preset remove`를 쓰지 않는다(원본 디렉터리까지 지운다). 임시 사본에서 다음 순서로 진행한다.

```bash
TMP=$(mktemp -d)
git clone -q . "$TMP/preset-edit" && cd "$TMP/preset-edit"
mkdir "$TMP/preset-src"
cp -a .specify/presets/{{WORKFLOW_PRESET_ID}}/preset.yml .specify/presets/{{WORKFLOW_PRESET_ID}}/commands \
  .specify/presets/{{WORKFLOW_PRESET_ID}}/templates "$TMP/preset-src/"
# $TMP/preset-src에서 규칙을 고친다.
specify preset update {{WORKFLOW_PRESET_ID}} --dev "$TMP/preset-src"
bash .specify/scripts/bash/upgrade-integrations.sh --recompose
```

`--force`는 이 스크립트 안에서만 쓴다. 통합 업그레이드에 직접 붙이지 않는다.
<!-- IF FORK -->

## 원본을 반영한다

원본 반영은 [원본 정책]({{WORKFLOW_DOC_TO_ROOT}}/.specify/upstream-policy.md)과 `speckit-sync` 스킬을 따른다. 미반영 커밋을 오래된 순서로 하나씩 평가하고,
커밋마다 결정을 받아 cherry-pick·adapt·exclude·spec·건너뜀 중 하나로 처리한다. 진행 상태는 `{{UPSTREAM_LEDGER}}`에서 본다.

```bash
bash .specify/scripts/bash/upstream-sync.sh update          # fetch, mirror fast-forward, ledger 갱신
bash .specify/scripts/bash/upstream-sync.sh status          # 읽기 전용 요약
bash .specify/scripts/bash/upstream-sync.sh next            # 가장 오래된 미반영 커밋
bash .specify/scripts/bash/upstream-sync.sh signals <hash>  # 현재 HEAD 기준 판단 재료
```

### 수정한 원본 소유 파일

원본 동기화에서 충돌이 나면 이 목록을 기준으로 해결한다.

| 파일 | 수정 내용 | 이유 |
|---|---|---|
| <!-- PROJECT: 워크플로 도입이나 포크 작업 때문에 고친 원본 파일을 한 줄씩 적는다. 없으면 표를 지우고 "없다"라고 적는다. --> | | |
<!-- END IF FORK -->

## 표준을 다시 적용한다

복사한 파일의 `spec-workflow vX.Y.Z` 표기로 쓰고 있는 표준 판을 확인한다. 표준이 바뀌면 spec-workflow의 변경 기록을 보고,
같은 렌더링 도구로 바뀐 템플릿과 스크립트를 다시 복사한 뒤 wiring 검사와 테스트를 실행한다.

<!-- spec-workflow v1.0.0 -->
