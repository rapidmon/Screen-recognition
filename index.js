import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// --- Scene & Rendering ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 55;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
composer.addPass(bloomPass);

const COUNT = 20000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(COUNT * 3);
const colors = new Float32Array(COUNT * 3);
const sizes = new Float32Array(COUNT);

const targetPositions = new Float32Array(COUNT * 3);
const targetColors = new Float32Array(COUNT * 3);
const targetSizes = new Float32Array(COUNT);

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

const particles = new THREE.Points(geometry, new THREE.PointsMaterial({ size: 0.3, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
scene.add(particles);

// Technique Functions
function getRed(i) {
    if(i < COUNT * 0.1) {
        const r = Math.random() * 9;
        const theta = Math.random() * 6.28; const phi = Math.acos(2 * Math.random() - 1);
        return { x: r * Math.sin(phi) * Math.cos(theta), y: r * Math.sin(phi) * Math.sin(theta), z: r * Math.cos(phi), r: 3, g: 0.1, b: 0.1, s: 2.5 };
    } else {
        const armCount = 3; const t = (i / COUNT);
        const angle = t * 15 + ((i % armCount) * (Math.PI * 2 / armCount));
        const radius = 2 + (t * 40);
        return { x: radius * Math.cos(angle), y: radius * Math.sin(angle), z: (Math.random() - 0.5) * (10 * t), r: 0.8, g: 0, b: 0, s: 1.0 };
    }
}

function getVoid(i) {
    if (i < COUNT * 0.15) {
        const angle = Math.random() * Math.PI * 2;
        return { x: 26 * Math.cos(angle), y: 26 * Math.sin(angle), z: (Math.random()-0.5) * 1, r: 1, g: 1, b: 1, s: 2.5 };
    } else {
        const radius = 30 + Math.random() * 90;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        return { x: radius * Math.sin(phi) * Math.cos(theta), y: radius * Math.sin(phi) * Math.sin(theta), z: radius * Math.cos(phi), r: 0.1, g: 0.6, b: 1.0, s: 0.7 };
    }
}

function getPurple(i) {
    if (Math.random() > 0.8) return { x: (Math.random() - 0.5) * 100, y: (Math.random() - 0.5) * 100, z: (Math.random() - 0.5) * 100, r: 0.5, g: 0.5, b: 0.7, s: 0.8 };
    const r = 20; const theta = Math.random() * Math.PI * 2; const phi = Math.acos(2 * Math.random() - 1);
    return { x: r * Math.sin(phi) * Math.cos(theta), y: r * Math.sin(phi) * Math.sin(theta), z: r * Math.cos(phi), r: 0.6, g: 0.5, b: 1.0, s: 2.5 };
}

function getShrine(i) {
    const total = COUNT;
    if (i < total * 0.3) return { x: (Math.random()-0.5)*80, y: -15, z: (Math.random()-0.5)*80, r: 0.4, g: 0, b: 0, s: 0.8 };
    else if (i < total * 0.4) {
        const px = ((i%4)<2?1:-1)*12; const pz = ((i%4)%2==0?1:-1)*8;
        return { x: px+(Math.random()-0.5)*2, y: -15+Math.random()*30, z: pz+(Math.random()-0.5)*2, r: 0.2, g: 0.2, b: 0.2, s: 0.6 };
    } else if (i < total * 0.6) {
        const t = Math.random() * Math.PI * 2; const rad = Math.random() * 30;
        const curve = Math.pow(rad/30, 2) * 10;
        return { x: rad*Math.cos(t), y: 15 - curve + (Math.random()*2), z: rad*Math.sin(t)*0.6, r: 0.6, g: 0, b: 0, s: 0.6 };
    } else return { x: 0, y: 0, z: 0, r: 0, g: 0, b: 0, s: 0 };
}

// === 두 손 도형 전용 기술 ===
// 원 → Blue: 중심으로 응축되는 파란 특이점 + 궤도 링
function getBlue(i) {
    if (i < COUNT * 0.7) {
        const r = Math.pow(Math.random(), 2) * 14;   // 중심에 밀집
        const theta = Math.random() * 6.28; const phi = Math.acos(2 * Math.random() - 1);
        return { x: r*Math.sin(phi)*Math.cos(theta), y: r*Math.sin(phi)*Math.sin(theta), z: r*Math.cos(phi), r: 0.1, g: 0.4, b: 1.0, s: 1.5 };
    } else {
        const angle = Math.random() * 6.28; const rad = 22 + Math.random() * 3;
        return { x: rad*Math.cos(angle), y: rad*Math.sin(angle)*0.35, z: rad*Math.sin(angle), r: 0.4, g: 0.8, b: 1.0, s: 1.0 };
    }
}
// 네모 → Cube: 정육면체 표면을 채우는 녹색 격자
function getCube(i) {
    const s = 17;
    const face = i % 6;
    const u = (Math.random() - 0.5) * 2 * s;
    const v = (Math.random() - 0.5) * 2 * s;
    let x, y, z;
    if (face === 0) { x =  s; y = u; z = v; }
    else if (face === 1) { x = -s; y = u; z = v; }
    else if (face === 2) { x = u; y =  s; z = v; }
    else if (face === 3) { x = u; y = -s; z = v; }
    else if (face === 4) { x = u; y = v; z =  s; }
    else { x = u; y = v; z = -s; }
    return { x, y, z, r: 0.2, g: 1.0, b: 0.5, s: 0.9 };
}

// 무지개 → Spectrum: 중심에서 바깥으로 퍼지는 무지개 스펙트럼 원반
function rainbowColor(t) {
    // t: 0(빨강) → 1(보라)
    const r = Math.max(0, Math.min(1, Math.abs(t * 6 - 3) - 1));
    const g = Math.max(0, Math.min(1, 2 - Math.abs(t * 6 - 2)));
    const b = Math.max(0, Math.min(1, 2 - Math.abs(t * 6 - 4)));
    return { r, g, b };
}
function getRainbow(i) {
    const t = i / COUNT;                  // 0~1 → 반지름 & 색상(안쪽 빨강, 바깥 보라)
    const radius = 5 + t * 48;
    const angle = Math.random() * 6.28;
    const c = rainbowColor(t);
    return { x: radius*Math.cos(angle), y: radius*Math.sin(angle), z: (Math.random()-0.5)*4, r: c.r, g: c.g, b: c.b, s: 0.9 };
}

// === 원(Blue) 기술 — 충전 후 폭발 연출 ===
const BLUE_RING = 45;                     // 고리 반지름 (넓게)
const BLUE_CORE_MAX = BLUE_RING * 0.75;   // 안쪽 원이 이 크기에 닿으면 터짐
const blueIsRing = new Uint8Array(COUNT); // 1=고리, 0=안쪽 원
const blueDir = new Float32Array(COUNT * 3); // 파티클별 고정 방향
let blueCharge = 0;                       // 0→1 충전 진행도
let blueBurst = false;                    // 폭발 여부

// 원 진입 시 한 번 호출: 파티클을 고리/안쪽 원으로 나누고 방향 고정
function initBlue() {
    blueCharge = 0;
    blueBurst = false;
    for (let i = 0; i < COUNT; i++) {
        if (i < COUNT * 0.4) {                 // 40%: 고리
            blueIsRing[i] = 1;
            const a = Math.random() * 6.28;
            blueDir[i*3] = Math.cos(a);
            blueDir[i*3+1] = Math.sin(a);
            blueDir[i*3+2] = (Math.random() - 0.5);
        } else {                               // 60%: 안쪽 원(구)
            blueIsRing[i] = 0;
            const theta = Math.random() * 6.28;
            const phi = Math.acos(2 * Math.random() - 1);
            blueDir[i*3] = Math.sin(phi) * Math.cos(theta);
            blueDir[i*3+1] = Math.sin(phi) * Math.sin(theta);
            blueDir[i*3+2] = Math.cos(phi);
        }
    }
}

// 매 프레임 호출: 원이 점점 커지다 고리의 75%에서 터지고 고리만 남음
function updateBlue() {
    if (!blueBurst) {
        blueCharge += 0.008;
        if (blueCharge >= 1) { blueCharge = 1; blueBurst = true; shakeIntensity = 1.0; } // 폭발 순간 진동
    }
    const coreRadius = 2 + blueCharge * (BLUE_CORE_MAX - 2);
    for (let i = 0; i < COUNT; i++) {
        const ix = i*3, iy = i*3+1, iz = i*3+2;
        if (blueIsRing[i]) {
            targetPositions[ix] = blueDir[ix] * BLUE_RING;
            targetPositions[iy] = blueDir[iy] * BLUE_RING;
            targetPositions[iz] = blueDir[iz] * 2;   // 얇은 고리
            targetColors[ix] = 0.4; targetColors[iy] = 0.85; targetColors[iz] = 1.0;
            targetSizes[i] = 1.3;
        } else if (!blueBurst) {
            const c = blueCharge;                    // 충전될수록 흰빛으로 달아오름
            targetPositions[ix] = blueDir[ix] * coreRadius;
            targetPositions[iy] = blueDir[iy] * coreRadius;
            targetPositions[iz] = blueDir[iz] * coreRadius;
            targetColors[ix] = 0.1 + c*0.7; targetColors[iy] = 0.4 + c*0.5; targetColors[iz] = 1.0;
            targetSizes[i] = 1.5;
        } else {
            // 폭발: 바깥으로 확 퍼지며 사라짐 → 고리만 남음
            targetPositions[ix] = blueDir[ix] * BLUE_RING * 2.2;
            targetPositions[iy] = blueDir[iy] * BLUE_RING * 2.2;
            targetPositions[iz] = blueDir[iz] * BLUE_RING * 2.2;
            targetSizes[i] = 0;
        }
    }
}

// === 무지개(Rainbow) 기술 — 화면 전체를 흐르는 파도 ===
const rainbowBaseX = new Float32Array(COUNT);
const rainbowBaseY = new Float32Array(COUNT);
let rainbowTime = 0;

function initRainbow() {
    rainbowTime = 0;
    for (let i = 0; i < COUNT; i++) {
        rainbowBaseX[i] = (Math.random() - 0.5) * 170; // 화면 가로 전체로 분포
        rainbowBaseY[i] = (Math.random() - 0.5) * 100; // 화면 세로 전체로 분포
    }
}

// 매 프레임 호출: 가로로 진행하는 사인 파도 + 흐르는 무지개 색
function updateRainbow() {
    rainbowTime += 0.03;
    for (let i = 0; i < COUNT; i++) {
        const ix = i*3, iy = i*3+1, iz = i*3+2;
        const bx = rainbowBaseX[i], by = rainbowBaseY[i];
        const wave = bx * 0.06 + rainbowTime;
        targetPositions[ix] = bx;
        targetPositions[iy] = by + Math.sin(wave) * 10;   // 위아래로 출렁이는 파도
        targetPositions[iz] = Math.cos(wave) * 6;
        const c = rainbowColor(((bx + 85) / 170 + rainbowTime * 0.05) % 1); // 색도 함께 흐름
        targetColors[ix] = c.r; targetColors[iy] = c.g; targetColors[iz] = c.b;
        targetSizes[i] = 0.9;
    }
}

// === 충돌(Clap) 연출 — 손 모양 둘이 좌우에서 들어와 부딪히고 번쩍 ===
const CLAP_START = 78;   // 시작 시 중심에서 좌우로 떨어진 거리 (화면 밖)
const CLAP_END = 10;     // 부딪히는 순간 두 손 중심 간격의 절반
const clapLX = new Float32Array(COUNT);
const clapLY = new Float32Array(COUNT);
const clapSide = new Uint8Array(COUNT);   // 0=왼손, 1=오른손
let clapProgress = 0;

// 손 실루엣 한 점 (오른손, 손가락 위로) — u:0~1
const HAND_SCALE = 1.7;   // 손 크기 배율
function handPoint(u) {
    let x, y;
    if (u < 0.45) {                        // 손바닥 (타원)
        const a = Math.random() * 6.28, r = Math.sqrt(Math.random());
        x = Math.cos(a) * 6 * r; y = -2 + Math.sin(a) * 7 * r;
    } else if (u < 0.88) {                 // 네 손가락
        const fi = Math.min(3, Math.floor((u - 0.45) / 0.1075));
        x = [-4.2, -1.4, 1.4, 4.2][fi] + (Math.random() - 0.5) * 1.6;
        y = 5 + Math.random() * [7, 9, 9.5, 7.5][fi];
    } else {                               // 엄지 (왼쪽 아래로)
        const t = Math.random();
        x = -6 - t * 4 + (Math.random() - 0.5) * 1.4;
        y = -1 + t * 5 + (Math.random() - 0.5) * 1.4;
    }
    return { x: x * HAND_SCALE, y: y * HAND_SCALE };
}

// 충돌 진입 시: 두 손 실루엣을 만들어 화면 좌우 끝에 즉시 배치
function initClap() {
    clapProgress = 0;
    const half = COUNT * 0.5;
    for (let i = 0; i < COUNT; i++) {
        const side = i < half ? 0 : 1;
        const u = (side === 0 ? i : i - half) / half;
        const hp = handPoint(u);
        let lx = hp.x;
        if (side === 0) lx = -lx;          // 왼손은 좌우 반전
        clapLX[i] = lx; clapLY[i] = hp.y; clapSide[i] = side;

        const cx = side === 0 ? -CLAP_START : CLAP_START;
        const ci = i*3;
        const x = cx + lx, y = hp.y;
        positions[ci] = targetPositions[ci] = x;       // 즉시 등장 (lerp 없이)
        positions[ci+1] = targetPositions[ci+1] = y;
        positions[ci+2] = targetPositions[ci+2] = 0;
        targetColors[ci] = 0.7; targetColors[ci+1] = 0.9; targetColors[ci+2] = 1.0;
        targetSizes[i] = 1.0;
    }
}

// 매 프레임: 두 손이 가운데로 다가오다 부딪히는 순간 번쩍 후 Neutral
function updateClap() {
    clapProgress += 0.018;
    const e = 1 - Math.pow(1 - Math.min(clapProgress, 1), 3);   // ease-out
    const dist = CLAP_START + (CLAP_END - CLAP_START) * e;      // 70 → 7
    for (let i = 0; i < COUNT; i++) {
        const ci = i*3;
        const cx = clapSide[i] === 0 ? -dist : dist;
        targetPositions[ci] = cx + clapLX[i];
        targetPositions[ci+1] = clapLY[i];
        targetPositions[ci+2] = 0;
        targetColors[ci] = 0.7; targetColors[ci+1] = 0.9; targetColors[ci+2] = 1.0;
        targetSizes[i] = 1.0;
    }
    if (clapProgress >= 1) {               // 충돌! 번쩍이며 Neutral 복귀
        flashOpacity = 1;
        shakeIntensity = 1.0;
        updateState('neutral');
    }
}

// Hand Tracking
let currentTech = 'neutral';
let shakeIntensity = 0;
let cubeTargetRotZ = 0;   // 네모 상태에서 두 손 기울기로 제어할 큐브 회전각
let clapLatched = false;  // 합장 자세 래치 (자세 풀 때까지 재발동 방지)
let flashOpacity = 0;      // 화면 번쩍임 오버레이 불투명도
const flashElement = document.getElementById('flash');
const videoElement = document.querySelector('.input_video');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
let glowColor = '#00ffff';

const hands = new Hands({locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`});
hands.setOptions({ maxNumHands: 2, modelComplexity: 1, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });

// 손가락이 펴졌는지 손목(0) 기준 거리로 판정 — 손 방향에 덜 민감
const extended = (lm, tip, pip) =>
    Math.hypot(lm[tip].x - lm[0].x, lm[tip].y - lm[0].y) >
    Math.hypot(lm[pip].x - lm[0].x, lm[pip].y - lm[0].y);
const dist2d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// 두 손 사이 거리 (손 크기로 정규화 — 카메라 거리에 무관)
const handsWristGap = (h1, h2) => {
    const span = (h) => dist2d(h[0], h[9]) || 0.001;
    return dist2d(h1[0], h2[0]) / ((span(h1) + span(h2)) / 2);
};

// 한 손 제스처 판정 (기존 기술)
function classifySingleHand(lm) {
    const isUp = (t, p) => lm[t].y < lm[p].y;
    const pinch = Math.hypot(lm[8].x - lm[4].x, lm[8].y - lm[4].y);
    if (pinch < 0.04) return 'purple';
    if (isUp(8,6) && isUp(12,10) && isUp(16,14) && isUp(20,18)) return 'shrine';
    if (isUp(8,6) && isUp(12,10) && !isUp(16,14)) return 'void';
    if (isUp(8,6) && !isUp(12,10)) return 'red';
    return 'neutral';
}

// 두 손 도형 판정 (신규 기술) — 무지개/원/네모
function classifyTwoHands(h1, h2) {
    // 무지개: 양손 손바닥을 활짝 편 상태 (네 손가락 모두 펴짐, 떨어져 있음)
    const openPalm = (h) => extended(h,8,6) && extended(h,12,10) && extended(h,16,14) && extended(h,20,18);
    if (openPalm(h1) && openPalm(h2)) return 'rainbow';

    // 원: 엄지끼리·검지끼리 모두 맞닿아 닫힌 고리 (나머지 손가락은 굽힘)
    const thumbsClose = dist2d(h1[4], h2[4]) < 0.09;
    const indexClose  = dist2d(h1[8], h2[8]) < 0.09;
    if (thumbsClose && indexClose) return 'blue';

    // 네모: 양손 모두 'ㄴ'자(엄지+검지만 펴짐)로 사각 틀
    const isL = (h) =>
        extended(h,8,6) && extended(h,4,2) &&
        !extended(h,12,10) && !extended(h,16,14) && !extended(h,20,18);
    if (isL(h1) && isL(h2)) return 'cube';

    return 'neutral';
}

hands.onResults((results) => {
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    let detected = 'neutral';
    const allHands = results.multiHandLandmarks || [];

    allHands.forEach((lm) => {
        drawConnectors(canvasCtx, lm, HAND_CONNECTIONS, {color: glowColor, lineWidth: 5});
        drawLandmarks(canvasCtx, lm, {color: '#fff', lineWidth: 1, radius: 2});
    });

    // 손 두 개 → 합장(충돌 연출) 우선, 아니면 두 손 도형 / 손 하나 → 한 손 제스처
    if (allHands.length === 2) {
        const h1 = allHands[0], h2 = allHands[1];
        const openPalm = (h) => extended(h,8,6) && extended(h,12,10) && extended(h,16,14) && extended(h,20,18);
        const gap = handsWristGap(h1, h2);

        // 히스테리시스: 손이 충분히 벌어져야(>2.3) 래치 해제 → 애매한 위치에서 재시작 방지
        if (gap > 2.3) clapLatched = false;

        if (clapLatched) {
            detected = currentTech;                       // 이미 발동함 → 상태 유지(재시작 방지)
        } else if (openPalm(h1) && openPalm(h2) && gap < 1.6) {
            clapLatched = true; detected = 'clap';         // 합장(가까이) → 충돌 연출 1회 발동
        } else {
            detected = classifyTwoHands(h1, h2);
            if (detected === 'cube') {
                // 왼손→오른손 손목을 잇는 선의 기울기 → 큐브 롤 회전
                const [a, b] = h1[0].x <= h2[0].x ? [h1, h2] : [h2, h1];
                cubeTargetRotZ = -Math.atan2(b[0].y - a[0].y, b[0].x - a[0].x);
            }
        }
    } else {
        clapLatched = false;
        if (allHands.length === 1) detected = classifySingleHand(allHands[0]);
    }
    updateState(detected);
});

function updateState(tech) {
    if(currentTech === tech) return;
    currentTech = tech;
    const nameEl = document.getElementById('technique-name');
    shakeIntensity = tech !== 'neutral' ? 0.4 : 0;

    if(tech === 'shrine') { glowColor = '#ff0000'; nameEl.innerText = "Domain Expansion: Malevolent Shrine"; bloomPass.strength = 2.5; }
    else if(tech === 'purple') { glowColor = '#bb00ff'; nameEl.innerText = "Secret Technique: Hollow Purple"; bloomPass.strength = 4.0; }
    else if(tech === 'void') { glowColor = '#00ffff'; nameEl.innerText = "Domain Expansion: Infinite Void"; bloomPass.strength = 2.0; }
    else if(tech === 'red') { glowColor = '#ff3333'; nameEl.innerText = "Reverse Cursed Technique: Red"; bloomPass.strength = 2.5; }
    else if(tech === 'blue') { glowColor = '#0066ff'; nameEl.innerText = "Cursed Technique Lapse: Blue"; bloomPass.strength = 3.0; }
    else if(tech === 'cube') { glowColor = '#00ff88'; nameEl.innerText = "Cursed Technique: Prism Cube"; bloomPass.strength = 2.2; }
    else if(tech === 'rainbow') { glowColor = '#ffffff'; nameEl.innerText = "Prismatic Spectrum"; bloomPass.strength = 2.0; }
    else if(tech === 'clap') { glowColor = '#ffffff'; nameEl.innerText = "Cursed Clash"; bloomPass.strength = 2.5; }
    else { glowColor = '#00ffff'; nameEl.innerText = "Neutral State"; bloomPass.strength = 1.0; }

    if (tech === 'blue') initBlue();       // 원 진입 시 충전 상태 초기화
    if (tech === 'rainbow') { initRainbow(); shakeIntensity = 0; } // 무지개는 잔잔하게
    if (tech === 'clap') { initClap(); shakeIntensity = 0; }       // 충돌 연출 시작

    for(let i=0; i<COUNT; i++) {
        let p;
        if(tech === 'neutral') {
            if(i < COUNT * 0.05) {
                const r = 15 + Math.random()*20; const t = Math.random()*6.28; const ph = Math.random()*3.14;
                p = { x: r*Math.sin(ph)*Math.cos(t), y: r*Math.sin(ph)*Math.sin(t), z: r*Math.cos(ph), r: 0.1, g: 0.1, b: 0.2, s: 0.4 };
            } else p = { x:0, y:0, z:0, r:0, g:0, b:0, s:0 };
        }
        else if(tech === 'red') p = getRed(i);
        else if(tech === 'void') p = getVoid(i);
        else if(tech === 'purple') p = getPurple(i);
        else if(tech === 'shrine') p = getShrine(i);
        else if(tech === 'blue') p = getBlue(i);
        else if(tech === 'cube') p = getCube(i);
        else if(tech === 'rainbow') p = getRainbow(i);
        else if(tech === 'clap') continue;   // 위치는 initClap/updateClap이 담당

        targetPositions[i*3] = p.x; targetPositions[i*3+1] = p.y; targetPositions[i*3+2] = p.z;
        targetColors[i*3] = p.r; targetColors[i*3+1] = p.g; targetColors[i*3+2] = p.b;
        targetSizes[i] = p.s;
    }
}

const cameraUtils = new Camera(videoElement, {
    onFrame: async () => {
        canvasElement.width = videoElement.videoWidth;
        canvasElement.height = videoElement.videoHeight;
        await hands.send({image: videoElement});
    }, width: 640, height: 480
});
cameraUtils.start();

// Animation
function animate() {
    requestAnimationFrame(animate);

    if (currentTech === 'blue') updateBlue();          // 원 충전/폭발 진행
    else if (currentTech === 'rainbow') updateRainbow(); // 무지개 파도
    else if (currentTech === 'clap') updateClap();       // 손 충돌 연출

    if (shakeIntensity > 0) {
        renderer.domElement.style.transform = `translate(${(Math.random()-0.5)*shakeIntensity*40}px, ${(Math.random()-0.5)*shakeIntensity*40}px)`;
    } else {
        renderer.domElement.style.transform = 'translate(0,0)';
    }
    if (shakeIntensity > 0.4) shakeIntensity += (0.4 - shakeIntensity) * 0.1;   // 폭발/번쩍임 진동 감쇠
    if (flashOpacity > 0) {
        flashOpacity = Math.max(0, flashOpacity - 0.025);   // 번쩍임이 서서히 사라짐
        flashElement.style.opacity = flashOpacity;
    }

    const pos = particles.geometry.attributes.position.array;
    const col = particles.geometry.attributes.color.array;
    const siz = particles.geometry.attributes.size.array;

    for(let i=0; i<COUNT*3; i++) {
        pos[i] += (targetPositions[i] - pos[i]) * 0.1;
        col[i] += (targetColors[i] - col[i]) * 0.1;
    }
    for(let i=0; i<COUNT; i++) siz[i] += (targetSizes[i] - siz[i]) * 0.1;

    particles.geometry.attributes.position.needsUpdate = true;
    particles.geometry.attributes.color.needsUpdate = true;
    particles.geometry.attributes.size.needsUpdate = true;

    // UPDATED ROTATION LOGIC: Locking rotation for Shrine
    if(currentTech === 'red') {
        particles.rotation.z -= 0.1;
    } else if (currentTech === 'purple') {
        particles.rotation.z += 0.2;
        particles.rotation.y += 0.05;
    } else if (currentTech === 'shrine') {
        // FORCE UPRIGHT: Reset and freeze all rotations
        particles.rotation.set(0, 0, 0);
    } else if (currentTech === 'blue') {
        // 고리가 카메라를 향한 채 천천히 회전
        particles.rotation.x += (0 - particles.rotation.x) * 0.1;
        particles.rotation.y += (0 - particles.rotation.y) * 0.1;
        particles.rotation.z += 0.01;
    } else if (currentTech === 'cube') {
        // 두 손 기울기를 따라 큐브가 함께 회전 (x·y는 정면으로 복귀)
        particles.rotation.x += (0 - particles.rotation.x) * 0.1;
        particles.rotation.y += (0 - particles.rotation.y) * 0.1;
        particles.rotation.z += (cubeTargetRotZ - particles.rotation.z) * 0.25;
    } else if (currentTech === 'rainbow') {
        // 파도가 화면에 정렬되도록 회전 없이 정면 고정
        particles.rotation.x += (0 - particles.rotation.x) * 0.1;
        particles.rotation.y += (0 - particles.rotation.y) * 0.1;
        particles.rotation.z += (0 - particles.rotation.z) * 0.1;
    } else if (currentTech === 'clap') {
        particles.rotation.set(0, 0, 0);   // 손은 화면 정렬 유지
    } else {
        // Default Neutral rotation
        particles.rotation.y += 0.005;
    }

    composer.render();
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
});
