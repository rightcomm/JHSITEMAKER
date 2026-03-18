# 제품 목표 요약

- 현재 정적 HTML/CSS/JS 기반 사이트 구조를 유지하면서, 공개 사이트와 관리자 에디터를 상용급 홈페이지 빌더 방향으로 확장한다.
- 공개 화면은 밝고 따뜻한 베이지톤, 정돈된 여백, 부드러운 카드 UI, 모바일 친화적인 레이아웃으로 개선한다.
- 에디터는 페이지, 섹션, 오브젝트, 스타일, 효과, 인터랙션을 각각 독립적으로 다루는 구조로 재정리한다.
- 기존 `index.html`, `gallery.html`, `diary.html`, `calendar.html`, `admin.html` 구조는 유지하고, 신규 페이지는 `page.html?slug=...`를 유지한다.

# 핵심 버그 수정 명세

## 섹션 공개/비공개 토글 독립성

- 문제: 특정 섹션의 공개/비공개 상태를 변경할 때 다른 섹션 상태에 영향이 전파되는 공유 상태 버그가 발생할 수 있다.
- 원칙: 섹션 가시성은 반드시 섹션 단위의 독립 필드로 저장한다.
- 저장 위치:
  - `page.sections[].visible`
  - 향후 게시 워크플로우 확장을 위해 `page.sections[].publishState` 추가 권장
- 필드 정의:

```js
{
  id: "section-home-hero",
  name: "Hero",
  visible: true,
  draftVisible: true,
  publishState: "published", // draft | scheduled | published
  updatedAt: "2026-03-17T10:20:00+09:00"
}
```

- UI 동작:
  - 구조 패널, 스테이지 카드, 미리보기 카드 어디서 토글해도 현재 선택 섹션 1개만 변경된다.
  - 토글 시 즉시 프리뷰에 반영된다.
  - 숨김 섹션은 스테이지 카드에 `비공개` 배지를 표시하고 공개 페이지 렌더링에서 제외한다.
- 저장 규칙:
  - autosave는 섹션 객체 단위 patch로 반영한다.
  - 전체 페이지 배열을 통째로 덮어쓰기 전에 최신 섹션 id 기준으로 patch merge 한다.
- 미리보기 규칙:
  - draft preview: `draftVisible` 우선
  - public preview: `visible && publishState === "published"`
- 게시 규칙:
  - 게시 버튼 클릭 시 `draftVisible`을 `visible`로 승격
  - 예약 게시가 있으면 `publishAt` 기준으로 반영
- 공유 상태 버그 방지:
  - 토글 핸들러는 `sectionId`를 인자로 받는 순수 patch 함수만 사용
  - 배열 index 기반 접근 금지
  - `structuredClone + id patch` 방식 유지
- 엣지 케이스:
  - 마지막 남은 섹션 숨김 허용 여부는 페이지 empty state 정책에 따름
  - autosave 중 다른 패널에서 같은 섹션을 수정하면 최신 `updatedAt` 우선
  - preview mode에서만 보이는 draft 섹션은 public route에 노출되지 않음

# 정보 구조 / 메뉴 구조

## 관리자 IA

- 상단 전역 바
  - 현재 컨텍스트
  - 디바이스 프리뷰 전환
  - 미리보기
  - 게시 상태
  - 로그아웃
- 좌측 구조 패널
  - 페이지 목록
  - 페이지 순서
  - 섹션 목록
  - 섹션 추가
- 중앙 편집 영역
  - 페이지 스테이지
  - 자유캔버스
  - 섹션 툴바
  - 빠른 추가 바
- 우측 편집 패널
  - `스타일`
  - `효과`
  - `인터랙션`
  - `레이어`
  - `페이지 설정`
  - `사이트 설정`
  - `보안`

## 추천 메뉴 네이밍

- `사이트`
- `페이지`
- `자유캔버스`
- `블록`
- `스타일`
- `효과`
- `인터랙션`
- `레이어`
- `보안`
- `미디어`

# 자유캔버스 편집기 기능 명세

## 정의

