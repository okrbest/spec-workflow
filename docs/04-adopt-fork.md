# 04. 포크 프로젝트 도입

원본 저장소를 포크해서 독자적으로 개발하면서 원본의 변경도 계속 받아 오는 프로젝트에 원본 동기화 모듈을 더한다.
원본과 다시 합칠 생각이 없는 일회성 포크라면 이 모듈은 필요 없다. 그런 포크는 [03](03-adopt-standalone.md)만으로 끝낸다.

## 모듈이 더하는 것

| 대상 저장소의 파일 | 출처 | 하는 일 |
|---|---|---|
| `.specify/workflow.env`의 `UPSTREAM_*` 값 | 직접 채운다 | 원격, mirror, 원본 URL, ledger, 보호·마이그레이션 경로 |
| `.specify/scripts/bash/upstream-sync.sh` | `scripts/bash/` 복사 | `update`, `status`, `next`, `signals`, `exclude`, `to-spec`, `baseline` |
| `.specify/scripts/tests/upstream-sync.test.mjs` | `scripts/tests/` 복사 | 동기화 도구의 회귀 테스트 |
| `.specify/upstream-policy.md` | `templates/fork/` 렌더링 | constitution 원칙 I의 실행 절차 |
| 에이전트마다 `speckit-sync/SKILL.md` | `templates/fork/speckit-sync/` 렌더링 | 커밋별 평가 절차. 모든 에이전트에 같은 내용으로 둔다 |
| constitution, 운영 문서, CI의 포크 구간 | `<!-- IF FORK -->` 구간 | 원본 계보 원칙, mirror 브랜치, 원본 반영 절, 수정한 원본 파일 표, 동기화 테스트 |
| `$UPSTREAM_LEDGER` | `update`가 만든다 | 미반영 목록과 결정 부록(제외, spec 전환, 기준선) |

## 도입 순서

포크 구간은 렌더링할 때 들어가므로, 기본 모듈을 설치하는 도중에 포크 값을 미리 넣는다.

