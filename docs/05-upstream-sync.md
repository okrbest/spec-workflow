# 05. 원본 동기화

포크 모듈을 도입한 저장소에서 원본 커밋을 받아 오는 방법이다. 에이전트는 `speckit-sync` 스킬로 같은 절차를 따른다.
스킬은 Claude Code와 Cursor에서 `/speckit-sync`, Codex에서 `$speckit-sync`로 부른다. 이 문서는 사람이 절차를 이해하고 결정할 수 있도록
스킬의 배경과 판단 기준을 설명한다. 저장소 안의 정본은 `.specify/upstream-policy.md`와 각 에이전트의 `speckit-sync/SKILL.md`다.

## 한 커밋씩 오래된 순서로 평가하는 이유

원본을 merge commit 하나로 받으면 충돌을 한꺼번에 풀어야 하고, 어떤 원본 커밋이 포크의 어떤 동작을 바꾸었는지 추적하기 어렵다.
갈라진 포크에서는 원본 커밋마다 포크 변경과의 관계가 다르다. 그래서 커밋마다 분석하고, 사용자가 결정하고, 반영 직후 검증한다.
오래된 순서를 지키는 것은 뒤 커밋이 앞 커밋에 의존하는 경우가 많기 때문이다.
도구는 `--reverse --topo-order`를 쓴다. 커밋 날짜가 어긋나도 부모를 자식보다 먼저 평가한다.

## 무엇이 "처리됨"인가

도구는 상태 파일을 두지 않고 Git 이력과 ledger에서 매번 다시 계산한다.

| 기록 | 어디에 | 누가 남기나 |
|---|---|---|
| `(cherry picked from commit <해시>` | 포크 커밋 본문(`git cherry-pick -x`가 붙인다) | cherry-pick, adapt |
| 줄 시작의 `Upstream: <URL>/<해시>` | 포크 커밋 본문 | cherry-pick(trailer), adapt, spec 구현 커밋 |
| ledger의 "제외된 커밋" 표 | `$UPSTREAM_LEDGER` | `exclude` |
| ledger의 "spec 전환 커밋" 표 | `$UPSTREAM_LEDGER` | `to-spec` |
| ledger의 "기준선" 표 | `$UPSTREAM_LEDGER` | `baseline`(그 커밋과 모든 조상) |

원본 커밋 자체의 본문은 세지 않는다. 원본이 자기 저장소에서 cherry-pick한 기록이 포크의 처리로 오인되지 않게 하려는 것이다.
`Upstream-partial:`은 처리로 세지 않으므로 일부만 받은 커밋은 목록에 남는다.

반영을 되돌릴 때는 아래처럼 원본 SHA를 남긴다. 일반 revert 메시지만으로는 기존 반영 기록이 취소되지 않는다.

```bash
git revert <포크 반영 커밋>
git commit --amend --no-edit --trailer "Upstream-Revert: <URL>/<원본 전체 해시>"
```

도구는 원본 기록을 순서대로 읽어 반영을 취소한다. 이후 다시 반영한 커밋에 `Upstream:`을 넣으면 처리 완료로 돌아간다.
ledger의 제외·spec·기준선 판단은 별도 기록이므로 자동 취소하지 않는다. 해당 기록도 있으면 함께 재검토한다.

ledger의 머리말에는 기본 브랜치 이름, 계산식(`git log HEAD..<mirror>`), mirror의 최신 원본 커밋, 남은 개수, 마지막 처리 커밋을 적는다.
갱신한 작업 브랜치의 이름과 시각은 적지 않는다. 그래서 sync 브랜치를 기본 브랜치에 반영한 뒤에도 내용이 그대로 맞고,
원본과 포크에 변화가 없으면 `update`를 다시 실행해도 파일이 바뀌지 않는다. ledger에 diff가 생겼다면 무언가 실제로 바뀐 것이다.

## 선형 반영과 원본 기록은 함께 지킨다

