<!-- spec-workflow v1.5.0: handoff -->
## spec-kit + Superpowers 워크플로

요청을 받으면 [운영 문서]({{WORKFLOW_DOC}})의 분류 절차를 읽고 적용한다. 변경 작업에는 [constitution](.specify/memory/constitution.md)도 확인한다.
<!-- IF FORK -->
원본 동기화 전에는 [원본 정책](.specify/upstream-policy.md)도 읽는다. `{{UPSTREAM_MIRROR}}` 브랜치는 원본을 따라가는 mirror이며 자체 커밋을 넣지 않는다.
<!-- END IF FORK -->
`{{WORKFLOW_MAIN_BRANCH}}` 브랜치는 공표 기준이다. 편집 전에 작업 브랜치를 준비하거나 기존 작업 브랜치를 확인한다. 반영은 선형(`--ff-only` 또는 rebase merge)으로만 한다.
spec-kit 스킬은 {{WORKFLOW_SKILL_DIRS}}에 있다. Superpowers 규율은 자동으로 적용되지 않는다. 단계마다 해당 스킬을 실제로 로드한다.
구성은 `node .specify/scripts/check-workflow-wiring.mjs`로 검사한다.
사용자의 요청으로 사용자에게 설명을 제공하거나 작성을 요청하는 문서를 만들 때는 `spec-docs/` 아래에 만든다.

### 요청을 먼저 분류한다

<!-- spec-workflow v1.5.0: routing -->
의도 → 관련 지침·기존 산출물·작업 상태 → 영향 범위 순으로 확인한다. 아래를 위에서부터 적용한다.

1. **조회·설명·검토**: 읽고 답한다. 수정하거나 브랜치·worktree·spec을 새로 만들지 않는다.
2. **원본 동기화**: 포크 모듈의 원본 정책과 `speckit-sync`를 따른다. 커밋별 결정 절차를 유지하고 `spec` 결정은 전체 결합 흐름으로 넘긴다.
3. **원칙 변경**: constitution과 영향받는 명세·계획·규칙을 갱신한다. 기능 변경은 전체 결합 흐름으로 연결한다.
4. **기존 작업 재개**: 기존 spec·plan·tasks가 요청과 수용 기준을 포함하면 같은 기능의 미완료 단계부터 이어간다. 새 요구는 먼저 관련 산출물에 반영한다.
5. **단순 수정**: 동작·수용 기준·API·데이터·권한·호환성이 그대로이고 영향 범위와 검증 방법이 분명하며 새 설계 선택이 없을 때만 적용한다. 작업 브랜치에서 수정 → diff 검토 → 관련 검사로 끝낸다.
6. **국소 버그 수정**: 기대 동작이 확인되고 기존 설계 안의 제한된 원인만 고친다. 원인 조사 → 격리 확인 → 실패하는 회귀 테스트 → 수정 → 리뷰·완료 전 검증을 적용한다.
7. **전체 결합 흐름**: 새 기능·설계·계약 변경이 있거나 단축 조건을 충족하지 못하면 아래 결합 흐름을 적용한다.

편집 전에 `분류: … / 근거: … / 절차: …`를 알린다. 파일 수·줄 수로 판단하지 않는다. 판단 근거가 부족하면 먼저 읽기 전용으로 조사한다.
사용자가 명시한 단계·방식을 우선하고 선행 조건만 확인한다. 분류나 이미 승인한 범위의 절차 전환에 별도 승인을 요구하지 않는다.
단축 작업 중 새 요구·설계 또는 API·데이터·권한·호환성 변화가 드러나면 구현을 멈추고 `재분류: … / 근거: … / 재개 단계: …`를 알린다.
spec·plan·tasks를 만들거나 갱신한 뒤 재개한다. 사용자 판단이 필요한 요구 변경만 확인한다. 유효한 기존 작업은 보존한다.
단순 수정에는 새 명세나 worktree를 강제하지 않는다. 국소 버그 수정은 아래 격리·TDD·리뷰·검증 규율을 적용한다.
분류와 검증 결과는 기존 기능의 verification.md 또는 응답·PR·이슈에 남긴다. 구성 검사만으로 실제 분류·실행을 검증했다고 보고하지 않는다.

### 설계에서 명세로 넘긴다

기능 개발은 `brainstorming` → `speckit-constitution` → `speckit-specify` → 선택적 clarify → plan → tasks → 선택적 analyze → implement 순서다.
원칙은 처음 수립하고 이후 기능에서는 기존 constitution을 확인한다. 요구·설계가 이미 충분하면 brainstorming에서 짧게 확인한다.
사용자가 명시적으로 생략한 단계는 이유를 기록한다. 이미 승인한 범위를 다시 승인받지 않는다.

brainstorming의 기본 `writing-plans` 전환 대신 spec-kit으로 넘긴다. 기술 계획은 `plan.md`, 실행 태스크와 완료 상태는 `tasks.md` 하나로 관리한다.
임시 설계는 `docs/superpowers/`에 둘 수 있지만 확정한 내용은 `specs/<feature>/`로 옮긴다. 로컬 문서만을 구현 근거로 남기지 않는다.

### 구현은 Superpowers로 실행한다

`speckit-implement`는 [.specify/implementation-discipline.md](.specify/implementation-discipline.md)를 읽고 다음을 실행한다.

1. `using-git-worktrees`: 코드 수정 전에 격리 환경을 준비하거나 기존 worktree를 확인한다.
2. `subagent-driven-development` 또는 `executing-plans`: 지원 기능과 위임 권한에 맞게 선택해 spec-kit의 `tasks.md`를 실행한다.
3. `test-driven-development`: 실패 테스트 확인 → 최소 구현 → 통과 → 리팩터링을 반복한다.
4. `requesting-code-review`와 `receiving-code-review`: 명세 준수·코드 품질을 검토하고 중요 문제를 해결한다.
5. `verification-before-completion`과 `speckit-converge`: 최신 검사와 성공 기준을 확인한다. 남은 일은 tasks·implement로 돌린다.
6. `finishing-a-development-branch`: 검증 후 병합·PR·유지 등 마무리를 진행한다. 프로젝트의 선형 반영 규칙을 우선한다.

태스크가 막혔거나 예상 밖의 실패가 생기면 `systematic-debugging`을 적용한다.
스킬·서브에이전트가 없으면 구현 규율의 동등한 순차 절차를 쓰고 미실행·대체 실행을 기록한다.
