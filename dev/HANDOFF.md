# 로그온리 작업 인수인계 (2026-12-01 기준)

새 채팅에서 이 파일을 먼저 읽고 이어서 작업한다. 사용자에게는 한국어로, 짧게 답한다.


## 2026-12-02 코드 정리 (먼저 읽기)
- index.html 하나였던 앱을 `css/`·`js/` 로 나눴음. 구조·규칙·도구는 **dev/ARCHITECTURE.md**, 영역별 위치는 **dev/CODEMAP.md**.
- 수정은 이제 index.html 이 아니라 영역 파일에: `python3 dev/apply.py <저장소> 수정.js 수정.css [--to 영역]` (기본 input).
- 바꾼 뒤 `dev/compare.py` 로 기준(바꾸기 전 커밋)과 비교해서 바꾸려던 화면만 달라졌는지 확인.
- 영역 함수(루틴 목록 · 입력창 · 캘린더 · RECORD · 위젯)는 영역 파일(`js/routine.js` `js/input-base.js` `js/calendar.js` `js/record.js` `js/widget.js`)에 '기본 + 번호 감싸기'로 모아 둠. 고칠 땐 영역 파일을 고치거나 큰 번호로 `lgWrap` 추가. a.js 등에 남은 `lgOn(…)` 한 줄은 지우지 말 것. 자세한 건 ARCHITECTURE.md '꼭 지킬 것 2'.

## 1. 프로젝트

- 로그온리(LOGONLY, 개발자 이름 Oday Lab): 개인용 PWA "Routine Check"를 바탕으로 만든 안드로이드 앱(Capacitor).
- 저장소 두 개 (둘 다 candidp3 계정):
  - `logonly` = 판매용(스토어). 패키지 `com.odaylab.logonly`. 네이티브 코드는 `native/android/`.
  - `routine-check` = 개인용 PWA. 사용자 본인이 매일 씀.
- 두 저장소 모두 단일 파일 `index.html` 구조. 기능 수정은 패치 JS/CSS를 `</script>`, `</style>` 바로 앞에 덧붙이는 방식(`dev/apply.py`).

## 2. 일정

- 비공개 테스트: Play 개인 계정, 테스터 12명 × 14일, 12/12 전후 시작.
- 정식 출시: 2026-12-30.
- 테스트 전 개발(기록 방식 통일, 일정 캘린더 2, 위젯 전체, 입력창 다듬기)은 거의 끝남. 지금은 사용자가 화면을 하나씩 보며 고칠 점을 보내는 단계.
- 그다음: 출시용 AAB, 스토어 문구·이미지, 개인정보처리방침, 데이터 보안·건강 앱 신고, 비공개 테스트 등록.
- 출시 후: 사용자 유형 온보딩(캐릭터), 통합 위젯, 퀵로그·데일리케어 '자세히 쓰기', 퀵로그 타이머 알림바.

## 3. 꼭 지킬 규칙

- 고친 내용은 두 저장소 모두에 반영한다. 단, 네이티브(위젯·알림 등)나 스토어 전용 기능은 logonly에만.
- 커밋·푸시는 Claude가 직접 한다. 푸시할 때마다 서비스워커 버전을 올린다:
  - `logonly/sw.js` → `rc-store-vNNN` (현재 v171)
  - `routine-check/sw.js` → `routine-check-v6-NNN` (현재 v6-186)
- 사용자에게 "사이트 데이터 삭제"를 하라고 절대 말하지 않는다.
- 개인 데이터·기능을 임의로 바꾸지 않는다. 데이터 안전이 최우선(기존 기록과 항상 호환).
- 압박 없는 앱(달성 강요·빨간 경고 없음). 알림은 기본 꺼짐.
- 사용자가 "적용하지 말고 / 설명만"이라고 하면 설명만 한다.
- 개발자용 설명은 빼고, 앱 안 안내 문구는 아주 짧게.
- 팝업(기록 입력 창 등)은 아래에서 올라오는 시트가 아니라 화면 가운데.
- 글씨 크기·간격·버튼 크기를 통일, 불필요하게 큰 버튼 금지, 가능하면 한 줄에 칸 2개.
- 효율적으로: 빌드는 묶어서, 결정은 단계당 한 번만 묻기, 큰 시각 변경만 시안 보여주기.
- 테스트용 백업 파일(사용자 개인 데이터)은 저장소에 절대 커밋하지 않고, 작업이 끝나면 지운다.

## 4. 작업 방법

