# 훈련 기록 양식 (⑨ 기록 추가 · ⑩ 양식 편집) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 훈련 기록 항목에서 분류별 기록 양식(근력 · 유산소 · 인터벌 · 요가·스트레칭 · 프리다이빙)으로 기록을 남기고, 양식을 고치거나 새로 만들 수 있게 한다.

**Architecture:** 새 파일 `js/trainlog.js`에 기록 저장(`trainLogs_v1`) · 양식 정의(`trainForms_v1`) · 기록 창(⑨) · 양식 편집 창(⑩)을 둔다. 기본 양식 4개도 '칸 목록' 데이터로 정의해서 한 가지 그리는 코드로 모두 그린다. 프리다이빙 양식은 지금 쓰는 `openStManual`(staticLogs_v1)을 그대로 연다. 항목 연결 · 완료 표시는 `lgWrapAny`로 기존 함수에 덧붙인다(`handleRoutineRowTap`은 감싸지 않고 click capture를 쓴다).

**Tech Stack:** 순수 JS · localStorage · 기존 앱 창 클래스(routineActionOverlay, routineInputCard, edF, lifeField, routineInputActions) · 검사는 Playwright 스크립트(`/tmp/sh.py`, `/tmp/rt.py`, `/tmp/realcmp3.py`, `/tmp/fpall2.py`).

