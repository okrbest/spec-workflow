# 08. 업그레이드

바뀌는 것은 네 가지다. specify CLI, 대상 저장소의 spec-kit 스캐폴딩, Superpowers 플러그인, 그리고 이 표준이다.
CLI를 올려도 저장소의 스캐폴딩은 그대로이고, 표준을 고쳐도 대상 저장소는 그대로다. 각각 따로 확인하고 따로 반영한다.

## 공통 규칙

- 대상 저장소에서 바로 실행하지 않는다. `TMP=$(mktemp -d) && git clone -q . "$TMP/upgrade"`로 만든 임시 사본에서 실행하고, diff를 검토한 뒤 작업 브랜치에 옮긴다.
- 성공 종료나 `specify integration status`의 ok만으로 판단하지 않는다. 구성 검사와 테스트를 실행한다.
- 결과는 작업 브랜치에 커밋하고 선형으로 반영한다. 큰 변경이면 `specs/NNN-upgrade-.../`에 기록한다.

## specify CLI를 올린다

```bash
specify self check              # 새 판 확인
specify self upgrade --dry-run  # 바뀔 내용 미리 보기
specify self upgrade
specify --version
```

CLI 판과 저장소의 스캐폴딩 판(`.specify/integration.json`의 `version`)을 비교한다. 다르면 다음 절로 스캐폴딩을 올린다.

새 판이 1.4.5와 다르면 먼저 릴리스 기록에서 preset·extension 합성 방식이 바뀌었는지 확인한다. 이 표준의 다중 통합 합성 절차는
"preset과 extension은 기본 통합에만 합성된다"는 1.4.5의 동작을 전제로 한다. 이 동작이 고쳐졌다면 업그레이드 스크립트가
필요 없어질 수 있다. 표준을 고치기 전에 임시 저장소에서 다음을 확인한다.

1. 기본 통합이 아닌 통합을 일반 upgrade한 뒤에도 그 통합의 스킬에 합성 표지가 남는가
2. `specify preset update` 뒤에 모든 통합의 스킬이 다시 합성되는가

## 대상 저장소의 스캐폴딩을 올린다

```bash
bash .specify/scripts/bash/upgrade-integrations.sh
```

스크립트는 기본 통합이 아닌 통합마다 다음을 반복한다. 잠시 기본으로 바꾸고(`specify integration use`), 업그레이드한다.
마지막에 기본 통합으로 되돌리고 `--force`로 manifest를 다시 기록한 뒤 구성 검사를 실행한다.
중간에 명령이 실패하거나 Ctrl-C·터미널 종료·작업 취소 신호를 받아도 기본 통합을 되돌린다. 되돌리지 못하면
`Could not restore <기본 통합> as the default integration. Run: specify integration use <기본 통합>`을 출력한다.

`specify integration upgrade`에 `--force`를 직접 붙이지 않는다. `--force`는 manifest와 다른 관리 파일을 모두 덮어쓴다.
스크립트는 합성된 스킬의 manifest를 다시 기록하려고 정해진 단계에서만 `--force`를 쓴다. 기본 통합의 마지막 단계와 `--recompose`의 다른 통합 단계다.
그래서 이 표준은 관리 파일을 손으로 고치지 않는다는 전제를 둔다. 프로젝트 규칙은 preset으로 넣고, 관리 파일을 고치는 포매터는 `.specify/`를 제외한다.
임시 사본에서 실행한 뒤 `git diff`로 의도하지 않은 덮어쓰기가 없는지 확인하는 것도 이 때문이다.

### 왜 이 순서인가

spec-kit 1.4.5는 preset과 extension을 기본 통합에만 합성한다. 다른 통합을 일반 upgrade하면 그 통합의 스킬이 원본으로 돌아가서
프로젝트 규칙과 구현 규율 지시가 사라진다. 그런데 `specify integration status`는 계속 ok를 보고할 수 있다. 따라서 합성 내용도 검사한다. 각 통합을 잠시 기본으로 만든 상태에서 올리면 합성이 유지된다.

## preset을 고친다

규칙 문장(preset의 commands·templates)을 고칠 때는 `specify preset remove`를 쓰지 않는다. 원본 디렉터리까지 지우기 때문이다.