```bash
# 클론 (두 저장소를 같은 폴더 아래에)
git clone https://github.com/candidp3/logonly && git clone https://github.com/candidp3/routine-check
# 패치 적용: python3 logonly/dev/apply.py <index.html> <patch.js|-> [patch.css]
# 문법 검사: bash logonly/dev/check.sh <index.html>
# 로컬 서버: bash logonly/dev/srv.sh   (8771=logonly, 8772=routine-check)
# 화면 전체 점검: BK=/path/backup.json python3 logonly/dev/smoke.py
# 루틴 편집 창 상태별 캡처: BK=... python3 logonly/dev/ed2.py 8771 tag
```
- 브라우저 테스트는 Playwright + `/usr/bin/google-chrome`. 사용자 백업 JSON의 `localStorage`를 init script로 넣어 실제 데이터로 확인한다. 백업 파일이 없으면 사용자에게 테스트용으로 첨부를 부탁한다.
- 래퍼 패턴: `const o=fn; fn=function(){...; return o.apply(this,arguments)}`.
- routine-check에서는 패치가 DOM보다 먼저 실행될 수 있으니 DOMContentLoaded 대비를 넣는다.
- 안드로이드 빌드: logonly에 푸시하면 GitHub Actions(`android.yml`)가 테스트 APK를 만든다.
  ```bash
  id=$(gh run list --limit 1 --json databaseId -q '.[0].databaseId'); gh run watch $id --exit-status
  # 실패 시: gh run view $id --log-failed
  ```
  APK: https://github.com/candidp3/logonly/releases/download/android-test/logonly-test.apk
- 커밋 메시지 끝에 Co-Authored-By 줄을 붙인다(시스템 안내를 따름).

## 5. 주요 코드 위치 (index.html)

- 루틴 종류 `rType`: `free`=메모, `time`, `count`, `numeric`, `mood`.
- 기록 방식 선택: `RMS` 상태, `rmHtml` / `rmRender` / `rmPick` / `rmSub` / `rmAllowed` / `RM_S`. 편집 창 클래스 `ufNameRow`, `ufTypeBox`, `ufLabel`, `edRow2`, `edRow3`, `edG`.
- 기록 틀(템플릿): `tplGet(rid)`, `tplSet(rid, t|null)`, `tplParse`, `tplCompose`, `tplRender`, `tplEdit`.
  - 칸 종류: `pick | text | multi | people | time | bar`.
- **메모 세부(최신, patch_bx/by/ca)**
  - 태그 기록(`tag`), 항목별 기록(`item`), 자유 기록(`free`). 함께 적기: 언제·어디서·누구랑.
  - 새 방식의 틀은 `m:1` 표시가 있고 `mk`(종류), `mw`, `mp`, `mh`(함께 적기 켜짐)를 가짐. 관련 함수: `mtInfer`, `mtFields`, `mtFormat`.
  - 저장 모양: `메모 with 누구 · 누구 | 장소 | 19:00`. `m:1` 틀은 자체 parse/compose를 씀.
  - 입력 창은 식사 창처럼: 이름표는 위, 칸 높이 38, 언제와 어디서는 한 줄(`.tplCompact`, `.tplHalf`).
  - 루틴 목록(`lifeMetaHTML`)과 캘린더(`.mtCal`)는 식사처럼 왼쪽 "메모 with 누구", 오른쪽 "장소 | 시간".
  - 기록 틀 창(`tplEdit`)도 같은 선택 화면. 예전 고급 편집기는 "칸 직접 고치기"(`tplEditAdvanced`).
- 입력 시트 꾸밈: patch_bp(`.ipHd`, `fold()`, `.ipMore`).
- 캘린더: `renderCalendarDetail`, `buildCalendarDayRecord`, `calendarMealSummary`. 구글 캘린더 연동은 `window.LogonlyCal` 프록시.
- 취미(HOBBY) 메뉴: patch_hb2(감상/활동 묶음, `hobbyWorks_v1`).
- 위젯(네이티브): `WidgetKit.java`, `WidgetKit2.java`, 각 Provider와 Service, `WidgetConfigActivity`, `WidgetInputActivity`.
  - RemoteViews에서는 그냥 `<View>`를 쓰면 안 되고 `FrameLayout`을 써야 한다.
  - 위젯 높이는 고정: 2×1은 0.75, 4×1과 2×2는 0.85, 달력은 0.94.

