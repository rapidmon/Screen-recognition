## 소개
SAT0RU는 주술회전(呪術廻戦)에서 영감을 받은 술식 시각화 프로젝트입니다. MediaPipe Hands와 Three.js를 결합해, 웹캠으로 실시간 손 추적을 하며 파티클 기반의 술식을 렌더링합니다.

![Demo GIF](https://github.com/user-attachments/assets/8ad2b871-02c0-4b97-95f3-34682e745be0)

## 기능

인식된 손 제스처에 따라 파티클이 서로 다른 술식으로 변형됩니다. 한 손 제스처와 두 손 도형은 별도로 인식되며, **두 손이 보일 때는 한 손 제스처가 무시**됩니다.

### 한 손 제스처

* **비장의 술식: 할로우 퍼플(Hollow Purple)** — 엄지 + 검지를 맞대는 "핀치"
* **영역전개: 무량공처(Infinite Void)** — 검지 + 중지를 펴고 약지는 접기
* **반전술식: 적(Red)** — 검지만 위로 펴기
* **영역전개: 복마어주자(Malevolent Shrine)** — 손바닥을 편 상태(네 손가락 모두 펴기)

### 두 손 도형

* **술식순전: 창(Blue)** — 양손으로 **원(⭕)** 만들기 (엄지끼리·검지끼리 맞대기). 자세를 유지하면 안쪽 구체가 충전되며 커지다가, 고리의 75% 크기에서 터지고 넓은 고리만 남습니다.
* **재앙의 불꽃: 맥시멈 메테오(Maximum Meteor)** — 양손을 펴서 위로 향한 채 붙이는 **합장(🙏)** 자세로 삼각형 불기둥 생성
* **술식: 프리즘 큐브(Prism Cube)** — 양손을 "ㄴ"자(엄지 + 검지만 펴기)로 **네모(□)** 틀 만들기. 손을 기울이면 큐브가 실시간으로 함께 회전합니다.

## 시작하기

### 준비물
최신 웹 브라우저(Chrome, Edge, Firefox)와 웹캠이 필요합니다.

### 설치
1.  **저장소 클론**
    ```bash
    git clone https://github.com/rapidmon/Screen-recognition.git
    cd Screen-recognition
    ```

2.  **프로젝트 실행**
    웹캠을 사용하려면 페이지를 HTTP로 서빙해야 합니다(`index.html`을 `file://`로 직접 열면 동작하지 않습니다).
    **VS Code:** "Live Server" 확장을 설치하고 `index.html`을 우클릭 → "Open with Live Server"를 선택하세요. 다른 정적 서버(`npx serve`, `python -m http.server`)도 사용 가능합니다.

## 프로젝트 구조

| 파일 | 역할 |
|------|------|
| `index.html` | 마크업, Three.js `importmap`, MediaPipe CDN 스크립트 |
| `index.css` | 스타일 |
| `index.js`  | 전체 로직 — Three.js 파티클 렌더링, MediaPipe 손 추적, 제스처-술식 매핑 |

의존성(Three.js, MediaPipe Hands)은 런타임에 CDN에서 로드되므로 별도의 빌드 과정이 없습니다.
