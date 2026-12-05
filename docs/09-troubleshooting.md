# 09. 문제 해결

증상, 원인, 해결 순서로 정리했다. 구성 검사의 메시지는 [07](07-verification.md#구성-검사가-확인하는-것)의 표에서도 찾을 수 있다.

## 도입과 구성

| 증상 | 원인 | 해결 |
|---|---|---|
| 한 에이전트의 스킬에만 프로젝트 규칙이 없다. `missing the project composition marker` | 기본 통합이 아닌 통합을 일반 upgrade했거나 `specify preset update`만 실행했다 | `bash .specify/scripts/bash/upgrade-integrations.sh`(preset을 고쳤다면 `--recompose`) |
| `managed file differs from manifest` | 포매터·커밋 훅이 관리 파일을 고쳤거나, 손으로 고쳤다 | `git diff`로 원인 도구를 찾아 그 도구의 ignore에 `.specify/`를 넣고 `WORKFLOW_EXTRA_CHECKS`에 적는다. 파일은 `git checkout`으로 되돌린다 |
| 커밋한 뒤 스킬이 다른 체크아웃에 없다. `ignored or git check failed` | `.claude/`·`.agents/`가 통째로 무시된다 | [03의 8단계](03-adopt-standalone.md#8-무시-규칙과-커밋-훅을-맞춘다)의 재포함 규칙을 넣는다 |
| `unfilled PROJECT marker` | 렌더링한 문서의 표지를 채우지 않았다 | 표지 자리에 문장을 쓰고 표지를 지운다 |
| `unrendered {{placeholder}}` | 렌더링하지 않고 복사했거나, 템플릿을 고치면서 자리표시를 더했다 | `tools/render.mjs`로 렌더링한다. 모르는 자리표시가 있으면 도구가 아무것도 쓰지 않고 실패한다 |
| `agent-context: context files [...] do not match` | agent-context 설정과 `WORKFLOW_CONTEXT_FILES`가 다르다 | [03의 7단계](03-adopt-standalone.md#7-에이전트-문맥-파일을-연결한다)대로 설정을 맞춘다 |
| `personal path found` | 산출물이나 설정에 `/home/<이름>/` 같은 절대 경로가 들어갔다 | 저장소 기준 상대 경로로 바꾼다. 플러그인 캐시 경로는 저장하지 않는다 |
| `workflow.env line N: quote the value of KEY` | 공백이 든 값을 따옴표 없이 썼다 | 값을 따옴표로 감싼다. `\`나 `$`가 든 정규식은 작은따옴표를 쓴다 |
| 렌더링 도구가 `unknown placeholder {{UPSTREAM_...}}`로 멈춘다 | 독자 프로젝트(`WORKFLOW_FORK="false"`)에 포크 템플릿을 렌더링했다 | 포크라면 `WORKFLOW_FORK="true"`와 포크 값을 채운다. 아니라면 포크 템플릿을 쓰지 않는다 |
| `specify init`이 기존 파일을 덮어썼다 | 저장소에서 바로 `--force`로 실행했다 | `git checkout`으로 되돌리고 임시 디렉터리에서 스캐폴딩을 만든다 |

## 에이전트 환경

`node .specify/scripts/check-agent-setup.mjs`의 출력과 함께 본다. 설치 방법은 [12](12-agent-setup.md)에 있다.

| 증상 | 원인 | 해결 |
|---|---|---|
| 새 세션에 Superpowers 스킬이 없다. `superpowers missing` | 그 앱에 플러그인을 설치하지 않았다. 다른 앱에 설치한 것은 공유되지 않는다 | 앱마다 [12의 2절](12-agent-setup.md#2-도구별로-설치한다)대로 설치하고 세션을 새로 연다 |
| Codex 설정에는 Superpowers가 켜져 있는데 스킬이 없다. `not in codex plugin list` | 예전 마켓플레이스로 설치한 항목을 지금 판이 읽지 않는다 | `codex plugin list`에서 `superpowers@<마켓플레이스>`를 확인하고 `/plugins`나 `codex plugin add`로 다시 설치한다 |
| Claude Code에서 `installed, but not enabled for this repository` | 플러그인을 다른 저장소의 프로젝트 범위로만 설치했다 | 사용자 범위로 설치하거나 이 저장소에서 다시 설치한다 |
| Cursor가 계속 `check`로 나온다 | Cursor에는 플러그인 목록 명령이 없다 | 정상이다. 새 Agent 대화에서 [12의 3절](12-agent-setup.md#3-새-세션에서-확인한다) 문장으로 확인한다 |
| 설치했는데 열려 있던 세션에 스킬이 없다 | 세션은 시작할 때의 플러그인만 읽는다 | 세션을 새로 연다 |
| `spec-kit missing ... missing speckit-plan` | 받은 브랜치에 그 통합의 스킬이 없다 | `git status`와 무시 규칙을 확인하고 구성 검사를 실행한다. 통합 전체가 없으면 [03](03-adopt-standalone.md)의 스캐폴딩 단계를 확인한다 |
| `check-ui-skills.mjs`가 UI 스킬을 `missing`으로 표시한다 | 그 앱이 읽는 프로젝트·개인 스킬 디렉터리 어디에도 스킬이 없다. 다른 앱에만 설치했거나 플러그인으로 설치했을 수 있다 | 설명의 `npx skills add` 명령으로 설치하고 세션을 새로 연다. 플러그인으로 설치했다면 새 세션의 스킬 목록으로 확인한다. [13](13-ui-design-workflow.md#설치하고-읽히는지-확인한다) |
| `ui-ux-pro-max differs` 또는 `same-name differs` | 개인 홈에 같은 이름의 사본이 있고 프로젝트 사본과 판이 다르다. 앱이 개인 사본을 먼저 읽으면 팀과 다른 지침·데이터를 쓴다 | `ui-ux-pro-max`는 개인 사본을 지운다. 다른 스킬은 맞추거나 지운다. 스킬의 스크립트는 프로젝트 사본의 경로로 실행한다. [13](13-ui-design-workflow.md#개인-사본을-정리한다) |
| `ui-ux-pro-max unpinned` | 프로젝트에 `ui-ux-pro-max`가 있지만 `skills-lock.json`에 릴리스 태그가 없다. `uipro`로 설치했거나 태그 없이 설치했다 | 담당자가 지우고 `#vX.Y.Z`를 붙여 Skills CLI로 다시 설치한다. [13](13-ui-design-workflow.md#판을-올린다) |
| 프로젝트의 UI 스킬을 갱신했는데 검색 결과가 팀원과 다르다 | 개인 사본이 예전 판으로 남아 먼저 읽혔다. 스킬 목록에는 차이가 드러나지 않는다 | `node .specify/scripts/check-ui-skills.mjs`를 실행해 `differs` 항목을 확인한다 |
| `specify cli check ... see the upgrade guide` | CLI 판이 저장소의 스캐폴딩 판과 다르다 | 일상 개발에는 영향이 없다. 업그레이드를 하려면 [08](08-upgrade.md)을 따른다 |

## 일상 개발

| 증상 | 원인 | 해결 |
|---|---|---|
| 단순 질문에도 명세를 만들거나, 새 기능을 작은 수정으로 처리한다 | 분류 규칙이 없거나 줄 수로만 판단했다 | 운영 문서의 요청 분류를 적용한다. 분류·근거·절차를 확인하고 동작·계약·영향 범위로 다시 판단한다 |
| `missing the request routing rule`, `missing 재분류:`, `missing Request routing` | 문맥 파일·운영 문서·preset 중 일부만 갱신했다 | 세 파일군을 함께 갱신하고 모든 통합을 재합성한다. 생성된 SKILL.md에 직접 문구를 넣지 않는다 |
| brainstorming이 끝나자 `writing-plans`가 실행되었다 | 문맥 파일에 핸드오프 블록이 없거나, 에이전트가 그 파일을 읽지 않았다 | 문맥 파일의 핸드오프 표지를 확인한다. 생성한 계획에서 유효한 요구를 보존하고 constitution 확인 후 `speckit-specify`로 넘어간다 |
| implement가 Superpowers 실행 스킬을 쓰지 않는다 | 이전 판의 금지 지침이나 preset이 남았다 | 실행 금지를 지우고 구현 규율·preset·문맥 파일을 갱신한 뒤 모든 통합을 재합성한다 |
| Superpowers 보조 도구가 Task 제목을 찾지 못한다 | spec-kit의 T001 체크리스트를 다른 계획 형식용 파서에 넘겼다 | 원본 ID와 연결한 임시 실행 자료를 만들거나 태스크를 직접 읽어 실행한다. 정본은 tasks.md로 유지한다 |
| implement가 테스트를 먼저 쓰지 않았다 | 스킬을 명시적으로 로드하지 않았다. 원본 명령의 "필요하면" 문구를 면제로 읽었다 | `verification.md`에서 실패·통과 쌍을 확인한다. 없으면 그 과제를 미완료로 되돌린다 |
| spec-kit 명령이 엉뚱한 기능 디렉터리를 쓴다 | `.specify/feature.json`이 예전 기능을 가리킨다 | 브랜치 이름과 기능 디렉터리를 맞추고 `feature.json`을 갱신한다. 이 파일은 커밋하지 않는다 |
| `git merge --ff-only`가 실패한다 | 기본 브랜치가 앞서 있다 | 작업 브랜치를 기본 브랜치 위로 rebase한 뒤 다시 반영한다. merge commit을 만들지 않는다 |
| 검사가 실패하는데 원래 실패하던 것 같다 | 기준선을 저장하지 않았다 | 변경 전 커밋에서 같은 검사를 실행해서 비교한다. 이후에는 작업 시작 때 기준선을 저장한다 |
| `;`로 이은 검사 명령이 성공으로 끝났는데 lint가 실패해 있었다 | `;`는 앞 명령의 실패를 무시한다 | 검사 명령은 `&&`로 잇거나 하나씩 실행하고 종료 코드를 본다 |

## 원본 동기화

| 증상 | 원인 | 해결 |
|---|---|---|
| 도입 직후 미반영 목록에 이미 받은 커밋이 있다 | 원본 기록 없이 받아 왔다 | [04의 2절](04-adopt-fork.md#2-시작-상태를-판정한다)로 기준선과 제외 기록을 남긴다 |
| 원본 이력 전체가 미반영으로 보인다 | 스냅샷으로 시작해서 공통 조상이 없다 | 스냅샷의 원본 커밋을 찾아 기준선으로 기록한다 |
| 반영했는데 목록에서 빠지지 않는다 | 커밋 본문에 원본 기록이 없다. `Upstream:`이 줄 시작이 아니다. URL 앞부분이 `UPSTREAM_COMMIT_URL`과 다르다 | `git log -1 --format=%B`로 확인하고 `git commit --amend`로 고친다. 이미 기본 브랜치에 들어갔다면 `exclude <SHA> "이미 반영됨: <포크 커밋>"`로 기록한다 |
| sync 브랜치를 반영한 뒤 처리 기록이 사라졌다 | squash로 반영했다 | squash 커밋 본문의 원본 기록이 남아 있는지 확인한다. 앞으로는 `--ff-only`나 rebase merge만 쓴다 |
| 충돌 예측은 CLEAN인데 cherry-pick이 충돌한다 | 예측 뒤에 HEAD가 바뀌었거나 Git이 2.40보다 오래되었다 | `signals`를 다시 실행한다. `UNAVAILABLE (git < 2.40)`이면 Git을 올린다 |
| 반영 직후 테스트가 실패한다 | 이번 반영의 회귀이거나 기존 실패다 | `HEAD~1`에서 같은 명령을 실행해서 구분한다. 회귀면 고치거나 되돌린다 |
| origin에 예전 mirror 사본이 남아 있다 | 예전 절차가 mirror를 push했다 | 지우지도 갱신하지도 않는다. 도구는 로컬 mirror만 쓴다. 관리 방침은 운영 문서에 적는다 |
