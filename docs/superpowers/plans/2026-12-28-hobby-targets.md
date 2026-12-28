# 취미 · 대상 연결 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 프리타임 항목 → 취미(하나) → 대상(하고 싶은 · 진행 중 · 완료) 구조로 기록을 모으고, 유형별 누적 · 통일된 취미 상세 화면을 만든다.

**Architecture:** 새 파일 `js/hobby2.js`(window.lgHobby). 기록은 지금 자리에 그대로 두고 읽기만 한다. 시간 기록(세션)은 세션 안 `work` 칸이 연결(이미 세션 id로 고정), 나머지 유형은 `hobbyRecTargets_v1`에 기록 서명(내용 · 시각 기반, 순서 번호 아님) → 대상. 서명이 바뀌면(내용 수정 · 날짜 이동) 다시 붙이기(re-anchor). 대상은 `hobbyTargets_v1`, 책 취미의 대상은 `books_v1`을 그대로 읽는다.

**Spec:** 채팅 2026-12-28 사용자 규칙 1~14 + 승인 조건 3가지 + 질문 답(쉬는 중→진행 중, 퀵로그는 최근 기록에만, 책 상태 동기화).

## Global Constraints
- 기존 저장 키 값은 바꾸지 않음(책 상태 변경 · 세션 work 지정 · 새 책 추가처럼 사용자가 한 동작만 예외). 불러오기만으로는 아무것도 쓰지 않음.
- 다른 메뉴 · 전체 디자인 그대로, 새 입력칸은 기존 스타일 재사용.
- 두 저장소(logonly review-center, routine-check) 같게. sw 캐시 올림.

## Review Focus
1. 독서 기록 50건과 프리타임 시간 기록이 두 번 합산되지 않음(세션 하나만 셈).
2. 기록 중간 추가 · 날짜 이동 · 내용 수정 후에도 연결이 다른 기록으로 옮겨가지 않음.
3. 같은 내용 기록이 하루에 여러 개(메모 같은 글 두 번).
4. 구간이 자정을 넘김(23:30~01:10 = 100분).
5. 백업 · 복원에 hobbyTargets_v1, hobbyRecTargets_v1 포함.

## Interfaces (lgHobby)
- `targets(hid) -> [{id,name,status:'want'|'doing'|'done',book?}]` (책 취미: id `b:<bookId>`)
- `addTarget(hid,name,status) -> id`, `setStatus(hid,tid,status)`
- `recs(h) -> [{sig,k,rid,kind,min,val,unit,level,start,end,txt,at,tg}]` kind: check|num|mood|time|range|memo|train|ql
- `setTarget(rec,tid)`, `acc(recs) -> {count,last,units:{u:sum},min,moods:[{rid,name,last,avg}],memos:[]}`
- `workList(rid)` (타이머 · 기록창 대상 칩용), `chipRow(...)`, `pickSheet(...)`

## Tasks
### Task 1: 저장 · 대상 · 기록 모으기 · 누적 계산 (+ 이전)
- 테스트 hb1: 체크 횟수/마지막 날, 수치 단위별 합, 단계 최근/평균, 시간 분 합, 구간 자정 넘김 100분, 메모 누적 없음, 독서 두 번 합산 없음, 쉬는 중→진행 중, 책 상태 매핑, 불러오기만으로 저장 없음.
### Task 2: 연결 · 서명 다시 붙이기 · 자동 진행 중
- 테스트 hb2: 기록 중간 추가 · 날짜 이동 · 내용 수정 후 연결 유지, 같은 글 두 개, 메모 연결은 상태 안 바꿈, 하고 싶은→진행 중, 책 상태 동기화.
### Task 3: 기록창 대상 칩 · 검색 선택창 · 새 대상
- 테스트 hb3: 칩은 진행 중 + 최근 기록 대상만, 나머지는 검색 선택창, 새 대상 추가, 시간/구간/메모/수치 기록창 + 기록 고치기 창에서 대상 바꾸기, 안 고르면 취미에만.
### Task 4: 취미 상세 화면 통일
- 테스트 hb4: 위 이번 주 · 전체 요약, 가운데 상태별 대상, 아래 최근 기록(구간은 원래 시각, 퀵로그 포함), 기록 누르면 대상 바꾸기.
### Task 5: 백업 · 복원 확인, 검수센터, 두 저장소, 전체 검사(s105 · 실제 백업 비교 · 예전 테스트)
