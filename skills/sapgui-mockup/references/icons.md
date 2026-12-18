# 자주 쓰는 아이콘 이름

이름 체계는 SAP GUI 아이콘 글꼴 대응표를 따른다. `f_` 는 시스템 기능, `b_` 는 버튼, `s_` 는 상태 아이콘이고, 접두어 없는 6자 이름(`delive`, `attach`)도 많다. 전체 1,289개 중 없는 이름을 쓰면 렌더 점검이 "알 수 없는 아이콘 이름"으로 알려 준다.

찾을 때는 `scripts/find_icon.py <검색어> --png <미리보기.png> --scale 3` 을 쓴다. 네 가지로 찾는다.

- 이름 일부: `book`, `tl_`
- 뜻 별칭: 출하, truck, 전기, 역분개, excel, 승인, 신호등 (스크립트 `ALIAS`)
- ABAP 아이콘 상수: `ICON_EXPAND_ALL`, `icon_collapse` (스크립트 `ICON_CONST`). 실제 프로그램 소스의 아이콘을 시안에 옮길 때 쓴다
- 리소스 설명: `expandieren`, `Storno`, `Lieferung` (SAPGUI-Icons 대응표의 독일어 ShortText, `scripts/icon_texts.json`)

결과 줄 끝에 상수 이름과 리소스 설명이 붙는다. 이름이 그럴듯해도 설명이 다른 뜻이면 쓰지 않는다. 예: `b_book` 은 책 모양이지만 설명이 "Verwendungsnachweis"(사용처 목록)이고, `b_sumi` 는 "Weiterleiten"(전달)이다. 두 아이콘의 짝을 비교할 때는 `--exact` 로 이름이 정확히 같은 것만 그린다.

## 애플리케이션 툴바, ALV 사용자 버튼

| 용도 | 이름 | ABAP 상수 |
|---|---|---|
| 실행 | `b_exec` | ICON_EXECUTE_OBJECT |
| 변형 | `b_vari` | ICON_VARIANTS |
| 저장 | `f_save` | ICON_SYSTEM_SAVE |
| 새로 고침 | `b_refr` | ICON_REFRESH |
| 내보내기 / 가져오기 | `b_down` / `b_uplo` | ICON_EXPORT / ICON_IMPORT |
| 생성 / 변경 / 조회 | `b_crea` / `b_chng` / `b_disp` | ICON_CREATE / ICON_CHANGE / ICON_DISPLAY |
| 삭제 | `b_dele` | ICON_DELETE |
| 전기, 기표 | `b_exec` 또는 `f_save` (전기 전용 아이콘은 없다). `b_book` 은 사용처 목록, `b_post` 는 HR 직위라 쓰지 않는다 | |
| 역분개, 취소 전표 | `b_reve` | ICON_STORNO |
| 이력 | `b_rkhi` (History), 또는 실제 프로그램처럼 `b_list` | ICON_HISTORY / ICON_LIST |
| 로그, 처리 결과 | `protok` | ICON_PROTOCOL |
| 승인 / 반려 | `b_okay` / `b_canc` | ICON_OKAY / ICON_CANCEL |
| 점검 | `b_chck` | ICON_CHECK |
| 계층 / 리스트 | `b_tree` / `b_list` | ICON_TREE / ICON_LIST |
| 전체 펼치기 / 전체 접기 | `b_aexp` / `b_acom` (엔진 기본값) | ICON_EXPAND_ALL / ICON_COLLAPSE_ALL |
| 행 펼치기 / 접기 ("+/-" 열) | `b_expa` / `b_cols` (엔진 기본값) | ICON_EXPAND / ICON_COLLAPSE |
| 출하, 배송, 납품 | `delive` (트럭) | ICON_DELIVERY |
| 엑셀 파일 | `x__xls` | ICON_XLS |
| 정보 | `b_info` | ICON_INFORMATION |
| 메일 | `t_mail` | ICON_MAIL |
| 복사 | `b_copy` | ICON_COPY_OBJECT |
| 인쇄 | `b_prnt` | ICON_PRINT |

`b_nlev` / `b_plev` 는 "다음 / 이전 계층 단계" 아이콘이라 전체 펼치기·접기에 쓰지 않는다. `b_coll` 은 왼쪽 삼각형(Quartz 뒤로 단추)이다.

## ALV 표준 툴바 (엔진이 자동으로 넣음)