- 자유캔버스는 섹션 내부에서 텍스트, 이미지, 버튼, 카드, 배지, 구분선, 갤러리 슬롯 등을 절대 배치 또는 정렬 보조선을 기반으로 자유롭게 배치하는 편집 영역이다.

## 핵심 동작

- 요소 추가
  - 헤딩
  - 본문
  - 버튼
  - 카드
  - 이미지
  - 배지
  - 디바이더
  - 갤러리
  - 비디오
  - 임베드
- 선택
  - 단일 선택
  - shift 다중 선택
  - 드래그 영역 선택
- 배치
  - 이동
  - 리사이즈
  - 회전
  - 정렬
  - 간격 분배
  - 레이어 순서 조정
- 보호
  - 잠금
  - 숨김
  - 디바이스별 숨김
  - 그룹/그룹 해제

## 고정 편집 컨트롤

- 상단 바
  - undo / redo
  - zoom in / out
  - device preview
  - save status
  - publish
- 캔버스 상단 툴바
  - 정렬
  - 간격 맞춤
  - 그룹
  - 잠금
  - 복제
  - 삭제
- 우측 패널
  - 스타일
  - 효과
  - 인터랙션
  - 레이어

## 데스크탑 / 모바일 규칙

- 데스크탑
  - 자유 드래그 기본
  - 세부 좌표 편집 허용
  - 정밀 스냅 8px 기준
- 모바일
  - 직접 자유 배치보다 블록 스택 우선
  - 모바일 전용 오프셋과 크기 override 지원
  - 리사이즈 핸들 크기 확대

## 줌 / 팬 / 가이드 / 스냅

- 줌 범위: 25% ~ 200%
- 팬: space + drag
- 가이드:
  - 캔버스 중앙선
  - 섹션 padding 기준선
  - 인접 오브젝트 정렬선
- 스냅:
  - 8px 기본
  - shift 시 임시 해제
- 간격 표시:
  - 인접 객체 간 거리 overlay

# 갤러리 박스 및 이미지 크롭/미리보기 명세

## 기본 원칙

- 갤러리 박스는 반응형 이미지 컨테이너다.
- 박스 크기와 이미지 비율이 다를 때 `center crop`을 기본값으로 한다.
- 업로드 직후 결과를 슬롯 안에서 즉시 프리뷰한다.

## 이미지 핏 로직

- 기본 fit: `cover`
- 정렬 기준: `50% 50%`
- 예시:
  - 박스 `1000x1000`
  - 이미지 `2000x1000`
  - 좌우가 잘리고 중앙 영역 유지

## 상태 필드

```js
{
  id: "slot-1",
  width: 320,
  height: 400,
  mediaUrl: "data:image/...",
  mediaType: "image",
  crop: {
    fit: "cover",
    positionX: 50,
    positionY: 50,
    scale: 1,
    aspectLocked: false
  },
  previewUrl: "blob:preview",
  status: "ready" // empty | uploading | ready | error
}
```

## 리사이즈 규칙

- 최소 크기: `120x120`
- 최대 크기: 캔버스 범위 또는 섹션 폭 기준 제한
- 핸들:
  - 우하단 기본
  - option: 가로/세로 전용 핸들 추가
- 비율 고정:
  - lock on: 현재 비율 유지
  - lock off: 자유 비율

## 편집 UX

- `+` 클릭 시 해당 슬롯 내부에서만 업로드 패널 오픈
- 업로드 직후:
  - live preview 표시
  - position drag 허용
  - scale slider 제공
  - 원본으로 복원 버튼 제공
- 교체:
  - 박스 크기와 기존 crop 설정 유지
  - 새 이미지에 대해 중앙 기준 crop 재적용

## 상태 UI

- empty
  - `+ 이미지 추가`
- loading
  - skeleton + progress
- error
  - 재시도 버튼 + 오류 문구
- ready
  - 실제 crop 결과가 카드에 그대로 반영

## 성능 규칙

- 다수 이미지에서는 lazy loading 사용
- 미리보기용 blob URL 해제 필요
- 썸네일/원본 분리 권장