| 상황 | 순서 |
|---|---|
| 처음 도입한다 | 03의 1단계 → 03의 2단계에서 `WORKFLOW_FORK="true"`와 포크 값까지 채운다 → 03의 3~11단계 → 이 문서의 1~5절 → 03의 12~13단계 |
| 기본 모듈을 이미 쓰고 있다 | 작업 브랜치를 만들고 [6절](#6-기본-모듈을-쓰던-저장소에-추가한다)을 따른다 |

## 1. 원격을 준비한다

`origin`은 포크 저장소, `UPSTREAM_REMOTE`(기본 `upstream`)는 원본 저장소다. 이 문서의 블록도 [03의 도입 상태 파일](03-adopt-standalone.md#셸이-바뀌어도-이어서-진행한다)을
읽고 시작한다. 원본 브랜치는 `UP="$UPSTREAM_REMOTE/$UPSTREAM_BRANCH"`로 가리킨다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
git remote -v
git remote add "$UPSTREAM_REMOTE" <원본 저장소 URL>     # 없을 때만
git fetch "$UPSTREAM_REMOTE"
git rev-parse --verify "$UPSTREAM_REMOTE/$UPSTREAM_BRANCH"   # 원본 브랜치가 있는지 확인한다
```

mirror 브랜치(`UPSTREAM_MIRROR`)는 4절의 `update`가 만든다. 이미 같은 이름의 브랜치가 있으면 먼저 상태를 확인한다.

- 원본의 조상이면(`git merge-base --is-ancestor "$UPSTREAM_MIRROR" "$UPSTREAM_REMOTE/$UPSTREAM_BRANCH"`가 성공) 그대로 두어도 된다. `update`가 fast-forward한다.
- 자체 커밋이 들어 있으면 `update`가 "diverged"로 거부한다. 그 커밋을 작업 브랜치로 옮길지 사용자와 정한 뒤 mirror를 다시 만든다.
- origin에 예전 mirror 사본이 있어도 지우거나 갱신하지 않는다. mirror는 로컬에서만 원본을 따라간다.

## 2. 시작 상태를 판정한다

미반영 목록은 "현재 HEAD의 조상이 아닌 mirror 커밋"에서 "처리 기록이 있는 커밋"을 뺀 것이다. 그래서 포크가 원본을 어떻게 받아 왔는지에 따라 첫 목록이 달라진다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
UP="$UPSTREAM_REMOTE/$UPSTREAM_BRANCH"
git merge-base HEAD "$UP"                    # 공통 조상
git log --oneline HEAD.."$UP" | wc -l
git cherry -v HEAD "$UP" | grep '^-'         # 내용이 같은 커밋이 이미 포크에 있는 원본 커밋
```

| 상태 | 판정 근거 | 할 일 |
|---|---|---|
| A. 공통 조상이 있고, 분기 뒤 원본을 받은 적이 없다 | `git cherry`의 `-` 줄이 없다 | 기준선이 필요 없다. 3절로 간다 |
| B. 공통 조상이 있고, 원본을 merge로 받아 왔다 | 받은 원본 커밋은 이미 HEAD의 조상이다 | 기준선이 필요 없다. 3절로 간다 |
| C. 공통 조상이 있고, 원본 기록 없이 cherry-pick·복사로 받았다 | `git cherry`의 `-` 줄이 있다 | 오래된 쪽부터 이어진 구간은 기준선으로, 띄엄띄엄 받은 커밋은 제외 기록으로 처리한다 |
| D. 공통 조상이 없다(스냅샷으로 시작했다) | `merge-base`가 아무것도 출력하지 않는다 | 스냅샷을 뜬 원본 커밋을 찾아 기준선으로 기록한다 |

`git cherry`는 패치 내용이 같은 커밋만 찾는다. 충돌을 고쳐서 받은 커밋은 `+`로 보이므로, 이전 동기화 기록(PR, 변경 기록, 커밋 메시지)도 함께 확인한다.

### 기준선은 "이 커밋과 그 조상 전부가 이미 포크에 있다"는 선언이다

`baseline <원본 SHA> <사유>`를 기록하면 그 커밋의 모든 조상이 처리된 것으로 계산된다. 따라서 중간에 받지 않은 원본 커밋이 있다면
그 앞까지만 기준선으로 잡는다. 그 뒤에 띄엄띄엄 받은 커밋은 `exclude <SHA> "이미 반영됨: <포크 커밋 해시>"`로 기록한다.
기준선은 되돌리기 어려운 판단이므로 근거를 사유에 적고, 기록하기 전에 사용자의 확인을 받는다.
사유에 원본 커밋 링크를 적어도 된다. 도구는 각 행의 둘째 열(커밋 제목 링크)만 처리 기록으로 읽는다.

### 스냅샷의 원본 커밋을 찾는다(상태 D)

포크의 첫 커밋 메시지, README, 이전 이관 기록에 원본 커밋이 적혀 있으면 그것을 쓴다. 기록이 없으면 포크의 첫 커밋과
트리 차이가 가장 작은 원본 커밋을 후보로 찾는다. 이 방법은 추정이므로 결과를 사용자에게 보여 주고 확인을 받는다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
FIRST=$(git rev-list --max-parents=0 HEAD | tail -n 1)
for c in $(git rev-list -n 300 "$UPSTREAM_REMOTE/$UPSTREAM_BRANCH"); do
  printf '%s %s\n' "$(git diff --shortstat "$c" "$FIRST" | awk '{ print $4 + $6 }')" "$c"
done | sort -n | head -n 5
```

첫 열은 바뀐 줄 수다. 포크가 직접 더한 파일이 있으면 모든 후보의 값이 같은 만큼 커지므로, 값의 크기가 아니라 순위를 본다.

## 3. 도구와 규칙 문서를 넣는다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
cp "$SPEC_WORKFLOW/scripts/bash/upstream-sync.sh" .specify/scripts/bash/
cp "$SPEC_WORKFLOW/scripts/tests/upstream-sync.test.mjs" .specify/scripts/tests/
chmod +x .specify/scripts/bash/upstream-sync.sh

SYNC_TMP=$(mktemp -d)
printf 'SYNC_TMP=%q\n' "$SYNC_TMP" >> "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
F="$SPEC_WORKFLOW/templates/fork"
node "$SPEC_WORKFLOW/tools/render.mjs" --env .specify/workflow.env \
  "$F/upstream-policy.md" .specify/upstream-policy.md \
  "$F/speckit-sync/SKILL.md" "$SYNC_TMP/SKILL.md"
```

`$SYNC_TMP/SKILL.md`의 PROJECT 표지(2-5절, 커밋 직후 검증)를 먼저 채운다. 영역마다 변경된 테스트만 돌리는 명령,
백엔드·서버 테스트에 필요한 의존성 그룹과 테스트 전용 환경 변수, 타입 검사를 적는다. 그다음 모든 에이전트에 같은 파일을 둔다.
구성 검사는 에이전트별 사본이 한 글자라도 다르면 실패한다.

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
for agent in $WORKFLOW_AGENTS; do
  case $agent in claude) dir=.claude/skills ;; codex) dir=.agents/skills ;; cursor-agent) dir=.cursor/skills ;; esac
  mkdir -p "$dir/speckit-sync" && cp "$SYNC_TMP/SKILL.md" "$dir/speckit-sync/SKILL.md"
