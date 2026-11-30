# 01. 개념과 결합 모델

이 표준은 spec-kit과 Superpowers를 처음 설치하는 환경에서도 같은 절차를 적용하도록 문서·템플릿·검사를 제공한다.
다른 제품 저장소의 파일, 기술 스택, 실패 기준선, 개발 이력을 요구하지 않는다.

## 두 도구는 맡는 일이 다르다

| 도구 | 역할 | 정본 |
|---|---|---|
| spec-kit | 원칙·요구사항·기술 계획·작업 목록을 작성하고 구현 상태를 관리한다 | constitution, `specs/<feature>/spec.md`, `plan.md`, `tasks.md` |
| Superpowers | 설계를 탐색하고 작업을 격리한다. 태스크를 구현하며 TDD·리뷰·검증·브랜치 마무리를 진행한다 | spec-kit 산출물을 입력으로 사용하고 증거는 `verification.md`에 남긴다 |

## 결합 순서

아래는 새 기능·설계 변경의 순서다. 모든 요청에 먼저 [분류 절차](06-daily-workflow.md#요청을-먼저-분류한다)를 적용한다.
조회는 읽기 전용으로 끝내고, 기존 작업은 미완료 단계부터 이어간다. 단순 수정과 국소 버그 수정은 조건을 확인한 뒤 단축 절차로 진행한다.
작업 중 요구·설계·계약의 영향이 커지면 전체 결합 흐름으로 전환한다.

```text
brainstorming
  → constitution 작성 또는 기존 원칙 확인
  → specify → (clarify) → plan → tasks → (analyze)
  → implement
      → using-git-worktrees: 격리 환경 준비·확인
      → subagent-driven-development 또는 executing-plans
          + test-driven-development
      → requesting-code-review → receiving-code-review
      → verification-before-completion
  → converge: 명세와 구현 비교, 남은 작업은 tasks로 환류
  → finishing-a-development-branch
```

`constitution`은 처음 도입하거나 원칙을 바꿀 때 작성한다. 이후 기능에서는 기존 원칙이 맞는지 확인한다.
`clarify`와 `analyze`는 선택·보완 단계다. 실행한 검사에서 중요한 충돌을 찾으면 먼저 해결한다.
worktree는 구현 코드 수정 전에 준비한다. 문서 작성부터 격리가 필요하면 더 일찍 만들고 implement에서 재사용한다.

## 계획은 하나로 유지한다

Superpowers의 기본 brainstorming은 writing-plans로 이어진다. 이 결합에서는 그 자리를 spec-kit의 constitution·specify·plan·tasks가 맡는다.
별도의 writing-plans 계획을 만들지 않는다. 구현은 `speckit-implement` 안에서 Superpowers 실행 스킬에 맡긴다.

- `plan.md`는 기술 계획, `tasks.md`는 실행 순서·의존성·완료 상태의 정본이다.
- 서브에이전트를 지원하고 위임이 허용되면 `subagent-driven-development`를 쓴다. 태스크마다 명세 준수와 코드 품질을 검토한다.
- 서브에이전트가 없거나 순차 실행을 선택하면 `executing-plans`로 같은 태스크를 실행한다. 지원하지 않는 도구 호출을 흉내 내지 않는다.
- 실행 스킬의 계획 형식과 spec-kit 태스크 형식이 다르면 원본 태스크 ID를 유지한 실행용 메모를 만든다. 별도의 계획이나 완료 상태를 관리하지 않는다.
- 리뷰·검증을 마치고 converge에서 남은 요구사항이 없음을 확인한 뒤 `finishing-a-development-branch`를 실행한다.

이 연결은 각 도구의 기본 동작이 아니다. 문맥 파일과 preset이 구현 규율을 읽게 하고, 에이전트가 실제 스킬을 로드해야 한다.
규율은 자동으로 적용되지 않는다.

## 무엇을 설치하나

| 구성 | 저장 위치 | 역할 |
|---|---|---|
| specify CLI | 개발자 환경 | spec-kit 생성·통합·합성 명령을 실행한다 |
| Superpowers 플러그인 | 에이전트별 환경 | 설계·구현·리뷰·마무리 스킬을 제공한다 |
| spec-kit 통합 | `.claude/skills`, `.agents/skills`, `.cursor/skills` | 같은 워크플로를 Claude·Codex·Cursor에 연결한다 |
| 프로젝트 규칙 | constitution, 문맥 파일, preset, 구현 규율 | 프로젝트의 원칙과 결합 절차를 전달한다 |
| 검사·테스트·CI | `.specify/scripts`, CI 설정 | 합성 누락·파일 변경·규칙 누락을 검사한다 |
| 선택: 원본 동기화 | 원본 정책, `speckit-sync`, ledger | 포크 원본의 변경을 평가·반영·추적한다 |

## 프로젝트 값은 정해진 자리에 넣는다

| 방식 | 입력 | 검사 |
|---|---|---|
| `.specify/workflow.env` | 브랜치, 도구 목록, 문맥 파일, 운영 문서, 원본 원격과 경로 | 스크립트가 읽고 생성한 문서와 대조한다 |
| `{{KEY}}` | 설정값을 문서에 넣을 자리 | 렌더링 후 남으면 실패한다 |
| `<!-- PROJECT: ... -->` | 아키텍처·품질 게이트·라이선스 등 대상 저장소에서 정할 내용 | 미작성 표지가 남으면 실패한다 |
| `<!-- IF FORK -->` | 포크 전용 내용 | 포크 여부에 따라 남기거나 지운다 |
| `WORKFLOW_EXTRA_CHECKS` | 대상 저장소에 필요한 추가 보호 검사 | 지정한 파일에 필요한 문자열이 있는지 확인한다 |

프로젝트의 기존 지침은 보존한다. 표준은 기술 스택이나 기존 테스트 실패를 대신 정하지 않는다.
처음 시작하는 프로젝트는 원칙과 검증 명령을 정하고, 기존 프로젝트는 저장소에서 확인한 값을 넣는다.

## 대상 저장소는 자립한다

이 표준 저장소를 clone하거나 압축을 풀고 그 경로를 `SPEC_WORKFLOW`로 지정한다.
도입할 때 필요한 규칙·스킬·스크립트·테스트를 대상 저장소 안으로 복사한다.
도입 후에는 이 표준 저장소나 다른 프로젝트의 파일 없이 대상 저장소만 받아 같은 워크플로를 쓸 수 있어야 한다.
개발자별 CLI·플러그인 설치는 별도로 필요하다. [00 환경 준비](00-prerequisites.md)부터 시작한다.