# 페이지 에디터 명세

## 페이지 기능

- 생성
- 복제
- 삭제
- 순서 이동
- slug 수정
- 제목 수정
- SEO 기본값
  - title
  - description
  - og image
- draft / published 분리
- 미리보기 모드
- per-page background override
- per-page header/footer visibility

## 페이지 설정 패널

- `페이지 이름`
- `URL 슬러그`
- `메뉴 노출`
- `헤더 표시`
- `푸터 표시`
- `배경 설정`
- `SEO`
- `게시 상태`

## 저장 UX

- 상단에 `자동 저장됨`, `저장 중`, `게시 안 됨` 상태 표시
- 페이지 전환 시 unsaved changes guard 필요

# 글로벌 스타일 편집 명세

## 범위

- 전체 사이트 배경
- 기본 텍스트 컬러
- 표면 색상
- 라운드 값
- 그림자 토큰
- 여백 토큰
- 버튼 토큰
- 카드 토큰

## 배경 편집

- 지원 타입
  - solid color
  - gradient
  - image
  - video
- 옵션
  - overlay opacity
  - blur
  - dim
  - cover / contain
  - repeat / no-repeat
  - position

## 우선순위

- page background override > global background
- page override 삭제 시 global 상속 복귀

# 헤더 / 푸터 편집 명세

## 헤더

- sticky on/off
- transparent on/off
- logo text / logo image
- navigation order
- CTA button
- social icons
- announcement bar

## 푸터

- 레이아웃 preset
  - simple
  - columns
  - editorial
- footer title
- footer description
- menu group
- social links
- copyright

## 미리보기 규칙

- global preview
- current page only preview
- mobile header 전용 preview

# 관리자 비밀번호 / 업로드 비밀번호 관리 명세

## 위치

- 우측 패널 `보안`
- 또는 전역 설정 내 `비밀번호 관리` 그룹

## 기능

- 관리자 비밀번호 변경
- 업로드 비밀번호 변경
- 업로드 비밀번호 회전
- 마지막 변경 시각 표시
- 실패 횟수 로깅

## UX

- 현재 비밀번호 입력
- 새 비밀번호
- 확인 입력
- 유효성 검사
  - 길이
  - 문자 조합
  - 너무 쉬운 값 금지
- 저장 전 확인 모달

## 보안

- 평문 localStorage 저장은 임시 단계
- 실서비스에서는 해시 및 서버 검증 필요
- 실패 횟수 초과 시 lockout 권장

# 커스텀 마우스 커서 기능 명세

## 기능

- 글로벌 커서 이미지
- 페이지별 override
- hotspot X/Y 조정
- reset to default

## 지원

- png
- cur
- svg는 브라우저 호환 범위 내 제한 지원

## 권장

- 기본 크기 32x32
- 최대 64x64

## 접근성

- 너무 큰 커서, 식별 어려운 커서 사용 시 경고
- 모바일에서는 기본 커서 fallback

# 필수 프리미엄 기능 제안

- undo / redo
- autosave
- publish workflow
- draft preview
- revision history
- reusable blocks
- style tokens
- device preview
- multi-select
- snap / guide
- lock / hide
- copy / paste style
- z-index ordering
- keyboard shortcut
- asset library
- alt text
- SEO basics
- form submissions
- analytics hook points

## 오브젝트 레이어 스타일 명세

- 공통
  - opacity
  - blend mode
  - shadow
  - stroke
  - border width
  - border color
  - border style
  - radius
  - per-corner radius
  - fill
  - gradient
  - blur
  - glow
  - rotation
  - scale
  - skew
  - z-index
  - lock
  - hide
- 텍스트 전용
  - font
  - line-height
  - letter-spacing
  - text shadow
- 이미지 전용
  - overlay
  - fit
  - crop position
- 프리셋
  - soft card
  - premium CTA
  - muted label

## 애니메이션 / 액션 효과 명세

- Entrance
  - fade in
  - fade in up/down/left/right
  - zoom in
  - slide in
  - blur in
  - rotate in