- **입력창 통일 (patch '입력창 통일 2026-12-01')**: 일상 루틴 창이 기준. 일상루틴·프리타임·퀵로그·데일리케어가 같은 칸을 쓰고, 특성별 칸만 더함(예: 데일리케어 색).
  - 숫자 세부 이름: 수치 기록(once) · 누적 기록(add, count) · 단계 기록(level). `RM_S` 배열을 그 자리에서 바꿈.
  - 누적 기록: 루틴 `r.quick`(빠른 버튼, `qbEd` 칩 편집기). 기록 창은 누적 합계 + 빠른 버튼 + 직접 더하기, 저장은 예전처럼 합계(`value`).
  - 목록 표시(`lifeMetaHTML` 맨 바깥): 목표 T u → 기록 v / T u, 누적은 누적 v / T u, 시간은 기록 1시간 / 7시간.
  - 시작~끝: 루틴 `r.rsl`/`r.rel`(시작·끝 이름). 기록 창은 `rmRangeOpen(title,init,cb,{sl,el,goal,noDel})` 하나, 데일리케어 수면 직접 기록도 이 창.
  - 메모 틀 추가 칸: 필드에 `x:1`, 저장 모양 `… | 칸 이름: 값`. 칸 직접 고치기 창(`tplEdRender` 새로 씀) = 기본 칸(세부·함께 적기) + 추가 칸.
  - 창 안 드롭박스는 자동으로 `enhanceSubSelect`(시간대 드롭박스 모양).
- 입력창 통일 2: 목표 문구는 `goalLine(kind,v,t,u)` 하나(일상 루틴 목록 + 프리타임·퀵로그 캡슐). 데일리케어 카드는 예전 모양 그대로(사용자 요청). 숫자·단계는 기록 후 눌러도 기록 창 바로(맨 위 지금 기록). 시작~끝 기록 창은 기록 창(`routineInputSheet`, mode 'range'). 누적 기록은 시간대를 칩으로 여러 개 고름(첫째 = `r.block`, 나머지 = `r.alsoBlocks`, 다른 시간대에 복사본 줄). 칸 종류는 태그·메모·시간(선택은 예전 칸만), 추가 칸 표시는 ' | '로 구분, 누구랑은 입력 칸·표시 모두 늘 맨 끝(`whoLast`, 저장된 틀도 열 때 순서 맞춤), 칸 직접 고치기에 보이는 모양 미리보기. 메모 틀 기본 칸도 순서 바꾸기(라벨로 저장·읽기라 순서 무관), 추가 칸 표시는 '칸 이름 값'.
- 2026-12-02: 일상 루틴은 시작~끝(시간)·누적 기록(숫자)을 새로 고르지 않음(기존 항목은 그대로 열림, 데일리케어는 그대로). 입력칸 바탕 `--rc-bg2`=`--rc-soft`(테마 색). 폰 아래 바 높이는 앱(`LogonlyUi.navInset()`, `__lgNav(px)`)이 알려 주고 CSS `--navb`로 아래쪽 편집 창을 바 위로 올림.
- 다시 눌렀을 때 창(`showRoutineActionSheet` 맨 바깥 `tidy`): 아래 한 줄 [삭제(빨간 글자)] [취소] [큰 버튼], 다른 할 일은 큰 버튼 위 작은 글자 '고치기 ›'. 체크 해제·지우기→삭제, 닫기→취소. 창 버튼 높이 42로 통일. 단계 기록(일상 루틴)은 다시 누르면 마지막 기록 고치기(추가 없음), 목록 표시는 '보통 · 좋음'(기록 글자 없음). 일상 루틴은 훈련 타이머도 새로 고르지 않음. 폰 아래 바 높이는 내비게이션 바·작업 표시줄·제스처 영역 중 가장 큰 값.
- 다시 눌렀을 때 창 v2(메모·시간 등, 수치·단계는 기록 창 바로): 1줄 값 / 2줄 [수정] / 3줄 추가(시간은 타이머 이어서)·삭제(빨강) / 4줄 닫기, 모두 가운데. 삭제는 `askDel`로 늘 한 번 확인(안쪽 확인은 `__noAsk`로 건너뜀), 퀵로그 `deleteOneOffLog`도 확인. 시간 목록 표시는 목표 30분 / 기록 20분. 수치 기록 창 빠른 버튼(±) 숨김. 식사 기록에 넣기는 메모 세부 태그 기록일 때만(이미 켠 항목은 보임).
- 다시 눌렀을 때 창 모양(u5·u6 tidy)은 `window.__reTap`(오늘 기록 있는 일상 루틴을 누를 때만)일 때만 적용 — 처음 기록 창·퀵로그·데일리케어 창은 예전 모양(사용자: 시키지 않은 곳을 바꾸지 말 것). 태그 기록 메모는 '추가' 없음. '기록 추가' 안내 문구(예: 영화 제목) 없앰.
- 식사 루틴 + 메모 틀: 언제·어디서 = 식사시간·식사장소(`mealTime`, `place`), 메모 글에는 안 넣음.

## 6. 다음 할 일

- 입력창 통일 1차 반영. 사용자 확인 후 특성별 칸 추가(데일리케어 색 등), 데일리케어 카드·퀵로그 목표 표시 통일 여부 확인.
- 미정: RECORD 화면에서 기록 틀 기록을 어떻게 보여줄지(사용자가 생각해 보기로 함).
- 피드백 라운드가 끝나면 출시 준비(2장 일정 참고).