sync 브랜치를 기본 브랜치에 squash로 넣으면 커밋별 `Upstream:` 줄이 커밋 하나로 합쳐진다. 기록은 남더라도 어떤 변경이 어느 원본 커밋에서 왔는지
알 수 없게 된다. merge commit은 선형 이력을 깨뜨린다. 그래서 반영은 `git merge --ff-only` 또는 rebase merge PR로만 한다.
기본 브랜치가 앞서 있으면 sync 브랜치를 그 위로 rebase한 뒤 반영한다.

## 세션 흐름

```text
작업 트리 확인 → 기본 브랜치 fast-forward → sync/upstream-YYYYMMDD 생성 → update → status 보고
  ↓
[커밋마다] next → signals → git show → 분석 → 보고 → 사용자 결정 → 실행 → 직후 검증 → status
  ↓
품질 게이트 → update → ledger 커밋 → (사용자 확인) 선형 반영 → 요약 보고
```

## signals 읽는 법

`signals <해시>`는 판단 재료만 낸다. 결정은 사람이 한다.

| 구획 | 뜻 | 볼 점 |
|---|---|---|
| `COMMIT` | 전체 해시, 제목, 날짜, 부모 수 | 부모가 둘 이상이면 원본의 merge commit이다. 아래 "원본의 merge commit"을 본다 |
| `MERGE REVIEW` | 두 부모를 다시 병합한 결과와 실제 merge commit의 차이 | 병합 때만 추가한 코드·충돌 해결이 빠지지 않았는지 확인한다. 부모가 셋 이상이면 직접 검토한다 |
| `SIZE` | 파일 수와 줄 수 | 규모만으로 spec 전환을 정하지 않는다 |
| `CONFLICT PREDICTION` | 현재 HEAD에 cherry-pick했을 때의 텍스트 충돌 예측 | 앞서 반영한 커밋이 HEAD에 들어 있으므로 실제 결과와 맞는다. CLEAN이어도 의미 충돌은 따로 본다 |
| `PATHS MISSING IN HEAD` | 원본이 고친 파일 중 포크에 없는 파일 | 포크가 지운 기능이면 exclude 후보, 원본이 새로 만든 파일이면 정상이다 |
| `PROTECTED PATHS` | `UPSTREAM_PROTECTED_PATHS`에 걸린 파일 | 포크가 고친 원본 파일, CI, 생성물, 로캘, 서명·배포 설정 |
| `MIGRATIONS` | `UPSTREAM_MIGRATION_PATHS`에 걸린 파일 | DB 스키마 변경은 spec 후보다 |
| `FORK HISTORY` | 같은 경로를 바꾼 포크 커밋 | 이번 세션에서 반영한 원본 커밋도 여기 나온다. 구분해서 읽는다 |

## 판단 기준과 예

| 처리 | 예 |
|---|---|
| cherry-pick | 원본의 버그 수정이 포크가 건드리지 않은 파일에만 있다. 예측 CLEAN, 보호 경로 없음 |
| adapt | 원본이 포크가 이름을 바꾼 컴포넌트를 고쳤다. 같은 수정을 포크의 이름에 맞춰 옮긴다 |
| exclude | 포크가 지운 기능을 원본이 고쳤다. 포크가 이미 같은 수정을 따로 했다. 원본 계정의 비밀값이 있어야 동작하는 배포 설정이다 |
| spec | 포크가 크게 바꾼 영역에 원본이 새 기능을 넣었다. DB 마이그레이션이 있다. 포크에서 쓸 수 없는 외부 서비스에 의존한다 |
| 건너뜀 | 원본의 다음 커밋이 이 커밋을 되돌리는지 확인해야 한다. 판단에 필요한 정보가 지금 없다 |

exclude 사유에는 근거가 되는 포크 커밋 해시나 문서를 적는다. "필요 없음"처럼 근거 없는 사유는 나중에 다시 판단할 수 없다.
spec으로 넘긴 커밋은 `to-spec`으로 기록하는 즉시 미반영 목록에서 빠지고 spec 부록에 남는다. 도구는 그 spec이 구현되었는지 추적하지 않는다.
그래서 spec을 구현한 커밋 본문에 `Upstream: <URL>/<해시>`를 넣어 어떤 구현이 그 원본 커밋을 대신하는지 남기고, spec 부록은 세션 마감 때 남은 구현 목록으로 확인한다.

### 원본의 merge commit

