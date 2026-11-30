<!-- spec-workflow v1.0.0: handoff -->
## spec-kit + Superpowers 워크플로

기능 작업 전에 [운영 문서]({{WORKFLOW_DOC}})와 [constitution](.specify/memory/constitution.md)을 읽는다.
<!-- IF FORK -->
원본 동기화 전에는 [원본 정책](.specify/upstream-policy.md)도 읽는다. `{{UPSTREAM_MIRROR}}` 브랜치는 원본을 따라가는 mirror이며 자체 커밋을 넣지 않는다.
<!-- END IF FORK -->
`{{WORKFLOW_MAIN_BRANCH}}` 브랜치는 공표 기준이다. 편집 전에 작업 브랜치를 만들고, 반영은 선형(`--ff-only` 또는 rebase merge)으로만 한다.
spec-kit이 `specs/`의 명세·계획·과제를 맡고, 스킬은 {{WORKFLOW_SKILL_DIRS}}에 있다.
Superpowers는 구현 규율을 제공한다. 이 규율은 자동으로 적용되지 않는다. 해당 단계에서 스킬을 명시적으로 로드하며,
설치되어 있다는 사실만으로 스킬을 적용했다고 판단하지 않는다.
구성은 `node .specify/scripts/check-workflow-wiring.mjs`로 검사한다.

### brainstorming → speckit-specify 핸드오프

기능 작업은 복잡도로 나눈다. 요청이 명확하면 바로 `speckit-specify`로 시작한다.
설계 선택이 남아 있으면 Superpowers `brainstorming`으로 의도·요구사항·설계를 정리한 뒤 `speckit-specify`로 넘긴다.

- brainstorming에서 speckit으로 넘어갈 때는 반드시 사용자의 선택을 거친다.
  설계가 정리되면 ① `speckit-specify`로 진행 ② 더 다듬기 ③ 보류 중에서 고르게 한다.
- 이 규칙은 brainstorming의 기본 동작보다 우선한다. 설계 문서가 승인돼도 `writing-plans`를 부르지 않는다.
  `executing-plans`와 `subagent-driven-development`도 쓰지 않는다. 계획·과제·구현은 `speckit-plan`·`speckit-tasks`·`speckit-implement`가 맡는다.
- brainstorming이 "바로 하면 되는 작업"이라고 판정해도 기능이나 동작이 바뀌면 `speckit-specify`로 간다.
  작은 수정이면 `fix/`·`chore/` 브랜치부터 만든다.
- brainstorming 설계 문서는 `docs/superpowers/` 아래에 두고 커밋하지 않는다. `speckit-specify`를 부를 때 그 파일 경로를 입력으로 넘긴다.
