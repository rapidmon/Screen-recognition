## Description
SAT0RU is a cursed technique visualizer inspired by Jujutsu Kaisen 呪術廻戦. It combines MediaPipe Hands with Three.js to render volume-based cursed techniques driven by real-time webcam hand tracking.

![Demo GIF](https://github.com/user-attachments/assets/8ad2b871-02c0-4b97-95f3-34682e745be0)

## Features

Particles morph into different volumetric techniques depending on the detected hand gesture. Single-hand gestures and two-hand shapes are recognized separately — while two hands are visible, single-hand gestures are ignored.

### One-hand gestures

* **Secret Technique: Hollow Purple** — "Pinch" (thumb + index touching).
* **Domain Expansion: Infinite Void** — index + middle fingers up, ring down.
* **Reverse Cursed Technique: Red** — index finger pointing up.
* **Domain Expansion: Malevolent Shrine** — flat hand (all four fingers up).

### Two-hand shapes

* **Cursed Technique Lapse: Blue** — form a **circle** (⭕) with both hands (thumbs and index fingers touching). Hold the pose: the inner sphere charges up and grows, then bursts at 75% of the ring, leaving a wide orbiting ring.
* **Disaster Flames: Maximum Meteor** — hold both open hands together, pointing up (**prayer / 합장**), for a rising triangular pillar of fire.
* **Cursed Technique: Prism Cube** — frame a **square** (□) with both hands in an "L" shape (thumb + index extended). Tilt your hands to roll the cube in real time.

## Getting Started

### Prerequisites
A modern web browser (Chrome, Edge, Firefox) and a webcam.

### Installation
1.  **Clone the repo**
    ```bash
    git clone https://github.com/rapidmon/Screen-recognition.git
    cd Screen-recognition
    ```

2.  **Run the project**
    The webcam requires the page to be served over HTTP (opening `index.html` directly with `file://` will not work).
    **VS Code:** install the "Live Server" extension, right-click `index.html`, and select "Open with Live Server". Any static server (`npx serve`, `python -m http.server`) also works.

## Project Structure

| File | Purpose |
|------|---------|
| `index.html` | Markup, the Three.js `importmap`, and MediaPipe CDN scripts. |
| `index.css` | Styles. |
| `index.js`  | All logic — Three.js particle rendering, MediaPipe hand tracking, and gesture-to-technique mapping. |

Dependencies (Three.js, MediaPipe Hands) are loaded from CDNs at runtime, so there is no build step.
