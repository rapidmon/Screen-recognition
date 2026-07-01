## 소개
주술회전(呪術廻戦)에서 영감을 받은 **제스처 인식 기반 인터랙티브 비주얼**입니다. MediaPipe Hands와 Three.js를 결합해, 웹캠으로 손을 실시간 추적하며 파티클로 술식을 렌더링합니다.

> 이 프로젝트는 [reinesana/SAT0RU](https://github.com/reinesana/SAT0RU)를 기반으로 확장한 포크입니다.
> 아래 **원본 기능**과 **추가한 기능**을 구분해 정리했습니다.

![Demo GIF](https://github.com/user-attachments/assets/8ad2b871-02c0-4b97-95f3-34682e745be0)
*(데모 GIF는 원본 기능 기준입니다.)*

---

## 원본 기능 (reinesana/SAT0RU)

한 손 제스처로 발동하는 4가지 술식. MediaPipe + Three.js 파티클 렌더링, 블룸(글로우) 후처리 구조도 원본입니다. (원본은 Google Gemini 3로 제작)

| 술식 | 손 제스처 |
|------|-----------|
| 비장의 술식: 할로우 퍼플(Hollow Purple) | 엄지 + 검지 핀치 |
| 영역전개: 무량공처(Infinite Void) | 검지 + 중지 펴기 (약지 접기) |
| 반전술식: 적(Red) | 검지만 위로 |
| 영역전개: 복마어주자(Malevolent Shrine) | 손바닥 펴기 (네 손가락 모두) |

---

## 추가한 기능 (이 포크)

### 1. 코드 구조 분리
- 단일 `index.html`(HTML/CSS/JS 혼합)을 `index.html` · `index.css` · `index.js`로 분리

### 2. 두 손 제스처 & 신규 연출
> 두 손이 보일 때는 한 손 제스처를 무시하도록 인식 로직을 분리했습니다.

| 술식 | 손 제스처 | 연출 |
|------|-----------|------|
| 술식순전: 창(Blue) | 양손으로 원(⭕) 만들기 (엄지·검지 맞대기) | 안쪽 구체가 충전되며 커지다 고리의 75%에서 **폭발**, 넓은 고리만 남음 |
| 술식: 프리즘 큐브(Prism Cube) | 양손 "ㄴ"자로 네모(□) 틀 | 손을 기울이면 큐브가 **실시간으로 함께 회전** |
| 무지개 스펙트럼(Prismatic Spectrum) | 양손 손바닥 활짝 펴서 벌리기 | 화면 전체에 무지개 **파도**가 흐름 |
| 충돌(Cursed Clash) | 양손 펴서 가까이 (합장) | 손 실루엣 둘이 좌우에서 들어와 **충돌 → 화면 번쩍 → Neutral** 복귀 |

### 3. 인식/안정화 개선
- MediaPipe 감지 민감도 조정(`minDetectionConfidence`/`minTrackingConfidence` 하향)
- 손 크기로 거리를 정규화해 카메라 거리와 무관하게 두 손 판정
- 합장(충돌) 연출에 **히스테리시스** 적용 — 애매한 위치에서 반복 재발동 방지

---

## 시작하기

### 준비물
최신 웹 브라우저(Chrome, Edge, Firefox)와 웹캠.

### 실행
1.  **저장소 클론**
    ```bash
    git clone https://github.com/rapidmon/Screen-recognition.git
    cd Screen-recognition
    ```
2.  **실행** — 웹캠을 쓰려면 HTTP로 서빙해야 합니다(`file://`로 직접 열면 동작 안 함).
    VS Code "Live Server" 확장으로 `index.html` 우클릭 → "Open with Live Server", 또는 정적 서버(`npx serve`, `python -m http.server`) 사용.

## 프로젝트 구조

| 파일 | 역할 |
|------|------|
| `index.html` | 마크업, Three.js `importmap`, MediaPipe CDN 스크립트 |
| `index.css` | 스타일 |
| `index.js`  | 전체 로직 — 파티클 렌더링, 손 추적, 제스처-술식 매핑 |

의존성(Three.js, MediaPipe Hands)은 런타임에 CDN에서 로드되므로 별도 빌드 과정이 없습니다.
