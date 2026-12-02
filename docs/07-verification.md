# 07. 검증과 CI

워크플로 구성이 깨지는 원인은 대개 눈에 보이지 않는다. 에이전트 한 곳의 스킬에서만 프로젝트 규칙이 빠지거나, 포매터가 관리 파일을 고치거나,
무시 규칙 때문에 스킬이 커밋되지 않는다. 그래서 사람의 체크리스트 대신 스크립트로 확인한다.

## 구성 검사가 확인하는 것

`node .specify/scripts/check-workflow-wiring.mjs`는 의존성 없이 돌아가므로 specify CLI가 없는 CI와 새 체크아웃에서도 실행된다.
값은 모두 `.specify/workflow.env`에서 읽는다.

| 번호 | 확인 | 실패 메시지의 예 |
|---|---|---|
| 1 | `WORKFLOW_AGENTS`의 통합이 모두 설치되고 기본 통합이 설정과 같다 | `codex: integration is not installed`, `default integration must be claude` |
| 2 | 통합별 manifest의 판, 비어 있지 않은 파일 목록과 관리 파일 해시 | `codex: scaffold version mismatch`, `<경로>: managed file differs from manifest` |
| 3 | preset과 agent-context가 모든 통합에 등록되었다 | `project-workflow preset is not registered for codex: speckit-plan` |
| 4 | 핵심 스킬마다 합성 표지, preset 출처, constitution·운영 문서 경로 | `<경로>: missing the project composition marker` |
| 5 | implement·converge에 spec-kit 실행 연결과 격리·실행·TDD·리뷰·검증·마무리 스킬이 있다 | `<경로>: missing Spec Kit execution adapter`, `<경로>: missing using-git-worktrees` |
| 6 | 스킬이 Git 추적 대상이다(무시 규칙에 걸리지 않는다) | `<경로>: ignored or git check failed` |
| 7 | 구현 규율과 태스크 ID·코드 리뷰·품질 게이트·종단·SC 검증 | `<경로>: missing 품질 게이트` |
| 8 | brainstorming·constitution·specify 핸드오프, Superpowers 실행 연결, 도구별 진입 파일 | `AGENTS.md: missing speckit-constitution`, `claude: configure CLAUDE.md ...` |
| 9 | 규칙 문서에 금지 문구가 없다 | `<경로>: forbidden phrase "자동으로 적용된다"` |
| 10 | agent-context가 관리하는 문맥 파일이 `WORKFLOW_CONTEXT_FILES`와 같다 | `agent-context: context files [...] do not match ...` |
| 11 | 렌더링한 파일에 PROJECT 표지와 `{{자리표시}}`가 남지 않았다 | `<경로>: unfilled PROJECT marker` |
| 12 | 임시 파일과 개인 설정이 무시된다 | `.claude/settings.local.json: local agent file is not ignored` |
| 13 | 외부를 가리키는 심볼릭 링크와 개인 경로가 없다 | `<경로>: personal path found`, `<경로>: external symlink` |
| 14 | `WORKFLOW_EXTRA_CHECKS`의 프로젝트 고유 검사 | `.prettierignore: missing .specify/` |
| 15 | 표준 converge overlay가 있고 활성화됐으며 implement 뒤에 converge를 연결한다 | `project-converge.yml: missing ...`, `project-converge.yml: disabled` |
| 16 | 모든 문맥 파일과 운영 문서의 요청 분류·재분류 규칙, 모든 핵심 스킬의 분류 연결 | `<경로>: missing the request routing rule`, `<경로>: missing 재분류:`, `<경로>: missing Request routing` |
| 포크 | 정책 문서, 모든 에이전트의 `speckit-sync` 사본이 같다, 스킬·정책 안의 ledger 경로·원본 URL·mirror, 문맥 파일의 원본 정책 링크, preset plan·tasks 템플릿의 포크 문장 | `speckit-sync differs between agents`, `AGENTS.md: missing .specify/upstream-policy.md` |

성공하면 `Workflow wiring OK: <통합 수> integrations × <스킬 수> skills (standalone|fork); ...`를 출력한다.
독자 프로젝트의 스킬 수는 10개(핵심 9개와 agent-context-update), 포크는 `speckit-sync`를 더해 11개다.

