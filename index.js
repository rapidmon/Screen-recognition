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
// 세모 → Flame: 아래는 넓고 위로 좁아지는 불기둥(삼각 실루엣)
function getFlame(i) {
    const t = Math.random();                 // 0(아래) ~ 1(위)
    const y = -20 + t * 45;
    const spread = (1 - t) * 14 + 1;         // 아래 넓고 위 좁음
    const angle = Math.random() * 6.28;
    const rad = Math.random() * spread;
    return { x: rad*Math.cos(angle), y: y, z: rad*Math.sin(angle), r: 1.0, g: 0.2 + t*0.7, b: 0.0, s: 1.0 + (1 - t) };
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

// Hand Tracking
let currentTech = 'neutral';
let shakeIntensity = 0;
let cubeTargetRotZ = 0;   // 네모 상태에서 두 손 기울기로 제어할 큐브 회전각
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

// 두 손 도형 판정 (신규 기술) — 원/합장/네모
function classifyTwoHands(h1, h2) {
    // 손 크기(손목~중지 밑마디)로 거리를 정규화 — 카메라와의 거리에 무관하게 판정
    const span = (h) => dist2d(h[0], h[9]) || 0.001;
    const scale = (span(h1) + span(h2)) / 2;
    const wristGap = dist2d(h1[0], h2[0]) / scale;

    // 합장: 두 손이 손 크기 정도로 가깝고, 검지·중지가 위를 향해 펴짐
    // (완전 밀착이 아니어도 인식되도록 조건을 넉넉히 둠)
    const upFlat = (h) => extended(h,8,6) && extended(h,12,10) && h[12].y < h[0].y;
    if (wristGap < 1.5 && upFlat(h1) && upFlat(h2)) return 'flame';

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

    // 손 두 개 → 두 손 도형만 인식, 손 하나 → 한 손 제스처만 인식
    if (allHands.length === 2) {
        detected = classifyTwoHands(allHands[0], allHands[1]);
        if (detected === 'cube') {
            // 왼손→오른손 손목을 잇는 선의 기울기 → 큐브 롤 회전
            const [a, b] = allHands[0][0].x <= allHands[1][0].x
                ? [allHands[0], allHands[1]] : [allHands[1], allHands[0]];
            cubeTargetRotZ = -Math.atan2(b[0].y - a[0].y, b[0].x - a[0].x);
        }
    } else if (allHands.length === 1) {
        detected = classifySingleHand(allHands[0]);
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
    else if(tech === 'flame') { glowColor = '#ff6600'; nameEl.innerText = "Disaster Flames: Maximum Meteor"; bloomPass.strength = 3.0; }
    else if(tech === 'cube') { glowColor = '#00ff88'; nameEl.innerText = "Cursed Technique: Prism Cube"; bloomPass.strength = 2.2; }
    else { glowColor = '#00ffff'; nameEl.innerText = "Neutral State"; bloomPass.strength = 1.0; }

    if (tech === 'blue') initBlue();   // 원 진입 시 충전 상태 초기화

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
        else if(tech === 'flame') p = getFlame(i);
        else if(tech === 'cube') p = getCube(i);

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

    if (currentTech === 'blue') updateBlue();   // 원 충전/폭발 진행

    if (shakeIntensity > 0) {
        renderer.domElement.style.transform = `translate(${(Math.random()-0.5)*shakeIntensity*40}px, ${(Math.random()-0.5)*shakeIntensity*40}px)`;
    } else {
        renderer.domElement.style.transform = 'translate(0,0)';
    }
    if (shakeIntensity > 0.4) shakeIntensity += (0.4 - shakeIntensity) * 0.1;   // 폭발 진동 감쇠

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
    } else if (currentTech === 'flame') {
        particles.rotation.set(0, 0, 0); // 불꽃은 세워둠
    } else if (currentTech === 'cube') {
        // 두 손 기울기를 따라 큐브가 함께 회전 (x·y는 정면으로 복귀)
        particles.rotation.x += (0 - particles.rotation.x) * 0.1;
        particles.rotation.y += (0 - particles.rotation.y) * 0.1;
        particles.rotation.z += (cubeTargetRotZ - particles.rotation.z) * 0.25;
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