**Spec:** 시안 `로그온리 시안 · 누적 기록 · 훈련 타이머` (https://claude.ai/artifact/4tzNitmXWncxHAcAJVxkao) — ⑨ 기록 양식(`RecordForms.dc.html`), ⑩ 양식 편집(`FormEdit.dc.html`), ① 항목 편집(`Main.dc.html`), ⑦ 프리셋 편집(이미 v218에 '기록 양식' 칸 있음).

## Global Constraints

- 모든 변경은 두 저장소에: logonly(`review-center` 브랜치) · routine-check. `js/trainlog.js` · `css/input.css` · `js/train.js`는 두 저장소 똑같이 복사. `index.html` · `sw.js`에 `js/trainlog.js` 추가(두 저장소).
- 서비스워커 캐시 버전을 바꿀 때마다 올림(logonly `rc-store-vNNN`, routine-check `routine-check-v6-NNN`).
- 분류 순서는 프리셋과 같게: 근력 · 유산소 · 인터벌 · 요가 · 스트레칭 · 프리다이빙 (+ 내 양식).
- 프리다이빙 양식 = 지금 양식 그대로(훈련 / 다이빙, staticLogs_v1에 저장). 바꾸지 않음.
- 기존 화면 · 기능은 승인 없이 바꾸지 않음. 데일리케어에는 훈련 기록 없음.
- 실제 백업(`/home/claude/backup_real.json`)은 출력 · 커밋 금지. 건수와 같음/다름만.
- 실행하지 않은 검사를 통과로 적지 않음.
- 검수 기능은 출시 APK에 넣지 않음(`dev/review`만).

## 저장 모양 (시안 그대로)

| 양식 | 칸 | 저장 모양(한 줄 요약) |
|---|---|---|
| 근력 | 종목(선택 · ＋) · 세트마다 무게 kg · 횟수 · ＋세트 · ＋종목 · 메모 | `스쿼트 · 3세트 · 45kg × 10` (마지막 세트 기준, 종목이 여럿이면 `스쿼트 3세트 · 벤치프레스 2세트`) |
| 유산소 | 종류 · 거리 km · 시간 · 페이스(자동) · 메모 | `러닝 5.2km · 31분 · 5'58"/km` |
| 인터벌 | 프리셋 · 세트 · 총 시간 · 메모 | `타바타 · 8세트 · 4분` |
| 요가 · 스트레칭 | 종류 · 시간 · 느낌 1~5 · 메모 | `요가 40분 · 좋음` (느낌 1 힘듦 · 2 조금 힘듦 · 3 보통 · 4 좋음 · 5 아주 좋음) |
| 프리다이빙 | 지금 양식 | 지금 요약 그대로 |

## Review Focus

1. 아무것도 안 적고 저장 → 저장하지 않고 "기록할 내용을 적어 주세요" 안내.
2. 소수 · 쉼표 입력(`5,2` km, `42.5` kg) → 5.2 / 42.5로 저장.
3. 기록이 쓰던 프리셋 · 양식을 나중에 지움 → 지난 기록은 저장 때 이름(스냅숏)으로 그대로 보임.
4. 날짜 버튼으로 다른 날 기록 → 그 날짜에 저장되고 오늘로 돌아옴.
5. 일상 루틴 훈련 항목(하루 1개) → 다시 누르면 그날 기록 고치기, 프리타임 · 퀵로그는 여러 개 + 추가.

---

### Task 1: 저장 · 양식 정의 · 요약

**Files:**
- Create: `js/trainlog.js`
- Modify: `index.html`, `sw.js` (두 저장소)
- Test: `/tmp/tl1.js` (sh.py로 실행)

**Interfaces:**
- Produces:
  - `lgTrainLog.forms() -> {list:Form[]}` · `lgTrainLog.saveForms(v)`; `Form={id,name,cat,builtin,fields:Field[]}`; `Field={key,label,type:'number'|'time'|'select'|'tag'|'free',unit?,options?:string[],repeat?:bool,multi?:bool}`
  - 기본 양식 id: `f_strength` · `f_cardio` · `f_interval` · `f_yoga` · `f_dive`(칸 없음 → openStManual)
  - `lgTrainLog.get(k:string, itemKey:string) -> Rec[]` · `lgTrainLog.set(k, itemKey, Rec[])` · `lgTrainLog.all() -> {[date]:Rec[]}`; `itemKey='rt:<routineId>'|'ql:<defId>'`; `Rec={id,itemKey,formId,formName,cat,presetId?,presetName?,data:object,at:ISO,src:'manual'|'timer'}`
  - `lgTrainLog.summary(rec) -> string` (위 표의 저장 모양)
  - `lgTrainLog.formFor(itemKey) -> Form` (항목의 기본 프리셋 → 프리셋 form → 분류 기본 양식)
- [ ] Step 1: 테스트 — 기본 양식 5개 · 칸 이름이 시안과 같음, `summary`가 표의 4가지 예시를 그대로 만들어 냄(근력 `스쿼트 · 3세트 · 45kg × 10`, 유산소 5.2km·31분 → `5'58"/km`, 인터벌, 요가 느낌 4 → `좋음`), `set` 후 `get` 왕복, 쉼표 소수 `5,2` → 5.2.
- [ ] Step 2: 실패 확인 (`lgTrainLog` 없음).
- [ ] Step 3: 구현. 페이스 = 시간(초) ÷ 거리(km), `m'ss"/km`. 저장 키 `trainLogs_v1`, `trainForms_v1`(처음 읽을 때 기본 양식 심기, 앱 여는 것만으로는 쓰지 않음).
- [ ] Step 4: 통과 확인 + s105.
- [ ] Step 5: 커밋.

### Task 2: ⑨ 기록 추가 창

**Files:** Modify `js/trainlog.js`, `css/input.css` · Test `/tmp/tl2.js`

**Interfaces:**
- Consumes: Task 1 전부, `lgTrain.all()`(프리셋 목록)
- Produces: `lgTrainLog.open(itemKey:string, {dateKey?, idx?, formId?, prefill?:object})` — idx 있으면 고치기. `prefill`은 진행 화면(⑧)이 세트 · 시간 채울 때 씀.
- [ ] Step 1: 테스트 — 창 맨 위 분류 캡슐 6개(근력 · 유산소 · 인터벌 · 요가 · 스트레칭 · 프리다이빙 · ＋ 내 양식) · 근력: 종목 버튼 + '＋', 세트 표 3열(세트 · 무게 kg · 횟수), '＋ 세트'가 줄 하나 더(이전 줄 값 복사), '＋ 종목'이 종목 묶음 하나 더 · 유산소 페이스 자동 표시 · 인터벌 프리셋 고르기 = 인터벌 프리셋 목록 · 요가 느낌 1~5 버튼 · 프리다이빙 캡슐 → `openStManual` 열림 · 빈 저장 거부 · 저장하면 `get`에 1건, 다시 열어 고치기 · '양식 편집 ›' 링크.
- [ ] Step 2: 실패 확인.
- [ ] Step 3: 구현. 창 머리줄은 다른 기록 창과 같게(제목 = 항목 이름 + 날짜 캡슐 `오늘 · 12/3 목`), 입력칸은 `edF` 모양, 버튼 취소/저장. 종목 · 종류 선택지는 양식 options + 지난 기록에 쓴 값.
- [ ] Step 4: 통과 + 스크린샷 확인(390폭) + s105.
- [ ] Step 5: 커밋.

### Task 3: 항목 연결 · 완료 표시 · 다시 누르기

**Files:** Modify `js/trainlog.js` · Test `/tmp/tl3.js`

**Interfaces:**
- Consumes: `lgTrainLog.open`, `lgTrainLog.get`, 항목 `trCat`/`trPreset`(v218), `lgReSheet`, `lgPickDate` 흐름(날짜 버튼)
- [ ] Step 1: 테스트 — 프리다이빙이 아닌 훈련 항목을 처음 누르면 시트 `[훈련 시작] [기록 추가] [닫기]`(훈련 시작 = 프리셋 목록, ⑧ 전까지), 기록 추가 → ⑨ · 저장 후 항목이 한 것으로 표시(일상 루틴 · 프리타임 체크, 퀵로그 버튼) · 다시 누르기: 일상 루틴은 기록 상자 하나 → 고치기, 프리타임 · 퀵로그는 기록 상자들 · 추가 · 기록 삭제 · 닫기(`lgReSheet`) · 프리다이빙 분류 항목은 지금 흐름 그대로 · 날짜 버튼 다른 날 저장.
- [ ] Step 2: 실패 확인.
- [ ] Step 3: 구현. 완료 표시는 `ltSync`의 static 분기(b.js 4905 `stSessions(k).length`)에 `lgTrainLog.get(k,'rt:'+id).length`를 더해 주는 덧붙이기. 퀵로그는 기존 static 버튼 완료 판단에 같은 값 더하기. 항목 누르기 가로채기는 click capture(`handleRoutineRowTap`/`openOneOffQuick` onclick 파싱).
- [ ] Step 4: 통과 + s105 + 실제 백업 비교(같음).
- [ ] Step 5: 커밋.

### Task 4: 최근 7일 · 달력 · HOBBY에 보이기

**Files:** Modify `js/trainlog.js`, `js/freetime.js`(최근 7일 행) · Test `/tmp/tl4.js`

- [ ] Step 1: 테스트 — 프리타임 · 퀵로그 최근 7일에 기록마다 한 줄(왼쪽 저장 모양, 오른쪽 기록 시각) · 달력 날짜 상세에 같은 줄 · 프리타임 훈련 항목이 취미에 연결돼 있으면 HOBBY 기록에 한 줄.
- [ ] Step 2: 실패 확인. Step 3: 구현(`lgRecentRows`, 달력 상세 렌더 덧붙이기, HOBBY `entries`는 b.js 패치 스크립트 `patches/p1222_trainlog.py`로 두 저장소에).
- [ ] Step 4: 통과 + 화면 구성 비교(`fpall2.py`) 차이 확인. Step 5: 커밋.

### Task 5: ⑩ 양식 편집 · 내 양식

**Files:** Modify `js/trainlog.js`, `css/input.css` · Test `/tmp/tl5.js`

**Interfaces:** Produces `lgTrainLog.editForm(formId|'')`

- [ ] Step 1: 테스트 — 양식 이름 · 분류 · 칸 목록(≡ 끌어서 순서 바꾸기, 눌러서 고치기) · '＋ 칸 추가' · 칸 종류 5가지(숫자 · 시간 · 선택 · 태그 · 자유), 숫자는 단위 칸 · '세트마다 반복' 켜기/끄기 · 아래 '저장 모양' 미리보기 · 기본 양식도 고쳐짐 · '＋ 내 양식'으로 새 양식 → ⑨ 캡슐에 나옴 · 칸을 지워도 지난 기록 요약은 그대로.
- [ ] Step 2: 실패 확인. Step 3: 구현(끌기는 pointer 이벤트, 메모 틀 편집 창과 같은 규칙 · 모양). Step 4: 통과 + 스크린샷. Step 5: 커밋.

### Task 6: 검수센터 · 두 저장소 · 마무리 확인

**Files:** Modify `dev/review/index.html`(앱 화면에 '훈련 기록 추가' · '양식 편집' 칸), `dev/review/fixes.json` · routine-check 복사

- [ ] Step 1: 검수센터 앱 화면에 두 칸 추가, 로컬에서 열어 확인.
- [ ] Step 2: 전체 검사 — s105 · 실제 백업 비교 · 화면 구성 비교 · 위 Review Focus 5개.
- [ ] Step 3: 다른 에이전트 검토(시안 ⑨⑩과 결과 화면 비교) → 지적 사항 고침.
- [ ] Step 4: routine-check 복사 · 커밋, logonly `review-center` 푸시, 검수센터 업데이트. main · APK는 사용자 확인 후.