- Emphasis
  - floating
  - pulse
  - breathing
  - shimmer
  - glow pulse
  - hover lift
- Exit
  - fade out
  - slide out
  - zoom out
- Scroll
  - appear on scroll
  - parallax
  - reveal
  - scroll scale
- Hover
  - hover zoom
  - hover shadow increase
  - hover underline
  - hover image pan
- Click
  - click bounce
  - click shrink
  - ripple
  - modal transition

## 인터랙션 트리거 명세

- hover
- click
- scroll enter
- scroll progress
- page load
- loop
- manual trigger

## 성능 최적화 및 모션 제한 규칙

- 모바일에서 무거운 blur, parallax, continuous animation 제한
- viewport 밖 오브젝트 애니메이션 정지
- low-power 모드에서는 loop animation off
- 이미지 최적화와 lazy load 기본

## 접근성 대응 규칙

- `prefers-reduced-motion` 대응
- contrast 검사
- alt text 필수
- 키보드 포커스 이동 가능
- 숨김 섹션은 screen reader tree에서도 제어 가능해야 함

# 데이터 구조 예시

```js
{
  site: {
    theme: {
      bg: "#f6f0e7",
      surface: "#fffaf5",
      ink: "#201914",
      accent: "#b27b57"
    },
    header: {
      sticky: true,
      transparent: false,
      cta: { label: "Contact", href: "/page.html?slug=contact" }
    },
    footer: {
      preset: "editorial",
      visible: true
    },
    security: {
      adminPasswordHash: "hash",
      uploadPasswordHash: "hash",
      uploadPasswordRotatedAt: "2026-03-17T10:00:00+09:00"
    }
  },
  pages: [
    {
      id: "page-home",
      slug: "home",
      title: "Home",
      status: "draft",
      showHeader: true,
      showFooter: true,
      background: {
        mode: "inherit"
      },
      sections: [
        {
          id: "section-1",
          type: "canvas",
          visible: true,
          draftVisible: true,
          minHeight: 720,
          objects: ["obj-1", "obj-2"]
        }
      ]
    }
  ],
  objects: [
    {
      id: "obj-1",
      type: "button",
      sectionId: "section-1",
      x: 120,
      y: 80,
      width: 180,
      height: 56,
      style: {
        fill: "#211c18",
        radius: 999,
        shadow: 16
      },
      motion: {
        enter: "fade-in-up",
        duration: 400
      }
    }
  ]
}
```

# 화면별 UI 구성안

- 공개 페이지
  - 밝은 베이지 배경
  - 부드러운 카드형 섹션
  - 라이트 글래스 헤더
- 관리자 로그인
  - 단순 인증 카드
- 관리자 메인
  - 좌측 구조
  - 중앙 스테이지
  - 우측 편집 패널
  - 상단 전역 컨트롤

# 사용자 작업 흐름

1. 페이지 선택
2. 섹션 선택
3. 자유캔버스에서 블록 추가
4. 스타일/효과/인터랙션 조정
5. 페이지 배경과 헤더/푸터 확인
6. draft preview 확인
7. 게시

# 예외 상황 및 버그 방지 규칙

- 섹션 id 없이 토글 금지
- 오브젝트 id 없이 patch 금지
- drag 중 autosave는 throttle
- 업로드 실패 시 기존 박스 설정 유지
- 이미지 교체 시 crop reset 여부 선택
- 페이지 삭제 시 마지막 1개 페이지는 삭제 방지

# 개발 우선순위 로드맵

## 1차

- 디자인 토큰 정리
- 섹션 독립 visibility 안정화
- 자유캔버스 편집 UX 개선
- 갤러리 박스 업로드/프리뷰 개선

## 2차

- 스타일/효과/인터랙션 패널 분리
- page draft/publish 상태
- 글로벌 배경/헤더/푸터 확장
- 비밀번호 관리 메뉴 정리

## 3차

- undo/redo
- revision history
- reusable blocks
- media library
- role-based permission
- analytics/form management