done
rm -rf -- "$SYNC_TMP"
```

`speckit-sync`는 spec-kit이 관리하지 않는 프로젝트 스킬이다. 따라서 통합을 업그레이드해도 바뀌지 않고, 고칠 때는 모든 사본을 함께 고친다.

운영 문서(`$WORKFLOW_DOC`)의 "수정한 원본 소유 파일" 표를 채운다. 워크플로 도입 때문에 고친 원본 파일(문맥 파일, `.gitignore`,
포매터 ignore 등)은 반드시 넣는다. 원본 동기화에서 이 파일들이 충돌하면 이 표가 해결 기준이 된다.
같은 파일은 `UPSTREAM_PROTECTED_PATHS`에도 넣어서 `signals`가 따로 표시하게 한다.

## 4. 첫 동기화 목록을 만든다

작업 브랜치(도입 브랜치)에서 실행한다. 도구는 기본 브랜치와 mirror에서 기록을 거부한다.

```bash
bash .specify/scripts/bash/upstream-sync.sh update
bash .specify/scripts/bash/upstream-sync.sh status
```

- 상태 A·B: `pending` 개수가 2절의 `git log --oneline HEAD.."$UP" | wc -l` 값과 같으면 된다.
- 상태 C: 목록에 이미 받은 커밋이 보인다. 2절에서 정한 기준선과 제외 기록을 남긴다.
- 상태 D: `update`가 mirror를 만든 뒤 "record a baseline first"로 멈춘다. 2절에서 찾은 커밋으로 기준선을 기록한다.

```bash
bash .specify/scripts/bash/upstream-sync.sh baseline <원본 SHA> "<어떻게 들어왔는지, 근거>"
bash .specify/scripts/bash/upstream-sync.sh exclude <원본 SHA> "이미 반영됨: <포크 커밋 해시>"
bash .specify/scripts/bash/upstream-sync.sh status
```

`status`의 `pending`이 실제로 남은 원본 커밋 수와 맞는지, `last processed`가 기대한 커밋인지 확인한다.

## 5. 확인하고 커밋한다

```bash
source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
node .specify/scripts/tests/upstream-sync.test.mjs
if git check-ignore -q -- "$UPSTREAM_LEDGER"; then echo "ledger is ignored"; elif [ $? -eq 1 ]; then echo "ledger is tracked"; else echo "check failed"; fi
```

`git check-ignore`는 무시되면 0, 무시되지 않으면 1, 오류면 128로 끝난다. `ledger is tracked`가 나와야 한다. `ledger is ignored`가 나오면 무시 규칙을 고친다.
그다음 03의 12단계로 돌아가 구성 검사를 실행한다. 포크 모드의 구성 검사는 다음을 더 확인하고 `Workflow wiring OK: ... (fork)`를 출력한다.

- 정책 문서와, 그 안의 ledger 경로·원본 URL·mirror 이름
- 에이전트별 `speckit-sync` 사본이 서로 같은지, 스킬 안의 ledger 경로와 원본 URL
- 문맥 파일의 원본 정책 링크, preset plan·tasks 템플릿의 포크 문장

도입을 마친 뒤 첫 동기화 세션은 [05 원본 동기화](05-upstream-sync.md)를 따른다.

## 6. 기본 모듈을 쓰던 저장소에 추가한다

constitution, 운영 문서, 문맥 파일에는 이미 채운 PROJECT 표지와 프로젝트 지침이 있으므로 다시 렌더링해서 덮어쓰지 않는다.
포크 구간만 옮긴다. preset은 렌더링 결과로 갱신한다.

1. 작업 브랜치를 만들고 `.specify/workflow.env`에서 `WORKFLOW_FORK="true"`로 바꾼 뒤 포크 값을 채운다.
   그리고 도입 상태 파일을 만든다.

   ```bash
   STATE="$(git rev-parse --git-dir)/spec-workflow-adopt.env"
   printf 'SPEC_WORKFLOW=%q\n' "$SPEC_WORKFLOW" > "$STATE"
   printf 'if [ -f .specify/workflow.env ]; then source .specify/workflow.env; fi\n' >> "$STATE"
   ```

2. 렌더링 결과를 임시 디렉터리에 만들어서 현재 파일과 비교한다.

   ```bash
   source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
   CMP=$(mktemp -d) && T="$SPEC_WORKFLOW/templates"
   printf 'CMP=%q\n' "$CMP" >> "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
   node "$SPEC_WORKFLOW/tools/render.mjs" --env .specify/workflow.env \
     "$T/constitution.md" "$CMP/constitution.md" \
     "$T/workflow-doc.md" "$CMP/workflow-doc.md" \
     "$T/ci/workflow-check.yml" "$CMP/workflow-check.yml" \
     "$T/agents-block.md" "$CMP/agents-block.md"
   diff -u .specify/memory/constitution.md "$CMP/constitution.md" || true
   diff -u "$WORKFLOW_DOC" "$CMP/workflow-doc.md" || true
   diff -u .github/workflows/workflow-check.yml "$CMP/workflow-check.yml" || true
   for file in $WORKFLOW_CONTEXT_FILES; do grep -n 'upstream-policy' "$file" || echo "$file: 포크 문장 없음"; done
   ```

3. diff에서 포크 구간만 손으로 옮긴다. constitution은 원칙 I의 원본 계보 문단, 운영 문서는 mirror·sync 브랜치 행과 "원본을 반영한다" 절,
   CI는 동기화 테스트 줄이다. 문맥 파일에는 `$CMP/agents-block.md`의 `IF FORK` 문장(원본 정책과 mirror 안내)을 핸드오프 블록 안에 넣는다.
   PROJECT 표지가 남은 부분은 옮기지 않는다.
4. 1~5절을 진행한다(1절 원격, 2절 시작 상태, 3절 도구와 스킬, 4절 첫 목록, 5절 확인). 5절 끝의 "03의 12단계로 돌아간다" 대신 이 목록의 5단계로 간다.
5. preset의 plan·tasks 템플릿에도 포크 문장이 있다. [08의 "preset을 고친다"](08-upgrade.md#preset을-고친다)처럼 임시 사본에서 먼저 확인한 뒤 작업 브랜치에서 실행한다.

   ```bash
   source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
   P="$SPEC_WORKFLOW/templates/preset/project-workflow"
   node "$SPEC_WORKFLOW/tools/render.mjs" --env .specify/workflow.env \
     "$P/preset.yml" "$CMP/preset-src/preset.yml" \
     "$P/commands/project.md" "$CMP/preset-src/commands/project.md" \
     "$P/commands/implementation.md" "$CMP/preset-src/commands/implementation.md" \
     "$P/templates/plan.md" "$CMP/preset-src/templates/plan.md" \
     "$P/templates/tasks.md" "$CMP/preset-src/templates/tasks.md"
   diff -ru ".specify/presets/$WORKFLOW_PRESET_ID" "$CMP/preset-src" || true
   ```

   diff에 포크 문장 말고 다른 차이가 있으면 프로젝트가 고친 규칙이므로 `$CMP/preset-src`에도 옮긴다. 그다음 preset을 갱신하고 모든 통합에 다시 합성한다.
   마지막에 구성 검사가 실행되므로, 4단계에서 동기화 도구와 스킬을 먼저 넣어 두어야 한다.

   ```bash
   source "$(git rev-parse --git-dir)/spec-workflow-adopt.env"
   specify preset update "$WORKFLOW_PRESET_ID" --dev "$CMP/preset-src"
   bash .specify/scripts/bash/upgrade-integrations.sh --recompose
   ```

6. constitution을 바꾸었으므로 `speckit-constitution`으로 개정 기록을 남긴다. 원칙의 범위가 넓어지므로 MINOR 판 올림이 맞다.
7. 구성 검사가 `(fork)`로 통과했는지 확인하고, `$CMP`와 상태 파일을 지운 뒤 선형으로 반영한다.