원본이 PR을 merge commit으로 넣으면 그 merge로 들어온 커밋들이 목록에서 merge commit보다 먼저 나온다. 들어온 커밋을 하나씩 평가하고,
모두 처리한 뒤에도 `git show --remerge-diff <해시>`로 병합 때 추가한 코드·충돌 해결을 확인한다.
추가 변경이 없거나 포크에서 동등한 효과를 검증한 경우에만 근거를 적고 exclude한다. 나머지는 adapt 또는 spec으로 처리한다.
부모가 셋 이상이면 각 부모와 최종 트리의 차이를 직접 검토한다. merge commit은 `-m` 없이 cherry-pick되지 않는다.
변경 전체를 한 번에 받기로 정했다면 `git cherry-pick -x -m 1 <해시>`로 받고, 들어온 커밋들은 같은 사유로 exclude한다.

## 결정은 사용자가 한다

에이전트는 커밋마다 커밋 요약, 포크와의 관계, 판단 근거, 선택지별 결과, 권고를 보고한 뒤 멈춘다.
"추천해줘"는 결정이 아니다. 에이전트는 근거를 더 설명하고 다시 결정을 기다린다. 결정 전에는 코드 변경도 기록도 하지 않는다.
여러 커밋을 한꺼번에 처리하지 않는다. 같은 판단이 반복되더라도 커밋마다 결정을 받는다.

## 반영 직후 검증

cherry-pick·adapt 직후 그 커밋이 건드린 영역의 테스트를 실행해서 회귀를 커밋 단위로 귀속시킨다. 명령은 스킬 2-5절에
프로젝트가 적어 둔 것을 쓴다. 실패하면 `HEAD~1`에서 같은 명령을 실행해서 기존 실패인지 구분한다.

테스트에 필요한 의존성과 환경 변수는 대상 프로젝트의 설정에서 확인한다. 같은 명령을 변경 전 커밋에서도 실행한다.
기존 실패와 새 회귀를 구분한 근거를 기록한다.

## 세션 마감

1. 운영 문서의 품질 게이트를 실행하고 세션 시작 전 기준선과 비교한다.
2. `update`로 ledger를 다시 계산하고 ledger만 커밋한다. 메시지는 `docs(upstream): record sync progress (picked N, adapted M, excluded K, spec S)`다.
3. 사용자가 확인하면 기본 브랜치에 선형으로 반영한다. push와 PR은 사용자가 결정한다.
4. 처리별 개수, 남은 개수, 다음 대상, 운영상 확인할 점(배포 설정, 사용자 데이터 이전, 설정 기본값)을 보고한다.
5. 원본이 기준 로캘만 바꾼 키를 커밋 해시와 함께 나열한다. 다른 로캘은 별도 작업으로 고친다.

## 도구가 멈추는 경우

| 메시지 | 원인 | 할 일 |
|---|---|---|
| `fetch failed; mirror and ledger unchanged.` | 네트워크·인증 문제 | 원인을 고치고 다시 `update`한다. 경고만 내고 진행하지 않는다 |
| `<mirror> diverged; inspect it manually. No reset performed.` | mirror에 자체 커밋이 있거나 원본이 강제 push했다 | mirror의 커밋을 확인한다. 원본의 강제 push라면 사용자와 처리 방법을 정한다 |
| `<mirror> is checked out in a worktree.` | 다른 worktree가 mirror를 체크아웃했다 | 그 worktree를 다른 브랜치로 옮긴다 |
| `refusing to record on <branch>; use a sync/* work branch.` | 기본 브랜치나 mirror에서 기록하려 했다 | sync 브랜치를 만든다 |
| `no common history with <mirror>; record a baseline first.` | 공통 조상도 기준선도 없다 | [04의 2절](04-adopt-fork.md#2-시작-상태를-판정한다)로 기준선을 정한다 |
| `not a pending upstream commit: <hash>` | 이미 처리했거나 HEAD의 조상인 커밋 | `status`와 ledger를 확인한다 |
| `.specify/workflow.env is missing; run this on a work branch, not on the mirror.` | mirror를 체크아웃한 상태에서 실행했다 | 작업 브랜치로 돌아간다 |
