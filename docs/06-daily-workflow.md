# 06. 일상 개발 흐름

도입한 뒤 기능 개발, 버그 수정, 작은 수정을 할 때의 흐름이다. 대상 저장소의 운영 문서(`WORKFLOW_DOC`)가 같은 내용을 프로젝트 값으로 담고 있다.

## 스킬을 부르는 방법

| 에이전트 | 호출 | 스킬 위치 |
|---|---|---|
| Claude Code | `/speckit-specify` | `.claude/skills/` |
| Codex | `$speckit-specify` | `.agents/skills/` |
| Cursor | `/speckit-specify` | `.cursor/skills/` |

Superpowers 스킬은 플러그인이 제공한다. 에이전트에 따라 `superpowers:brainstorming`처럼 접두사가 붙어 보인다.

## 어떤 작업이 어떤 길로 가나

| 작업 | 브랜치 | 길 |
|---|---|---|
| 설계 선택이 남은 기능 | `NNN-기능` | brainstorming → 사용자 선택 → `speckit-specify` → 전체 파이프라인 |
| 요구가 명확한 기능 | `NNN-기능` | `speckit-specify` → 전체 파이프라인 |
| 동작이 바뀌는 버그 수정 | `NNN-기능` 또는 `fix/이름` | 원인 조사(systematic-debugging) → 회귀 테스트 먼저 → 수정. 범위가 크면 `speckit-specify` |
| 문서·설정·오탈자 | `chore/이름`, `fix/이름` | 파이프라인 없이 수정하고 관련 검사만 실행 |
| 원본 반영(포크) | `sync/upstream-YYYYMMDD` | [05](05-upstream-sync.md) |
| 원칙 변경 | 별도 브랜치 | `speckit-constitution`. 기능 구현과 섞지 않는다 |

## brainstorming → speckit-specify 핸드오프

이 표준에서 가장 자주 어긋나는 지점이다. Superpowers의 `brainstorming`은 설계가 승인되면 자기 `writing-plans`로 넘어가도록 만들어져 있다.
결합 워크플로에서는 계획·과제·구현을 spec-kit이 맡으므로, 문맥 파일의 핸드오프 블록이 이 동작을 바꾼다.

1. 설계가 정리되면 에이전트는 ① `speckit-specify`로 진행 ② 더 다듬기 ③ 보류 중에서 사용자가 고르게 한다.
2. 사용자가 ①을 고르면 brainstorming 설계 문서(`docs/superpowers/` 아래, 커밋하지 않음)의 경로를 `speckit-specify`의 입력으로 넘긴다.
3. `writing-plans`, `executing-plans`, `subagent-driven-development`는 부르지 않는다.

사용자가 이미 범위를 승인했다면 같은 범위를 다시 승인받지 않는다. 요청이 명확하면 brainstorming 없이 바로 `speckit-specify`로 시작한다.

## 기능 파이프라인

```text
브랜치 생성 → specify → (clarify) → plan → tasks → analyze → implement → converge → verification.md → 선형 반영
```

| 단계 | 하는 일 | 프로젝트가 더한 것 |
|---|---|---|
| 브랜치 | `git switch -c NNN-기능`. spec-kit은 브랜치를 만들지 않는다 | 핸드오프 블록과 preset이 브랜치를 먼저 만들게 한다 |
| specify | `specs/NNN-기능/spec.md`, FR·SC 작성 | 산출물은 한국어, 경로는 저장소 기준 상대 경로 |
| clarify | 불확실한 곳만 최대 5개 질문 | 필요할 때만 쓴다 |
| plan | 기술 문맥, constitution 검사, research·data-model·contracts·quickstart | preset이 "프로젝트 검토" 항목(시작 브랜치, 관련 지침, 기준선·품질 게이트 명령, 재현 방법)을 덧붙인다 |
| tasks | 과제 목록 | 끝에 품질 게이트·종단 검증·SC 검증 과제가 붙는다(삭제하지 않는다) |
| analyze | 명세·계획·과제의 일관성, constitution 충돌 | CRITICAL이 나오면 구현 전에 고친다 |
| implement | 과제 실행 | 구현 규율 문서를 읽고 TDD·완료 전 검증 스킬을 명시적으로 로드한다 |
| converge | 명세 대비 남은 일을 과제로 덧붙인다 | 미완료 과제나 미검증 SC는 Converged가 될 수 없다 |
| verification.md | 명령, 대상 커밋, 종료 코드, 결과, 한계 | 실행하지 않은 검사는 미검증으로 남긴다 |

### analyze가 constitution 충돌을 보고하면

analyze는 읽기 전용이고, constitution 충돌은 항상 CRITICAL이다. 명세·계획·과제를 원칙에 맞게 고치는 것이 기본이다.
원칙 자체를 바꿔야 한다면 기능 작업을 멈추고, 별도 브랜치에서 `speckit-constitution`으로 개정해서 먼저 반영한다.
그다음 기능 브랜치를 기본 브랜치 위로 rebase하고 analyze를 다시 실행한다.

## 구현 규율이 실제로 적용되었는지 확인한다

설치되어 있다는 것만으로는 규율이 적용되지 않는다. 다음 증거가 있어야 적용된 것이다.

- `verification.md`에 동작 테스트마다 구현 전 실패 출력과 구현 후 통과 출력이 짝지어 있다.
- 품질 게이트 출력이 최신 커밋 기준이고, 기준선 대비 새 실패가 0개라고 적혀 있다.
- quickstart를 실제로 실행한 결과와 SC-###별 측정값이 있다.
- 예상 밖의 실패에는 재현, 가설, 확인, 수정 순서의 기록이 있다.

## 선형으로 반영한다

```bash
git switch main
git merge --ff-only NNN-기능
```

fast-forward가 안 되면 기능 브랜치를 기본 브랜치 위로 rebase한 뒤 다시 시도한다. PR을 쓰면 rebase merge만 쓴다.
squash와 merge commit은 쓰지 않는다. push, PR 생성, 병합 시점은 사용자가 정한다.