### "자동"이라는 말을 금지하는 이유

설치만으로 실행 규율을 보장한다고 쓰면 에이전트가 실제 스킬 로드를 생략할 수 있다.
문맥 파일에는 반대 문장("자동으로 적용되지 않는다")이 반드시 있어야 하고, 규칙 문서에는 금지 문구가 없어야 한다.

## 테스트

| 테스트 | 무엇을 | 어디서 |
|---|---|---|
| `workflow-env.test.mjs` | 설정 파일 읽기 규칙(따옴표, 주석, 필수 값, 잘못된 에이전트) | 대상 저장소, 이 표준 폴더 |
| `workflow-wiring.test.mjs` | 구성 검사가 깨진 구성을 실제로 잡는지(합성 표지 삭제, 금지 문구, 무시 규칙 등) | 구성이 끝난 대상 저장소 |
| `upgrade-integrations.test.mjs` | 통합 업그레이드 순서, 실패·중단 시 기본 통합 복원 | 구성이 끝난 대상 저장소 |
| `agent-setup.test.mjs` | 앱별 상태 확인이 미설치·비활성·다른 저장소 전용 플러그인과 빠진 스킬을 구분하는지 | 대상 저장소, 이 표준 폴더 |
| `ui-skills.test.mjs` | UI 스킬 상태 확인이 미설치, 검색 스크립트 누락, 개인 사본과 프로젝트 사본의 판 차이를 구분하는지 | UI 스킬을 채택한 대상 저장소, 이 표준 폴더 |
| `upstream-sync.test.mjs` | 미반영 계산, 원본 기록 형식, 안전장치, 기준선, 이름을 바꾼 브랜치·원격 | 포크 저장소, 이 표준 폴더 |
| `tools/tests/adoption.test.mjs` | 실제 CLI로 세 통합을 설치·합성하고 독자·포크 × 기본 통합 3종을 검증한다 | 이 표준 폴더, specify CLI 1.4.5 필요 |

`workflow-wiring`과 `upgrade-integrations` 테스트는 저장소를 임시 디렉터리에 복사해서 일부러 망가뜨린 뒤 검사를 실행한다.
그래서 구성이 끝난 저장소 안에서 실행한다. `adoption.test.mjs`가 임시 대상 저장소를 만들어 두 테스트를 함께 실행한다.
도입 테스트는 CLI status의 수정·누락 0개와 `specify workflow resolve speckit` 결과도 확인한다.
구성 검사는 표준 overlay의 필수 필드를 확인한다. 다른 overlay가 단계를 다시 바꾸는지까지 판단하려면 CLI resolve 결과를 확인한다.

구성 검사 통과는 에이전트가 대화에서 규율을 지켰다는 증거가 아니다. 각 도구의 새 세션에서 스킬 발견, 핸드오프,
실패 테스트 우선, 완료 전 검증을 확인하고 실제 출력을 기록한다. [설치 후 동작 확인](11-smoke-test.md)에 범위를 구분했다.
요청 분류 검사도 규칙의 배포·연결 여부만 확인한다. 요청의 의미를 올바르게 판단했는지는 각 앱의 분류 시나리오로 검증한다.

UI 스킬의 코드 리뷰와 브라우저 실행 검증은 [13의 검증 절차](13-ui-design-workflow.md#검토와-실행-검증을-구분한다)를 따른다.
기본 구성 검사나 UI 코드 리뷰가 통과해도 화면·상호작용 검증을 대신하지 않는다.

## 개발자 환경을 확인한다

구성 검사는 저장소만 본다. Superpowers는 개발자마다 앱에 설치하므로 CI가 확인할 수 없다.
`node .specify/scripts/check-agent-setup.mjs`가 앱별로 저장소의 스킬과 개인 환경의 플러그인을 함께 보여 준다.
`ok`·`missing`·`check`의 뜻과 앱별 설치 방법은 [12 에이전트별 설치와 상태 확인](12-agent-setup.md)에 있다.
이 스크립트는 개인 환경에 따라 결과가 달라지므로 CI에 넣지 않는다. 그 테스트는 가짜 CLI를 쓰므로 CI에서 실행한다.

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