```bash
TMP=$(mktemp -d)
git clone -q . "$TMP/preset-edit" && cd "$TMP/preset-edit"
source .specify/workflow.env
mkdir "$TMP/preset-src"
cp -a ".specify/presets/$WORKFLOW_PRESET_ID/preset.yml" ".specify/presets/$WORKFLOW_PRESET_ID/commands" \
  ".specify/presets/$WORKFLOW_PRESET_ID/templates" "$TMP/preset-src/"
# $TMP/preset-src에서 규칙을 고친다. 판을 올리면 preset.yml의 version도 바꾼다.
specify preset update "$WORKFLOW_PRESET_ID" --dev "$TMP/preset-src"
bash .specify/scripts/bash/upgrade-integrations.sh --recompose
```

`specify preset update`는 기본 통합의 스킬만 다시 합성하고, 다른 통합의 스킬에서는 합성을 지운다. 그래서 다른 통합의 스킬이
manifest와 달라진다. `--recompose`는 다른 통합을 올릴 때도 `--force`를 붙여서 이 차이를 다시 기록한다.
구성 검사가 통과하면 사본의 `.specify/presets/`, 에이전트 skills 디렉터리, `.specify/integrations/`, registry 변경을 검토해서 옮긴다.

## Superpowers를 올린다

Superpowers는 개발자 환경의 플러그인이라 저장소에 흔적이 없다. 올린 뒤 다음을 확인한다.

- 스킬 이름이 바뀌지 않았는가. 구현 규율 문서와 preset은 `test-driven-development`, `verification-before-completion`,
  `systematic-debugging`, `brainstorming`, `using-git-worktrees`, `subagent-driven-development`, `executing-plans`,
  `requesting-code-review`, `receiving-code-review`, `finishing-a-development-branch`를 이름으로 부른다. 이름이 바뀌면 템플릿과 구성 검사의 `DISCIPLINE_SKILLS`를 고친다.
- `brainstorming`의 끝 동작이 바뀌었는가. 이 표준의 핸드오프 규칙은 "설계 승인 뒤 `writing-plans`로 넘어간다"는 동작을 덮어쓴다.
  새 판에서도 constitution·specify로 이어지는지 확인한다. 실행 스킬은 spec-kit 산출물을 입력으로 쓰고,
  마무리는 리뷰·검증·converge 뒤로 연결하는지 확인한다. 보조 스크립트의 태스크 형식도 점검한다.
- 앱마다 새 판이 실제로 읽히는가. `node .specify/scripts/check-agent-setup.mjs`와 [12](12-agent-setup.md#3-새-세션에서-확인한다)의
  새 세션 확인을 다시 실행한다. 앱의 플러그인 목록이 바뀌면 예전에 설치한 항목이 읽히지 않을 수 있다.
- 플러그인 캐시 경로를 파일에 저장하지 않았는가. 구성 검사가 `~/.claude/plugins/cache/` 같은 경로를 찾으면 실패한다.

## 이 표준을 다시 적용한다

대상 저장소에 복사한 파일에는 `spec-workflow vX.Y.Z` 표기가 있다. 표준 판이 올라가면 다음 순서로 다시 적용한다.

1. [CHANGELOG](../CHANGELOG.md)에서 지금 판과 새 판 사이의 변경을 읽는다. MAJOR 판이면 설정 키를 고치는 일부터 한다.
2. 대상 저장소에서 작업 브랜치를 만든다.
3. `scripts/`의 파일은 그대로 다시 복사한다(대상 저장소가 고치지 않는 파일이다). 새 판에 추가된 파일도 함께 복사한다.
4. 렌더링 템플릿은 임시 디렉터리에 렌더링해서 현재 파일과 `diff -u`로 비교하고, 표준이 바뀐 부분만 옮긴다.
   PROJECT 표지를 채운 파일(constitution, 구현 규율, 운영 문서, 스킬)을 통째로 덮어쓰지 않는다.
5. preset이 바뀌었으면 위의 "preset을 고친다" 절차로 반영한다.
6. 구성 검사와 테스트를 실행하고, 표기를 새 판으로 바꾼 뒤 선형으로 반영한다.

표준의 판 규칙은 CHANGELOG 첫머리에 있다. 설정 키를 지우거나 의미를 바꾸면 MAJOR, 대상 저장소가 다시 복사해야 하는 동작 변경은 MINOR,
표기만 바뀌면 PATCH다.
