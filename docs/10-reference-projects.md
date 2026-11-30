# 10. 참조 프로젝트

이 표준은 세 프로젝트에서 쓰던 방식을 정리한 것이다. 세 프로젝트는 아직 이 표준으로 옮기지 않았다. 아래 표는 2026-11-30에
각 저장소의 기본 브랜치를 읽어서 확인한 차이다. 옮기는 작업은 프로젝트마다 별도 기능으로 진행한다.

## 한눈에 보기

| 항목 | 표준 v1.0.0 | okrbest | okrbest-os | eigent |
|---|---|---|---|---|
| 유형 | 독자·포크 | 포크(기본 브랜치 `master`) | 포크 | 포크 |
| 통합 | 설정으로 정한다 | cursor-agent(기본), claude, codex | codex | claude(기본), codex |
| 프로젝트 값 | `.specify/workflow.env` 한 곳 | 스크립트·문서에 직접 씀 | 스크립트·문서에 직접 씀 | 스크립트·문서에 직접 씀 |
| 합성 표지 | `spec-workflow vX.Y.Z: project` | preset 고유 | `fork-workflow` | `fork-workflow: v2` |
| 다중 통합 합성 | `upgrade-integrations.sh`(N개 통합) | 재설치 스크립트 | 해당 없음(통합 1개) | `upgrade-integrations.sh`(2개 통합 고정) |
| 구성 검사 | 설정 기반 `.mjs`, 14개 항목과 포크 항목 | bash 스크립트 | `.mjs` | `.mjs` |
| CI | `workflow-check.yml` | 없음 | `fork-workflow.yml` | `fork-workflow.yml` |
| 핸드오프 블록 | 문맥 파일마다 표지와 함께 | `CLAUDE.md`, `AGENTS.md`에 있음(표지 없음) | 없음 | 없음 |
| 필수 문장 "자동으로 적용되지 않는다" | 문맥 파일마다 | "자동 적용되지 않는다"로 씀 | 없음 | 없음 |
| 원본 동기화 방식 | 커밋별 평가 | 커밋별 평가 | merge commit 일괄 반영(`prepare`) | 커밋별 평가 |
| 충돌 예측 | 현재 HEAD 기준 | `merge-tree` 사용 | 없음 | 현재 HEAD 기준 |
| 처리 종류 | 5종(cherry-pick, adapt, exclude, spec, 건너뜀) + 기준선 | 5종 + `private-module` | 해당 없음 | 5종 |
| 기준선 명령 | 있음 | 없음 | 없음 | 없음 |
| ledger | `UPSTREAM_LEDGER` | `spec-docs/upstream/upstream-master-unmerged-commits.md` | 없음 | `spec-docs/upstream/upstream-main-unmerged-commits.md` |

## 프로젝트별 메모

### okrbest

- 표준이 다중 통합과 구현 규율 합성을 도입하게 된 출발점이다. 45개 과제 기능에서 실패 테스트 우선이 9쌍 중 4쌍에만 적용된 측정과,
  팀 가이드의 "자동으로 지켜지는 규율" 문장이 여기서 나왔다.
- `private-module` 처리는 원본 구현이 비공개 저장소에 있어서 포크가 받을 수 없는 커밋을 따로 기록한다. 표준은 이것을
  spec(포크에서 쓸 수 없는 외부 의존) 또는 exclude로 다룬다. 옮길 때 기존 부록을 어느 쪽으로 볼지 정해야 한다.
- 문맥 파일이 셋이다(`CLAUDE.md`, `AGENTS.md`, `.cursor/rules/specify-rules.mdc`). 표준으로 옮기면 `WORKFLOW_CONTEXT_FILES`에 그대로 적고,
  `.mdc` 파일은 frontmatter 뒤에 핸드오프 블록을 넣는다.

### okrbest-os

- 다른 두 프로젝트의 앞선 형태다. 원본을 `prepare`로 merge commit 하나에 받는다. 커밋별 평가와 선형 반영으로 바꾸는 작업이
  `specs/004-linear-upstream-sync/`에서 진행 중이다(아직 커밋되지 않았다).
- 핸드오프 블록이 없으므로 brainstorming이 끝나면 `writing-plans`로 넘어갈 수 있다.

### eigent

- 표준의 스크립트 대부분은 eigent의 것을 일반화했다. HEAD 기준 충돌 예측, fetch 실패 시 중단, mirror fast-forward 강제,
  worktree 체크아웃 거부, 통합 업그레이드 중 기본 통합 복원이 여기서 나왔다.
- `AGENTS.md`에 핸드오프 블록과 필수 문장이 없다. 표준의 구성 검사를 돌리면 `missing the handoff rule`로 실패한다.
- origin에 예전 mirror 사본이 남아 있으며, 관리 목적으로 유지하기로 했다(갱신·push하지 않는다).

## 옮길 때의 순서

세 프로젝트 모두 같은 순서를 권한다. 각 단계는 작업 브랜치에서 하고 선형으로 반영한다.

1. 현재 값으로 `.specify/workflow.env`를 만든다. 기존 ledger 경로와 mirror 이름을 그대로 쓰면 기존 기록이 유지된다.
2. 문맥 파일에 핸드오프 블록과 필수 문장을 넣는다. 기존 지침은 지우지 않는다.
3. 구성 검사·업그레이드 스크립트·테스트를 표준의 것으로 바꾸고, 기존 검사에만 있던 프로젝트 고유 항목은 `WORKFLOW_EXTRA_CHECKS`로 옮긴다.
4. preset의 합성 표지를 표준 형식으로 바꾸고 [08의 preset 절차](08-upgrade.md#preset을-고친다)로 다시 합성한다.
5. 포크라면 동기화 도구와 스킬을 표준의 것으로 바꾼다. ledger의 부록 제목(제외된 커밋, spec 전환 커밋)이 같으면 기존 기록을 그대로 읽는다.
   okrbest-os는 merge 기반 반영을 멈추고 커밋별 평가로 바꾸는 기능을 먼저 끝낸다.