S4H Quartz ALV 실측 순서: `b_detl` 상세 | `b_srtu` / `b_srtd` 정렬, `b_srch` / `b_sere` 찾기, `b_filt` 필터▾, (숫자 열이 있으면) `b_summ` 합계▾, `b_sump` 소계 | `b_prnt` 인쇄, `b_layt` 보기▾, `b_down` 내보내기▾ | `b_list` 레이아웃▾ | `b_info` 정보

## 팝업

| 용도 | 이름 | ABAP 상수 |
|---|---|---|
| 확인 팝업 물음표 | `m_ques` (엔진 기본값) | ICON_MESSAGE_QUESTION |
| 경고 / 오류 / 정보 | `m_warn` / `m_erro` / `m_info` | ICON_MESSAGE_WARNING / ERROR / INFORMATION |
| 계속 / 취소 단추 | `f_okay` / `f_canc` (엔진이 넣음) | |

## 상태

| 용도 | 이름 | ABAP 상수 |
|---|---|---|
| 신호등 초록 / 노랑 / 빨강 (넓은 아이콘) | `s_tl_g` / `s_tl_y` / `s_tl_r` | ICON_GREEN_LIGHT / YELLOW / RED |
| LED 초록 / 노랑 / 빨강 / 회색 | `s_ledg` / `s_ledy` / `s_ledr` / `s_ledi` | ICON_LED_GREEN / YELLOW / RED / INACTIVE |
| 성공 체크 (상태 메시지) | `s_okay` | ICON_CHECKED |
| 실패 | `s_erro` | ICON_FAILURE |
| 합계 기호 | `b_summ` | ICON_SUM |

## 시스템 툴바 (Signature, 엔진이 자동으로 넣음)

`f_okay` 확인, `f_save` 저장, `f_back` 뒤로, `f_endt` 종료, `f_canc` 취소, `f_prnt` 인쇄, `f_sefi` / `f_seem` 찾기, `f_fstp` `f_prvp` `f_nxtp` `f_lstp` 페이지, `f_mocr` 새 세션, `f_mosh` 바로 가기, `f_help` 도움말, `f_sett` 레이아웃 설정

## 입력 필드 부속

| 용도 | 이름 |
|---|---|
| 검색 도움말(F4) | `f_inpv` |
| 다중 선택 | `b_arri` |
| SAP 로고 | `SAPLogo` (머리 막대, 엔진이 처리) |

## 주의

- ABAP 상수와 글꼴 이름의 대응은 리소스 설명의 뜻으로 맞춘 것이다. SAP 가 준 대응표가 아니다.
- Quartz 와 Horizon 은 한 조각 아이콘을 `SAPGUI-Belize-Icons` 글꼴로 그린다. 여러 조각(겹쳐 그리는) 아이콘은 Belize 글꼴에서 겹침 글리프가 다른 그림이라, 엔진이 자동으로 `SAPGUI-icons` 글꼴로 바꿔 그린다. 신호등 `s_tl_*` 도 이 방식으로 어느 테마에서나 정상이다.
- 이름만 맞고 모양이 엉뚱한 경우는 렌더 점검이 잡지 못한다. 새 아이콘을 쓸 때는 `find_icon.py <이름> --png` 미리보기에서 두 테마 모양을 확인한다.
- 회색(`#666666`) 부분은 Quartz 에서 파란 단색(`#0854A0`), Horizon 에서 `#0064D9` 로 칠해지고, 초록 체크나 빨간 X 같은 의미색은 그대로 남는다.
- Horizon 의 버튼(툴바, ALV 툴바, 하단 버튼, 다중 선택 단추) 아이콘은 여러 조각 아이콘이라도 `SAPGUI-Belize-Icons` 의 첫 조각 글리프 하나만 `#0064D9` 로 그린다. 8.10 의 Belize 글꼴에서 첫 조각이 실제 Horizon 화면과 같은 선 그림이다 (상세 = 체크 돋보기, 로컬 파일 = 상자와 화살표, 정보 = 네모 안 i). 표 안과 메시지 줄 아이콘은 여러 조각 그대로 그리고 의미색만 Horizon 색으로 바꾼다 (초록 `#256F3A` 실측, 빨강 `#AA0808`, 노랑 `#E76500`). `sapgui-kit.js` 가 조각마다 원래 색을 `data-c` 로 달아 두어 테마 CSS 가 바꿀 수 있다.
