# 07. 검증과 CI

워크플로 구성이 깨지는 원인은 대개 눈에 보이지 않는다. 에이전트 한 곳의 스킬에서만 프로젝트 규칙이 빠지거나, 포매터가 관리 파일을 고치거나,
무시 규칙 때문에 스킬이 커밋되지 않는다. 그래서 사람의 체크리스트 대신 스크립트로 확인한다.

## 구성 검사가 확인하는 것

`node .specify/scripts/check-workflow-wiring.mjs`는 의존성 없이 돌아가므로 specify CLI가 없는 CI와 새 체크아웃에서도 실행된다.
값은 모두 `.specify/workflow.env`에서 읽는다.

| 번호 | 확인 | 실패 메시지의 예 |
|---|---|---|
| 1 | `WORKFLOW_AGENTS`의 통합이 모두 설치되고 기본 통합이 설정과 같다 | `codex: integration is not installed`, `default integration must be claude` |
| 2 | 통합별 manifest의 판과 관리 파일 해시 | `codex: scaffold version mismatch`, `<경로>: managed file differs from manifest` |
| 3 | preset과 agent-context가 모든 통합에 등록되었다 | `project-workflow preset is not registered for codex: speckit-plan` |
| 4 | 핵심 스킬마다 합성 표지, preset 출처, constitution·운영 문서 경로 | `<경로>: missing the project composition marker` |
| 5 | implement·converge 스킬이 구현 규율 문서와 규율 스킬 이름을 담는다 | `<경로>: missing .specify/implementation-discipline.md` |
| 6 | 스킬이 Git 추적 대상이다(무시 규칙에 걸리지 않는다) | `<경로>: ignored or git check failed` |
| 7 | 구현 규율 문서와 과제 템플릿의 검증 과제 | `<경로>: missing 품질 게이트` |
| 8 | 문맥 파일마다 운영 문서 경로, SPECKIT 표지, 핸드오프 표지, "자동으로 적용되지 않는다" | `AGENTS.md: missing the handoff rule` |
| 9 | 규칙 문서에 금지 문구가 없다 | `<경로>: forbidden phrase "자동으로 적용된다"` |
| 10 | agent-context가 관리하는 문맥 파일이 `WORKFLOW_CONTEXT_FILES`와 같다 | `agent-context: context files [...] do not match ...` |
| 11 | 렌더링한 파일에 PROJECT 표지와 `{{자리표시}}`가 남지 않았다 | `<경로>: unfilled PROJECT marker` |
| 12 | 임시 파일과 개인 설정이 무시된다 | `.claude/settings.local.json: local agent file is not ignored` |
| 13 | 외부를 가리키는 심볼릭 링크와 개인 경로가 없다 | `<경로>: personal path found`, `<경로>: external symlink` |
| 14 | `WORKFLOW_EXTRA_CHECKS`의 프로젝트 고유 검사 | `.prettierignore: missing .specify/` |
| 포크 | 정책 문서, 모든 에이전트의 `speckit-sync` 사본이 같다, 스킬·정책 안의 ledger 경로·원본 URL·mirror, 문맥 파일의 원본 정책 링크, preset plan·tasks 템플릿의 포크 문장 | `speckit-sync differs between agents`, `AGENTS.md: missing .specify/upstream-policy.md` |

성공하면 `Workflow wiring OK: <통합 수> integrations × <스킬 수> skills (standalone|fork); ...`를 출력한다.
독자 프로젝트의 스킬 수는 10개(핵심 9개와 agent-context-update), 포크는 `speckit-sync`를 더해 11개다.

### "자동"이라는 말을 금지하는 이유

okrbest의 팀 가이드에 "자동으로 지켜지는 규율"이라는 문장이 있었고, 에이전트는 이 문장을 근거로 TDD 스킬을 로드하지 않았다.
문맥 파일에는 반대 문장("자동으로 적용되지 않는다")이 반드시 있어야 하고, 규칙 문서에는 금지 문구가 없어야 한다.

## 테스트

| 테스트 | 무엇을 | 어디서 |
|---|---|---|
| `workflow-env.test.mjs` | 설정 파일 읽기 규칙(따옴표, 주석, 필수 값, 잘못된 에이전트) | 대상 저장소, 이 표준 폴더 |
| `workflow-wiring.test.mjs` | 구성 검사가 깨진 구성을 실제로 잡는지(합성 표지 삭제, 금지 문구, 무시 규칙 등) | 구성이 끝난 대상 저장소 |
| `upgrade-integrations.test.mjs` | 통합 업그레이드 순서, 실패·중단 시 기본 통합 복원 | 구성이 끝난 대상 저장소 |
| `upstream-sync.test.mjs` | 미반영 계산, 원본 기록 형식, 안전장치, 기준선, 이름을 바꾼 브랜치·원격 | 포크 저장소, 이 표준 폴더 |

`workflow-wiring`과 `upgrade-integrations` 테스트는 저장소를 임시 디렉터리에 복사해서 일부러 망가뜨린 뒤 검사를 실행한다.
그래서 구성이 끝난 저장소 안에서만 의미가 있다.

## CI

`.github/workflows/workflow-check.yml`이 pull request와 기본 브랜치 push에서 구성 검사와 테스트를 실행한다.
checkout 액션은 커밋 SHA로 고정했다(`# v7.0.1`). 판을 올릴 때는 SHA를 함께 바꾼다. GitHub Actions를 쓰지 않는 프로젝트는
같은 명령을 그 CI에 넣는다. 명령은 Node만 있으면 실행된다.

## 이미 실패하는 검사를 기준선으로 비교한다

도입 전부터 실패하는 lint나 테스트가 있으면 "통과"를 요구할 수 없다. 기준선을 저장하고 새 실패만 0개인지 본다.

```bash
# 예: eslint 오류를 파일·규칙별로 세어 기준선과 비교한다
TMP=$(mktemp -d)
npx eslint . -f json -o "$TMP/eslint-before.json"   # 작업 시작 전 기준 커밋에서
npx eslint . -f json -o "$TMP/eslint-after.json"    # 변경 후
node -e '
  const count = f => { const m = new Map();
    for (const r of require(f)) for (const x of r.messages) if (x.severity === 2) {
      const k = r.filePath + " " + x.ruleId; m.set(k, (m.get(k) ?? 0) + 1); }
    return m; };
  const [a, b] = [count(process.argv[1]), count(process.argv[2])];
  for (const [k, n] of b) if (n > (a.get(k) ?? 0)) console.log("new:", k, (a.get(k) ?? 0), "->", n);
' "$TMP/eslint-before.json" "$TMP/eslint-after.json"
```

테스트도 같다. 기준 커밋에서 실패한 테스트 이름을 저장하고, 변경 뒤 실패 목록과 비교한다. 비교 명령은 constitution 원칙 III과
구현 규율 문서의 "이 프로젝트의 검증 수단"에 적어 둔다.

## 문서 lint

spec-kit이 만든 파일과 preset 조각은 첫 줄이 제목이 아닌 경우가 있어서 markdownlint의 MD041 같은 규칙에 걸린다.
이 파일들은 프로젝트가 쓴 문서가 아니므로 lint ignore에 넣는다(`.specify/templates/`, `.specify/presets/`, `.specify/extensions/`, 에이전트의 `speckit-*`).
`specs/`의 산출물은 프로젝트 문서이므로 lint 대상에 둔다.
