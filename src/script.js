import * as THREE_original from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/examples/jsm/renderers/CSS3DRenderer.js';

// Create a mutable wrapper of the THREE namespace to bypass ES6 import immutability
const THREE = { ...THREE_original };

THREE.CSS3DRenderer = CSS3DRenderer;
THREE.CSS3DObject = CSS3DObject;
THREE.sRGBEncoding = 'srgb';

if (THREE.Texture && !THREE.Texture.prototype.hasOwnProperty('encoding')) {
  Object.defineProperty(THREE.Texture.prototype, 'encoding', {
    get() { return this.colorSpace === 'srgb' ? 'srgb' : 'srgb-linear'; },
    set(val) { this.colorSpace = (val === 'srgb' || val === 3001) ? 'srgb' : 'srgb-linear'; }
  });
}

if (THREE.WebGLRenderer && !THREE.WebGLRenderer.prototype.hasOwnProperty('outputEncoding')) {
  Object.defineProperty(THREE.WebGLRenderer.prototype, 'outputEncoding', {
    get() { return this.outputColorSpace === 'srgb' ? 'srgb' : 'srgb-linear'; },
    set(val) { this.outputColorSpace = (val === 'srgb' || val === 3001) ? 'srgb' : 'srgb-linear'; }
  });
}

window.THREE = THREE;
window.CSS3DRenderer = CSS3DRenderer;
window.CSS3DObject = CSS3DObject;

/* ==========================================================================
   SANJAY'S COZY STARLIT PORTFOLIO - 3D NARRATIVE ENGINE
   ========================================================================== */

// 1. Project Detail Data for Modals
const projectDetailsData = {
  sitecraft: {
    title: "SiteCraft UI",
    category: "Next-Gen Web Templates Library",
    projection: "Production-ready templates.",
    tags: ["React", "TailwindCSS", "Glassmorphism", "UI/UX"],
    description: `
      <h4>Architecture & Pipeline</h4>
      <p>SiteCraft UI provides developers and designers with production-ready layouts and AI-ready prompts for instant generation.</p>
      <br>
      <h4>Website</h4>
      <p><a href="https://sitecraft-ui.vercel.app/" target="_blank" style="color: #38bdf8; text-decoration: underline;">https://sitecraft-ui.vercel.app/</a></p>
    `
  },
  glow_finger: {
    title: "Glow Finger Draw",
    category: "Computer Vision Web Experience",
    projection: "Draw in mid-air, hands-free.",
    tags: ["MediaPipe", "Computer Vision", "Canvas API", "Interactive Art"],
    description: `
      <h4>Architecture & Pipeline</h4>
      <p>Engineered an interactive drawing experience using MediaPipe hand tracking to translate real-time physical finger movements into dynamic glowing digital art directly in the browser.</p>
      <br>
      <h4>Website</h4>
      <p><a href="https://glow-finger.vercel.app/" target="_blank" style="color: #38bdf8; text-decoration: underline;">https://glow-finger.vercel.app/</a></p>
    `
  },
  instagram_bot: {
    title: "Instagram Tech Bot",
    category: "Autonomous AI-Powered News Curation",
    projection: "AI news discovery to publishing.",
    tags: ["LLM Integration", "Automation", "Graph API", "System Architecture"],
    description: `
      <h4>Architecture & Pipeline</h4>
      <p>Engineered an end-to-end automation platform that discovers trending tech/AI news, uses LLMs to generate engaging captions, creates graphics, and posts autonomously via the Instagram Graph API.</p>
      <br>
      <h4>Repository & Resources</h4>
      <p>GitHub Repository: <a href="https://github.com/sanjay032007/instagram-tech-bot" target="_blank" style="color: #38bdf8; text-decoration: underline;">https://github.com/sanjay032007/instagram-tech-bot</a></p>
    `
  }
};

// 2. Document Elements Cache
let elements = {};

// 3. Three.js Core Variables
let scene, camera, renderer, clock;
let starField, emberField;
let starCount = 800;
let emberCount = 65;

let cssRenderer, cssObject;
let noiseTexture, woodTexture, pagesTexture;
let screenLight, kbLight;
let lampLight, lampLightCone, lampLightCone2;
let assistantSprite;
let beamL, beamR, beamMaterial;
let lastSelectedScene = 'hero';

// Mouse coordinates
let mouseX = 0, mouseY = 0;
let targetMouseX = 0, targetMouseY = 0;

// Dynamic lighting/fog color targets
let targetGlowColor = new THREE.Color("#05070f");

// Rebuilt procedural meshes
let deskGroup;
let monitorScreen;
let deskLamp;
let steamGroup;
let bookMeshes = [];
let flowerMeshes = [];
let keycapMeshes = [];
let powerLed;
let backgroundDesks = [];
let terminalTexture;

// Raycasting for click zoom-in
const raycaster = new THREE.Raycaster();
const mouseVec = new THREE.Vector2();
let isZoomedIn = false;

// Interpolated camera targets
let targetCamPos = new THREE.Vector3(0, 0.6, 7.8);
let targetLookAt = new THREE.Vector3(0, -0.3, 0);
let currentCamPos = new THREE.Vector3(0, 0.8, 8.5);
let currentLookAt = new THREE.Vector3(0, -0.2, 0);

// Screen texture mapping
let projectTextures = {};
let activeTextureKey = "sitecraft";
let currentLoadedTextureKey = "";

const projectImagePaths = {
  sitecraft: "assets/sitecraft.png",
  driveeasy: "assets/driveeasy.png",
  web_dev: "assets/web_dev.png",
  dubbing: "assets/speech_lab.png",
  dashboard: "assets/wealth_network.png",
  documentary: "assets/proj_documentary.png",
  game: "assets/proj_game.png",
  vault: "assets/proj_vault.png"
};

// Scroll targets for camera choreography
const scrollTargets = {
  hero: {
    camPos: new THREE.Vector3(0, 0.6, 7.8),
    lookAt: new THREE.Vector3(0, -0.3, 0),
    texture: "sitecraft",
    glowColor: "#05070f"
  },
  "trans-phase1": {
    camPos: new THREE.Vector3(0, 1.0, 9.0),
    lookAt: new THREE.Vector3(0, -0.1, 0),
    texture: "sitecraft",
    glowColor: "#0c0a07"
  },
  sitecraft: {
    camPos: new THREE.Vector3(-2.1, 0.25, 4.5),
    lookAt: new THREE.Vector3(0.5, -0.1, -0.7),
    texture: "sitecraft",
    glowColor: "#110f0a"
  },
  glow_finger: {
    camPos: new THREE.Vector3(2.1, 0.25, 4.5),
    lookAt: new THREE.Vector3(-0.5, -0.1, -0.7),
    texture: "glow_finger",
    glowColor: "#0d0f17"
  },
  "trans-phase2": {
    camPos: new THREE.Vector3(0, 1.0, 9.0),
    lookAt: new THREE.Vector3(0, -0.1, 0),
    texture: "instagram_bot",
    glowColor: "#0c0a07"
  },
  instagram_bot: {
    camPos: new THREE.Vector3(-2.1, 0.25, 4.5),
    lookAt: new THREE.Vector3(0.5, -0.1, -0.7),
    texture: "instagram_bot",
    glowColor: "#110f0a"
  },

  cta: {
    camPos: new THREE.Vector3(0, 2.2, 8.0),
    lookAt: new THREE.Vector3(0, -1.1, 0.8),
    texture: "sitecraft",
    glowColor: "#140a04"
  }
};

const mobileScrollTargets = {
  hero: {
    camPos: new THREE.Vector3(0, 0.8, 10.5),
    lookAt: new THREE.Vector3(0, -0.6, 0),
    texture: "sitecraft",
    glowColor: "#05070f"
  },
  "trans-phase1": {
    camPos: new THREE.Vector3(0, 1.2, 11.5),
    lookAt: new THREE.Vector3(0, -0.4, 0),
    texture: "sitecraft",
    glowColor: "#0c0a07"
  },
  sitecraft: {
    camPos: new THREE.Vector3(-0.4, 0.45, 7.2),
    lookAt: new THREE.Vector3(-0.4, -0.22, -0.6),
    texture: "sitecraft",
    glowColor: "#110f0a"
  },
  glow_finger: {
    camPos: new THREE.Vector3(-0.4, 0.45, 7.2),
    lookAt: new THREE.Vector3(-0.4, -0.22, -0.6),
    texture: "glow_finger",
    glowColor: "#0d0f17"
  },
  "trans-phase2": {
    camPos: new THREE.Vector3(0, 1.2, 11.5),
    lookAt: new THREE.Vector3(0, -0.4, 0),
    texture: "instagram_bot",
    glowColor: "#0c0a07"
  },
  instagram_bot: {
    camPos: new THREE.Vector3(-0.4, 0.45, 7.2),
    lookAt: new THREE.Vector3(-0.4, -0.22, -0.6),
    texture: "instagram_bot",
    glowColor: "#110f0a"
  },
  cta: {
    camPos: new THREE.Vector3(0, 2.5, 9.5),
    lookAt: new THREE.Vector3(0, -1.0, 1.0),
    texture: "sitecraft",
    glowColor: "#140a04"
  }
};

// ==========================================================================
// TEXTURE LOADER & FALLBACKS
// ==========================================================================
function preloadTextures() {
  const textureLoader = new THREE.TextureLoader();
  
  // Create terminal texture first
  terminalTexture = createTerminalTexture();
  
  // Create noise and wood textures for general materials usage
  noiseTexture = createNoiseTexture();
  woodTexture = createWoodTexture();
  pagesTexture = createPagesTexture();

  for (let key in projectImagePaths) {
    projectTextures[key] = terminalTexture;
  }
}

function createTerminalTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  
  // Fill deep dark blue/black
  ctx.fillStyle = "#070b14";
  ctx.fillRect(0, 0, 512, 512);
  
  // Terminal header bar
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, 512, 40);
  
  // Colored control dots
  ctx.fillStyle = "#ef4444";
  ctx.beginPath(); ctx.arc(20, 20, 6, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#eab308";
  ctx.beginPath(); ctx.arc(40, 20, 6, 0, Math.PI*2); ctx.fill();
  ctx.fillStyle = "#22c55e";
  ctx.beginPath(); ctx.arc(60, 20, 6, 0, Math.PI*2); ctx.fill();
  
  // Terminal Title
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 14px monospace";
  ctx.fillText("sanjay@stars:~/portfolio", 80, 25);
  
  // Command lines
  ctx.font = "bold 16px monospace";
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("sanjay@stars:~$ npm run dev", 20, 80);
  
  ctx.fillStyle = "#34d399";
  ctx.fillText("> creative-portfolio@3.0.0 dev", 20, 110);
  ctx.fillText("> webpack serve --mode development", 20, 130);
  
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("  > [vite] Dev server started...", 20, 170);
  ctx.fillText("  > Local:   http://localhost:5173/", 20, 200);
  
  ctx.fillStyle = "#c084fc";
  ctx.fillText("* Rebuilding 3D workspace environment...", 20, 260);
  ctx.fillStyle = "#eab308";
  ctx.fillText("ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬ÂÃƒâ€šÃ‚Â Twinkling Stars:  2000 active", 20, 290);
  ctx.fillText("ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬ÂÃƒâ€šÃ‚Â Drifting Embers:  220 particles", 20, 310);
  ctx.fillText("ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬ÂÃƒâ€šÃ‚Â Stacks of Books:  Compiled", 20, 330);
  ctx.fillText("ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬ÂÃƒâ€šÃ‚Â Glowing Flowers:  Planted", 20, 350);
  
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("Status: Ready to build in the stars.", 20, 410);
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText("Scroll to explore the universe...", 20, 440);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createNoiseTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const imgData = ctx.createImageData(128, 128);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const val = Math.floor(Math.random() * 255);
    imgData.data[i] = val;     // R
    imgData.data[i+1] = val;   // G
    imgData.data[i+2] = val;   // B
    imgData.data[i+3] = 16;    // A (subtle opacity/bump strength)
  }
  ctx.putImageData(imgData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

function createWoodTexture() {
  // Use 512x512 instead of 1024x1024 ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â halves memory usage and generation time
  const SIZE = 512;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  
  // 1. Warm wood mahogany/walnut base gradient
  const grad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  grad.addColorStop(0, "#674a32"); // walnut shadow
  grad.addColorStop(0.5, "#795a3c"); // restrained warm walnut
  grad.addColorStop(1, "#684a32"); // walnut heartwood
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SIZE, SIZE);
  
  // 2. Draw organic wood grain lines (every 8px instead of 6px = fewer iterations)
  ctx.lineWidth = 1.6;
  for (let i = -100; i < SIZE + 100; i += 8) {
    ctx.strokeStyle = `rgba(26, 12, 5, ${0.11 + Math.random() * 0.09})`;
    ctx.beginPath();
    for (let y = 0; y <= SIZE; y += 12) {
      const wave = Math.sin(y * 0.007 + i * 0.012) * 12 + 
                   Math.sin(y * 0.025) * 4;
      const x = i + wave;
      if (y === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  
  // 3. Add organic wood knots/whorls
  for (let k = 0; k < 2; k++) {
    const knotX = k === 0 ? SIZE * 0.7 : SIZE * 0.28;
    const knotY = k === 0 ? SIZE * 0.31 : SIZE * 0.74;
    ctx.strokeStyle = "rgba(22, 10, 4, 0.14)";
    for (let r = 6; r < 55; r += 10) {
      ctx.beginPath();
      ctx.ellipse(knotX, knotY, r * 0.55, r, 0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 4. Skip getImageData/putImageData pixel loop ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â too slow on 512x512; grain from step 2 is enough
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}


function createPagesTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  
  // Base yellowish paper color
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(0, 0, 16, 64);
  
  // Draw organic stacked pages lines
  ctx.fillStyle = "rgba(75, 50, 30, 0.18)";
  for (let y = 0; y < 64; y += 2) {
    ctx.fillRect(0, y, 16, 1);
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 4);
  return texture;
}

function createAssistantRobot() {
  // Helper geometry creators
  function roundedRectGeo(w, h, depth, r) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2);
    s.lineTo(w / 2 - r, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const geo = new THREE.ExtrudeGeometry(s, { 
      depth, 
      bevelEnabled: true, 
      bevelThickness: 0.03, 
      bevelSize: 0.03, 
      bevelSegments: 3 
    });
    geo.center();
    return geo;
  }

  function box(w, h, d, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function rbox(w, h, d, mat, r = 0.035) {
    const mesh = new THREE.Mesh(roundedRectGeo(w, h, d, Math.min(r, w / 2 - 0.01, h / 2 - 0.01)), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  // Premium High-Fidelity Physical PBR Materials
  // The companion is molded polymer with a few brushed-metal joints, not a chrome toy.
  const matCream = new THREE.MeshPhysicalMaterial({ color: 0xf2f0e9, roughness: 0.56, metalness: 0.0, clearcoat: 0.16, clearcoatRoughness: 0.32 });
  const matCreamDk = new THREE.MeshPhysicalMaterial({ color: 0xd4d4ce, roughness: 0.62, metalness: 0.0, clearcoat: 0.12, clearcoatRoughness: 0.36 });
  const matSlate = new THREE.MeshPhysicalMaterial({ color: 0x34404b, roughness: 0.48, metalness: 0.28, clearcoat: 0.12 });
  const matNavy = new THREE.MeshPhysicalMaterial({ color: 0x202a34, roughness: 0.52, metalness: 0.18, clearcoat: 0.12 });
  const matDark = new THREE.MeshPhysicalMaterial({ color: 0x111820, roughness: 0.58, metalness: 0.12, clearcoat: 0.08 });
  const matScreen = new THREE.MeshPhysicalMaterial({ color: 0x090d16, roughness: 0.04, metalness: 0.1, clearcoat: 1.0, clearcoatRoughness: 0.02, reflectivity: 0.95 });
  const matAccent = new THREE.MeshPhysicalMaterial({ color: 0xb7833d, metalness: 0.58, roughness: 0.34, clearcoat: 0.2, clearcoatRoughness: 0.22 });
  const matEye = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: 2.5, roughness: 0.1 });
  const matMouth = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.2 });
  const matArmLight = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.1, clearcoat: 0.4 });
  const matBadge = new THREE.MeshPhysicalMaterial({ color: 0x18232b, roughness: 0.48, metalness: 0.28, clearcoat: 0.12 });
  const matHighlight = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const robot = new THREE.Group();

  // 1. Legs
  function buildLeg(sign) {
    const leg = new THREE.Group();
    const hip = rbox(0.24, 0.12, 0.22, matDark);
    hip.position.y = -0.02;
    leg.add(hip);

    const thigh = rbox(0.26, 0.26, 0.24, matCream);
    thigh.position.y = -0.2;
    leg.add(thigh);

    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 16), matAccent);
    knee.position.y = -0.36;
    knee.castShadow = true;
    knee.receiveShadow = true;
    leg.add(knee);

    const shin = rbox(0.2, 0.26, 0.19, matSlate);
    shin.position.y = -0.54;
    leg.add(shin);

    const ankle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), matDark);
    ankle.position.y = -0.7;
    ankle.castShadow = true;
    ankle.receiveShadow = true;
    leg.add(ankle);

    const footGroup = new THREE.Group();
    const footGeo = roundedRectGeo(0.3, 0.14, 0.38, 0.06);
    const foot = new THREE.Mesh(footGeo, matDark);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, 0, 0.08);
    foot.castShadow = true;
    foot.receiveShadow = true;
    footGroup.add(foot);
    
    const footTread = rbox(0.28, 0.04, 0.09, matNavy, 0.015);
    footTread.position.set(0, -0.08, 0.15);
    footGroup.add(footTread);
    
    footGroup.position.y = -0.91;
    leg.add(footGroup);

    leg.position.x = sign * 0.19;
    return leg;
  }
  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  robot.add(legL, legR);

  // 2. Torso
  const torso = new THREE.Group();
  const chest = new THREE.Mesh(roundedRectGeo(0.76, 0.54, 0.46, 0.1), matCream);
  chest.castShadow = true;
  chest.receiveShadow = true;
  torso.add(chest);
  const chestPlate = rbox(0.42, 0.25, 0.035, matCreamDk, 0.045);
  chestPlate.position.set(0, 0.025, 0.245);
  torso.add(chestPlate);
  const chestDisplay = rbox(0.29, 0.085, 0.012, matScreen, 0.025);
  chestDisplay.position.set(0, 0.03, 0.27);
  torso.add(chestDisplay);
  const chestStatusMaterials = [
    new THREE.MeshStandardMaterial({ color: 0x48d1b5, emissive: 0x16a085, emissiveIntensity: 0.7 }),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xd97706, emissiveIntensity: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0x78baff, emissive: 0x2563eb, emissiveIntensity: 0.65 })
  ];
  chestStatusMaterials.forEach((material, index) => {
    const indicator = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), material);
    indicator.position.set((index - 1) * 0.065, 0.03, 0.281);
    torso.add(indicator);
  });

  const belt = rbox(0.44, 0.1, 0.44, matNavy);
  belt.position.y = -0.31;
  torso.add(belt);

  const skirt = rbox(0.5, 0.08, 0.48, matCreamDk, 0.03);
  skirt.position.y = -0.37;
  torso.add(skirt);

  torso.position.y = 0.32;
  robot.add(torso);

  // 3. Arms
  function buildArm(sign, withBadge) {
    const group = new THREE.Group();

    const pad = rbox(0.26, 0.22, 0.28, matNavy);
    pad.position.set(sign * 0.08, 0, 0);
    group.add(pad);

    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), matDark);
    joint.position.set(sign * 0.17, -0.09, 0);
    joint.castShadow = true;
    joint.receiveShadow = true;
    group.add(joint);

    const upper = rbox(0.19, 0.26, 0.19, matSlate);
    upper.position.set(sign * 0.19, -0.28, 0);
    group.add(upper);

    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), matAccent);
    elbow.position.set(sign * 0.19, -0.44, 0);
    elbow.castShadow = true;
    elbow.receiveShadow = true;
    group.add(elbow);

    const fore = rbox(0.18, 0.26, 0.18, matArmLight);
    fore.position.set(sign * 0.19, -0.62, 0);
    group.add(fore);

    if (withBadge) {
      const badge = rbox(0.1, 0.06, 0.005, matBadge, 0.012);
      badge.position.set(sign * 0.19, -0.6, 0.095);
      group.add(badge);
    }

    const hand = rbox(0.16, 0.14, 0.17, matDark, 0.025);
    hand.position.set(sign * 0.19, -0.77, 0);
    group.add(hand);

    group.position.set(sign * 0.29, 0.52, 0);
    return group;
  }
  const armL = buildArm(-1, false);
  const armR = buildArm(1, true);
  robot.add(armL, armR);

  // 4. Neck
  const neck = rbox(0.14, 0.08, 0.14, matNavy, 0.02);
  neck.position.y = 0.62;
  robot.add(neck);

  // 5. Head
  const head = new THREE.Group();
  const headShell = new THREE.Mesh(roundedRectGeo(1.32, 1.1, 1.05, 0.27), matCream);
  headShell.castShadow = true;
  headShell.receiveShadow = true;
  head.add(headShell);

  const visor = new THREE.Mesh(roundedRectGeo(0.66, 0.6, 0.08, 0.1), matScreen);
  visor.position.set(-0.26, 0.04, 0.53);
  visor.castShadow = true;
  visor.receiveShadow = true;
  head.add(visor);

  const eyeGeo = new THREE.SphereGeometry(0.095, 16, 16);
  const eyeL = new THREE.Mesh(eyeGeo, matEye);
  eyeL.position.set(-0.42, 0.09, 0.58);
  eyeL.scale.set(1, 1.25, 0.6);
  eyeL.castShadow = true;
  head.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = -0.1;
  head.add(eyeR);
  const eyes = [eyeL, eyeR];

  const highlightGeo = new THREE.SphereGeometry(0.022, 10, 10);
  const hlL = new THREE.Mesh(highlightGeo, matHighlight);
  hlL.position.set(-0.395, 0.13, 0.615);
  head.add(hlL);
  const hlR = hlL.clone();
  hlR.position.x = -0.075;
  head.add(hlR);
  const highlights = [hlL, hlR];

  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.012, 8, 16, Math.PI * 0.85),
    matMouth
  );
  mouth.position.set(-0.26, -0.1, 0.585);
  mouth.rotation.z = Math.PI * 1.075;
  mouth.castShadow = true;
  mouth.receiveShadow = true;
  head.add(mouth);

  function screw(x, y) {
    const s = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.009, 8, 16), matAccent);
    s.position.set(x, y, 0.565);
    s.castShadow = true;
    s.receiveShadow = true;
    return s;
  }
  head.add(screw(-0.57, 0.3), screw(0.03, 0.3), screw(-0.57, -0.24), screw(0.03, -0.24));

  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.047, 12, 24), matAccent);
  lensRing.rotation.y = Math.PI / 2;
  lensRing.position.set(0.59, 0, 0.07);
  lensRing.castShadow = true;
  lensRing.receiveShadow = true;
  head.add(lensRing);
  
  const lensFace = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), matCreamDk);
  lensFace.rotation.y = Math.PI / 2;
  lensFace.position.set(0.59, 0, 0.07);
  head.add(lensFace);
  
  const lensIris = new THREE.Mesh(new THREE.CircleGeometry(0.095, 20), matDark);
  lensIris.rotation.y = Math.PI / 2;
  lensIris.position.set(0.62, 0, 0.07);
  head.add(lensIris);
  
  const lensDot = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), matAccent);
  lensDot.rotation.y = Math.PI / 2;
  lensDot.position.set(0.635, 0, 0.07);
  head.add(lensDot);

  function vent(z) {
    const v = box(0.027, 0.08, 0.027, matNavy);
    v.position.set(0.46, 0.49, z);
    return v;
  }
  head.add(vent(0.07), vent(0.18), vent(0.28));

  head.position.y = 1.16;
  robot.add(head);

  // Soft glow drop shadow plane (offset Y by -0.97 to sit slightly above desk mat to prevent z-fighting)
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sctx = shadowCanvas.getContext("2d");
  const grad = sctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  grad.addColorStop(0.5, "rgba(0, 0, 0, 0.25)");
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = -0.97;

  const world = new THREE.Group();
  world.add(shadowMesh);
  world.add(robot);

  // Expose parts for animation
  world.userData = {
    robot: robot,
    head: head,
    torso: torso,
    armL: armL,
    armR: armR,
    legL: legL,
    legR: legR,
    shadowMesh: shadowMesh,
    eyes: eyes,
    highlights: highlights,
    jumpTimer: 0,
    originalY: -0.419,
    blinkTimer: 2.5 + Math.random() * 2.5,
    actionCooldown: 3 + Math.random() * 3,
    activeAction: null,
    waveTime: -1,
    scaleTarget: 1.0,
    walkTime: 0,
    walkBlend: 0,
    walkYaw: 0
  };

  const robotLight = new THREE.PointLight(0xfff4e0, 1.4, 3.5); // Dedicated direct warm-white light
  robotLight.position.set(0, 1.1, 0.5);
  world.add(robotLight);

  return world;
}
function createRoundedBoxGeometry(width, height, depth, radius, smoothness) {
  // Cap the radius at 40% of the smallest dimension to prevent shape self-intersection or negative extrusion depth
  const maxRadius = Math.min(width, height, depth) * 0.4;
  const r = Math.min(radius, maxRadius);
  
  // If the capped radius is too thin, fall back to standard BoxGeometry
  if (r < 0.002) {
    return new THREE.BoxGeometry(width, height, depth);
  }

  const shape = new THREE.Shape();
  const w = width - 2 * r;
  const h = depth - 2 * r;
  
  shape.moveTo(-w/2, -h/2);
  shape.lineTo(w/2, -h/2);
  shape.quadraticCurveTo(w/2 + r, -h/2, w/2 + r, -h/2 + r);
  shape.lineTo(w/2 + r, h/2 - r);
  shape.quadraticCurveTo(w/2 + r, h/2, w/2, h/2);
  shape.lineTo(-w/2, h/2);
  shape.quadraticCurveTo(-w/2 - r, h/2, -w/2 - r, h/2 - r);
  shape.lineTo(-w/2 - r, -h/2 + r);
  shape.quadraticCurveTo(-w/2 - r, -h/2, -w/2, -h/2);
  
  const extrudeSettings = {
    steps: 1,
    depth: height - 2 * r,
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelOffset: 0,
    bevelSegments: smoothness
  };
  
  try {
    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.center();
    geometry.rotateX(Math.PI / 2);
    return geometry;
  } catch (err) {
    console.warn("createRoundedBoxGeometry failed, using BoxGeometry fallback.", err);
    return new THREE.BoxGeometry(width, height, depth);
  }
}

// ==========================================================================
// THREE.JS 3D ENVIRONMENT INITIALIZATION
// ==========================================================================
function init3D() {
  const canvas = document.getElementById("three-canvas");
  if (!canvas) return;

  // Pre-load textures
  preloadTextures();

  // Create Scene
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05070f, 0.06);

  clock = new THREE.Clock();

  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;

  // Camera
  camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
  camera.position.copy(currentCamPos);

  const isMobileDevice = window.innerWidth < 768;

  // WebGL Renderer ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â antialias only on desktop (too costly on mobile)
  renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !isMobileDevice, powerPreference: "high-performance" });
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0); // Ensure alpha transparency is fully cleared to 0
  // Cap pixel ratio at 1.5 to prevent GPU overload on hi-DPI screens
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  // Generate procedural studio environment reflections
  createStudioEnvironment(renderer, scene);
  renderer.domElement.style.position = 'absolute';
  renderer.domElement.style.top = '0';
  renderer.domElement.style.left = '0';
  renderer.domElement.style.zIndex = '1';
  renderer.domElement.style.pointerEvents = 'none';

  // CSS3D Renderer (for interactive iframe)
  cssRenderer = new THREE.CSS3DRenderer();
  cssRenderer.setSize(width, height);
  cssRenderer.domElement.style.position = 'absolute';
  cssRenderer.domElement.style.top = '0';
  cssRenderer.domElement.style.left = '0';
  cssRenderer.domElement.style.zIndex = '2'; // CSS3D container on top
  cssRenderer.domElement.style.display = 'block';
  
  const container = document.querySelector('.cinematic-bg');
  if (container) {
    container.appendChild(cssRenderer.domElement);
  }

  // Studio Multi-Point Lighting System
  const ambientLight = new THREE.AmbientLight(0x1e293b, 0.7);
  scene.add(ambientLight);

  const studioFill = new THREE.HemisphereLight(0xc8dcff, 0x17232d, 0.55);
  scene.add(studioFill);

  const starDirectional = new THREE.DirectionalLight(0xfff4e0, 1.8);
  starDirectional.position.set(4, 7, 5);
  starDirectional.castShadow = true;
  starDirectional.shadow.bias = -0.0005;
  starDirectional.shadow.mapSize.width = 1024;
  starDirectional.shadow.mapSize.height = 1024;
  scene.add(starDirectional);

  // Subtle cool blue backlight (Rim Light) to illuminate object contours from behind
  const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
  rimLight.position.set(-4, 5, -5);
  scene.add(rimLight);

  // Soft Fill Light
  const fillLight = new THREE.DirectionalLight(0x818cf8, 0.6);
  fillLight.position.set(-5, 3, 4);
  scene.add(fillLight);

  // Dynamic Monitor Screen glow cast light on desk mat and keyboard
  screenLight = new THREE.PointLight(0xffffff, 0.0, 4, 1.8);
  screenLight.position.set(0, -0.4, 0.0);
  scene.add(screenLight);

  // Build the 3D Cozy Workspace
  build3DWorkspace();

  // Build Twinkling Starfield
  buildStarfield();

  // Build Cosmic Embers
  buildEmbers();

  // Listeners
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("click", onCanvasClick);
  window.addEventListener("resize", onWindowResize, { passive: true });

  // Trigger initial camera mapping
  updateCameraScrollInterpolation();

  // Disable iframe interaction by default (enabled only when zoomed in)
  toggleIframeInteraction(false);

  // Initialize Hologram Beams
  beamMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff4e0, // Match the warm eye glow
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const beamGeo = new THREE.CylinderGeometry(0.002, 0.06, 1.0, 8, 1, true);
  beamL = new THREE.Mesh(beamGeo, beamMaterial);
  beamR = new THREE.Mesh(beamGeo, beamMaterial);
  beamL.visible = false;
  beamR.visible = false;
  scene.add(beamL);
  scene.add(beamR);

  // Start loop
  animate();

  // Dismiss loading screen immediately after 1st painted frame
  requestAnimationFrame(() => {
    const loader = document.getElementById('site-loader');
    if (loader) {
      loader.style.opacity = '0';
      loader.style.pointerEvents = 'none';
      setTimeout(() => { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 400);
    }
  });
} // end init3D

// ==========================================================================
// PROCEDURAL STUDIO ENVIRONMENT & CONTACT SHADOW BUILDERS
// ==========================================================================
function createStudioEnvironment(renderer, scene) {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileCubemapShader();

  const envCanvas = document.createElement('canvas');
  envCanvas.width = 512;
  envCanvas.height = 256;
  const ctx = envCanvas.getContext('2d');

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 256);
  bgGrad.addColorStop(0, '#1e293b');
  bgGrad.addColorStop(0.5, '#0f172a');
  bgGrad.addColorStop(1, '#020617');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 512, 256);

  const softbox = ctx.createRadialGradient(256, 40, 5, 256, 40, 120);
  softbox.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  softbox.addColorStop(0.5, 'rgba(254, 243, 199, 0.45)');
  softbox.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = softbox;
  ctx.fillRect(0, 0, 512, 256);

  const keySpot = ctx.createRadialGradient(400, 80, 5, 400, 80, 90);
  keySpot.addColorStop(0, 'rgba(255, 237, 213, 0.7)');
  keySpot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = keySpot;
  ctx.fillRect(0, 0, 512, 256);

  const rimSpot = ctx.createRadialGradient(100, 80, 5, 100, 80, 90);
  rimSpot.addColorStop(0, 'rgba(186, 230, 253, 0.6)');
  rimSpot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rimSpot;
  ctx.fillRect(0, 0, 512, 256);

  const envTexture = new THREE.CanvasTexture(envCanvas);
  envTexture.mapping = THREE.EquirectangularReflectionMapping;

  const envMap = pmremGenerator.fromEquirectangular(envTexture).texture;
  scene.environment = envMap;

  envTexture.dispose();
  pmremGenerator.dispose();
}

let sharedContactShadowTexture = null;

function getSharedContactShadowTexture() {
  if (!sharedContactShadowTexture) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, "rgba(0, 0, 0, 0.55)");
    grad.addColorStop(0.5, "rgba(0, 0, 0, 0.22)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    sharedContactShadowTexture = new THREE.CanvasTexture(canvas);
  }
  return sharedContactShadowTexture;
}

function createContactShadow(width, height, x, y, z) {
  const shadowMat = new THREE.MeshBasicMaterial({ 
    map: getSharedContactShadowTexture(), 
    transparent: true, 
    depthWrite: false 
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(width, height), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, y, z);
  if (deskGroup) deskGroup.add(shadow);
}

// ==========================================================================
// PROCEDURAL ENVIRONMENT BUILDERS
// ==========================================================================
function build3DWorkspace() {
  keycapMeshes = [];
  // Main workspace group
  deskGroup = new THREE.Group();
  scene.add(deskGroup);

  // Quiet acoustic-panel backdrop gives the desk a believable room context.
  const studioWall = new THREE.Mesh(
    new THREE.BoxGeometry(20, 8, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x101620, roughness: 0.94, metalness: 0.01 })
  );
  studioWall.position.set(0, 0.35, -2.8);
  scene.add(studioWall);
  const wallSlatMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xb7a99a,
    roughness: 0.7,
    metalness: 0.02,
    map: woodTexture,
    bumpMap: woodTexture,
    bumpScale: 0.006
  });
  const wallSlatGeometry = new THREE.BoxGeometry(0.06, 4.2, 0.07);
  const wallSlatSpacing = window.innerWidth < 768 ? 0.48 : 0.3;
  for (let x = -3.25; x <= 3.25; x += wallSlatSpacing) {
    const slat = new THREE.Mesh(wallSlatGeometry, wallSlatMaterial);
    slat.position.set(x, 0.85, -2.68);
    scene.add(slat);
  }

  // General Shared Materials - Premium Physical Metal
  const metalMat = new THREE.MeshPhysicalMaterial({
    color: 0x475569, // Slightly darker space grey
    metalness: 0.95,
    roughness: 0.28,
    clearcoat: 0.1,
    clearcoatRoughness: 0.2
  });

  // 1. Wooden Desk (Detailed with Beveled Desktop Pad)
  const deskGeo = createRoundedBoxGeometry(5.2, 0.15, 3.2, 0.025, 3);
  const deskMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xffffff, // Let the walnut grain map define the surface color
    map: woodTexture,
    bumpMap: woodTexture,
    bumpScale: 0.014,
    roughness: 0.42,
    metalness: 0.02,
    envMapIntensity: 0.18,
    clearcoat: 0.28,
    clearcoatRoughness: 0.32,
    reflectivity: 0.28
  });
  const desk = new THREE.Mesh(deskGeo, deskMat);
  desk.position.y = -1.0;
  desk.castShadow = true;
  desk.receiveShadow = true;
  deskGroup.add(desk);

  // Large Premium Leather Desk Mat/Pad under Keyboard and Mouse
  const deskMatGeo = createRoundedBoxGeometry(2.4, 0.015, 1.1, 0.01, 2);
  const deskMatMaterial = new THREE.MeshPhysicalMaterial({ 
    color: 0x0f131a, // Premium midnight navy leather
    roughness: 0.55,
    metalness: 0.0,
    bumpMap: noiseTexture,
    bumpScale: 0.003,
    clearcoat: 0.18, // Subtle leather shine
    clearcoatRoughness: 0.35
  });
  const deskMatMesh = new THREE.Mesh(deskMatGeo, deskMatMaterial);
  deskMatMesh.position.set(0, -0.917, 0.45); // Flush on top of the desk
  deskMatMesh.receiveShadow = true;
  deskMatMesh.castShadow = true;
  deskGroup.add(deskMatMesh);

  // Add Soft Ambient Contact Shadows on the Desk
  createContactShadow(1.3, 0.55, 0, -0.916, 0.45);        // Keyboard
  createContactShadow(0.22, 0.32, 0.9, -0.916, 0.45);     // Mouse
  createContactShadow(0.35, 0.35, -1.0, -0.916, 0.5);      // Coffee Mug
  createContactShadow(0.55, 0.55, -2.0, -0.916, -0.8);    // Desk Lamp
  createContactShadow(0.55, 0.45, -1.45, -0.916, 0.45);   // Book Stack
  const legGeo = new THREE.CylinderGeometry(0.08, 0.06, 2.0, 8);
  const legMat = new THREE.MeshPhysicalMaterial({ 
    color: 0x0e1116, 
    roughness: 0.45,
    metalness: 0.8, // Cast iron/metal leg feel
    clearcoat: 0.1
  });
  const legOffsets = [
    [-2.4, -2.0, 1.4],
    [2.4, -2.0, 1.4],
    [-2.4, -2.0, -1.4],
    [2.4, -2.0, -1.4]
  ];
  legOffsets.forEach(pos => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(pos[0], pos[1], pos[2]);
    leg.castShadow = true;
    deskGroup.add(leg);
  });

  // Flat Grass/Moss Mat (Ground Level)
  const mossMatGeo = new THREE.BoxGeometry(100, 0.1, 100);
  const mossMat = new THREE.MeshStandardMaterial({ 
    color: 0x051a14, 
    roughness: 0.95,
    bumpMap: noiseTexture,
    bumpScale: 0.04
  });
  const moss = new THREE.Mesh(mossMatGeo, mossMat);
  moss.position.y = -3.05;
  moss.receiveShadow = true;
  scene.add(moss);

  // Cozy floor rug
  const rugGeo = new THREE.BoxGeometry(6.2, 0.02, 4.2);
  const rugMat = new THREE.MeshStandardMaterial({ 
    color: 0x111c24, 
    roughness: 0.9,
    bumpMap: noiseTexture,
    bumpScale: 0.03
  });
  const rug = new THREE.Mesh(rugGeo, rugMat);
  rug.position.set(0, -2.99, 0);
  rug.receiveShadow = true;
  scene.add(rug);

  // 2. High-Fidelity Monitor
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0, -0.925, -0.6); // relative to desk center
  deskGroup.add(monitorGroup);

  // Stand: Modern Dual-Prong Metallic Base leg stand
  const standGroup = new THREE.Group();
  
  const prongGeo = createRoundedBoxGeometry(0.05, 0.03, 0.45, 0.008, 2);
  const prong1 = new THREE.Mesh(prongGeo, metalMat);
  prong1.position.set(-0.25, 0.015, 0.1);
  prong1.rotation.y = 0.4;
  standGroup.add(prong1);
  
  const prong2 = prong1.clone();
  prong2.position.set(0.25, 0.015, 0.1);
  prong2.rotation.y = -0.4;
  standGroup.add(prong2);
  
  const columnGeo = createRoundedBoxGeometry(0.08, 0.65, 0.08, 0.015, 2);
  const column = new THREE.Mesh(columnGeo, metalMat);
  column.position.set(0, 0.325, -0.12);
  column.rotation.x = 0.15;
  standGroup.add(column);
  
  const hingeGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.1, 12);
  const hinge = new THREE.Mesh(hingeGeo, metalMat);
  hinge.position.set(0, 0.65, -0.15);
  hinge.rotation.z = Math.PI / 2;
  standGroup.add(hinge);
  
  monitorGroup.add(standGroup);

  // Front bezel frame (thin black borders on front)
  const bezelGeo = createRoundedBoxGeometry(2.26, 1.36, 0.02, 0.015, 3);
  const bezelMat = new THREE.MeshPhysicalMaterial({ 
    color: 0x15181e, // textured matte plastic
    roughness: 0.5,
    metalness: 0.1,
    clearcoat: 0.15,
    clearcoatRoughness: 0.2,
    bumpMap: noiseTexture,
    bumpScale: 0.003
  });
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  bezel.position.set(0, 0.9, -0.06);
  bezel.castShadow = true;
  monitorGroup.add(bezel);

  // Gold logo accent trim at the bottom bezel edge
  const logoTrimGeo = new THREE.BoxGeometry(2.26, 0.03, 0.022);
  const goldAccentMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xd97706, 
    metalness: 0.95, 
    roughness: 0.12,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1
  });
  const logoTrim = new THREE.Mesh(logoTrimGeo, goldAccentMat);
  logoTrim.position.set(0, 0.23, -0.059);
  monitorGroup.add(logoTrim);

  // Back panel casing (flat box backing)
  const backCasingGeo = createRoundedBoxGeometry(2.2, 1.3, 0.08, 0.025, 3);
  const backCasing = new THREE.Mesh(backCasingGeo, bezelMat);
  backCasing.position.set(0, 0.9, -0.1);
  backCasing.castShadow = true;
  monitorGroup.add(backCasing);

  // Curved back volume casing
  const curvedBackGeo = new THREE.SphereGeometry(0.5, 16, 16);
  const curvedBack = new THREE.Mesh(curvedBackGeo, bezelMat);
  curvedBack.scale.set(1.6, 1.2, 0.15);
  curvedBack.position.set(0, 0.9, -0.13);
  monitorGroup.add(curvedBack);

  // Monitor Screen (Solid background plane behind the iframe)
  const screenGeo = new THREE.PlaneGeometry(2.2, 1.3);
  const screenMat = new THREE.MeshStandardMaterial({ 
    color: 0x05070f,
    roughness: 0.8
  });
  monitorScreen = new THREE.Mesh(screenGeo, screenMat);
  monitorScreen.position.set(0, 0.9, -0.05);
  monitorGroup.add(monitorScreen);

  // Glossy screen glass panel overlay (highly physical clearcoated reflection layer with transmission)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.12,
    roughness: 0.06,
    metalness: 0.08,
    opacity: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02
  });
  const screenGlass = new THREE.Mesh(screenGeo, glassMat);
  screenGlass.position.set(0, 0.9, -0.049); // sit slightly in front of the screen plane
  screenGlass.raycast = () => {}; // Bypass raycasting so it doesn't block clicks to zoom
  monitorGroup.add(screenGlass);

  // Standby/Active indicator LED on the bottom right bezel edge
  const ledGeo = new THREE.SphereGeometry(0.007, 8, 8);
  const ledMat = new THREE.MeshBasicMaterial({ 
    color: 0x0ea5e9, // Bright cyan indicator matching default glow
    transparent: true,
    opacity: 0.85
  });
  powerLed = new THREE.Mesh(ledGeo, ledMat);
  powerLed.position.set(1.05, 0.23, -0.048);
  monitorGroup.add(powerLed);

  // Create CSS3D Iframe for the screen (defer external URL load slightly so it doesn't compete with initial paint)
  const iframe = document.createElement('iframe');
  iframe.loading = 'lazy';
  iframe.style.width = '1024px';
  iframe.style.height = '605px';
  iframe.style.border = 'none';
  iframe.style.pointerEvents = 'none';
  iframe.style.display = 'block';
  iframe.style.opacity = '1';
  iframe.id = 'screen-iframe';
  setTimeout(() => {
    if (!iframe.src) iframe.src = 'https://sitecraft-ui.vercel.app/';
  }, 900);

  cssObject = new THREE.CSS3DObject(iframe);
  // Scale to fit screenGeo size (2.2 x 1.3 units)
  cssObject.scale.set(2.2/1024, 1.3/605, 1);
  cssObject.position.set(0, 0.9, -0.048); // Sit slightly in front of monitorScreen (z = -0.05)
  monitorGroup.add(cssObject);

  const monitorCableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.72, -0.58, -0.74),
    new THREE.Vector3(0.84, -0.65, -0.58),
    new THREE.Vector3(0.87, -0.82, -0.4),
    new THREE.Vector3(0.78, -0.91, -0.18),
    new THREE.Vector3(0.45, -0.91, 0.08)
  ]);
  const monitorCable = new THREE.Mesh(
    new THREE.TubeGeometry(monitorCableCurve, 28, 0.012, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x171a20, roughness: 0.82, metalness: 0.02 })
  );
  monitorCable.castShadow = true;
  deskGroup.add(monitorCable);

  // 3. Custom Mechanical Keyboard Builder
  const kbGroup = new THREE.Group();
  kbGroup.position.set(0, -0.917, 0.45); // sits flush on desk mat
  deskGroup.add(kbGroup);

  // Anodized Aluminum Keyboard Case
  const caseGeo = createRoundedBoxGeometry(1.15, 0.04, 0.42, 0.01, 2);
  const caseMat = new THREE.MeshPhysicalMaterial({ 
    color: 0x111827, // Frosted space grey
    roughness: 0.3,
    metalness: 0.9, // Metallic body
    clearcoat: 0.3,
    clearcoatRoughness: 0.15
  });
  const kbCase = new THREE.Mesh(caseGeo, caseMat);
  kbCase.position.y = 0.02;
  kbCase.castShadow = true;
  kbGroup.add(kbCase);

  // Glowing RGB PCB/plate line (MeshStandardMaterial with high emissive intensity)
  const pcbGeo = new THREE.BoxGeometry(1.1, 0.005, 0.38);
  const pcbMat = new THREE.MeshStandardMaterial({ 
    color: 0x0f172a,
    emissive: 0x7c8790,
    emissiveIntensity: 0.22,
    roughness: 0.2
  });
  const pcb = new THREE.Mesh(pcbGeo, pcbMat);
  pcb.position.y = 0.035;
  pcb.receiveShadow = true;
  kbGroup.add(pcb);

  // Dynamic keyboard underglow light bleed bleed out from keycaps gaps
  kbLight = new THREE.PointLight(0x0ea5e9, 0.0, 0.8, 2.0);
  kbLight.position.set(0, 0.05, 0);
  kbGroup.add(kbLight);

  // Keyboard keycaps grid generator
  const keyRows = 5;
  const keyCols = 15;
  const keyWidth = 0.058;
  const keyHeight = 0.015;
  const keyDepth = 0.058;
  const gap = 0.012;
  const keyGeo = createRoundedBoxGeometry(keyWidth, keyHeight, keyDepth, 0.005, 1);

  const keyDarkMat = new THREE.MeshStandardMaterial({ color: 0x121620, roughness: 0.5, metalness: 0.05 });
  const keyLightMat = new THREE.MeshStandardMaterial({ color: 0xc7c5bd, roughness: 0.62, metalness: 0.0 });
  const keyAccentMat = new THREE.MeshStandardMaterial({ color: 0x9b7547, roughness: 0.58, metalness: 0.04 });

  const startX = -((keyCols - 1) * (keyWidth + gap)) / 2;
  const startZ = -((keyRows - 1) * (keyDepth + gap)) / 2;

  for (let r = 0; r < keyRows; r++) {
    for (let c = 0; c < keyCols; c++) {
      const rowAngle = (r - 2) * 0.02;

      let keyMat = keyDarkMat;
      if ((r + c) % 5 === 0) keyMat = keyLightMat;
      if ((r === 0 && c === 0) || (r === 2 && c === 14)) {
        keyMat = keyAccentMat;
      }

      const key = new THREE.Mesh(keyGeo, keyMat);

      // Spacebar is wider!
      if (r === 4 && c === 7) {
        const spacebarGeo = createRoundedBoxGeometry(keyWidth * 4.5, keyHeight, keyDepth, 0.003, 1);
        const spacebar = new THREE.Mesh(spacebarGeo, keyAccentMat);
        spacebar.position.set(0, 0.04 + keyHeight/2, startZ + r * (keyDepth + gap));
        spacebar.castShadow = false;
        spacebar.userData = { originalY: spacebar.position.y, pressTimer: 0 };
        keycapMeshes.push(spacebar);
        kbGroup.add(spacebar);
        c += 2; // skip columns
        continue;
      }
      if (r === 4 && (c === 6 || c === 8 || c === 9)) {
        continue; // skip keys under spacebar
      }

      key.position.set(
        startX + c * (keyWidth + gap),
        0.04 + keyHeight/2 + Math.sin(rowAngle) * 0.004,
        startZ + r * (keyDepth + gap)
      );
      key.castShadow = false;
      key.userData = { originalY: key.position.y, pressTimer: 0 };
      keycapMeshes.push(key);
      kbGroup.add(key);
    }
  }

  // 4. Curved Ergonomic Mouse Builder
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(0.9, -0.917, 0.45);
  deskGroup.add(mouseGroup);

  const mouseBodyMat = new THREE.MeshPhysicalMaterial({ 
    color: 0x151c28, // Matches deep dark metal
    roughness: 0.45,
    metalness: 0.1,
    clearcoat: 0.25,
    clearcoatRoughness: 0.2
  });

  // Flat base plate (beveled ergonomic glide)
  const mouseBaseGeo = createRoundedBoxGeometry(0.12, 0.015, 0.22, 0.004, 2);
  const mouseBase = new THREE.Mesh(mouseBaseGeo, mouseBodyMat);
  mouseBase.position.y = 0.0075;
  mouseBase.castShadow = true;
  mouseBase.receiveShadow = true;
  mouseGroup.add(mouseBase);

  // Curved top shell (Ergonomic profile)
  const shellGeo = new THREE.SphereGeometry(0.065, 32, 32);
  const mouseShell = new THREE.Mesh(shellGeo, mouseBodyMat);
  mouseShell.scale.set(1.0, 0.6, 1.7);
  mouseShell.position.set(0, 0.025, -0.01);
  mouseShell.castShadow = true;
  mouseShell.receiveShadow = true;
  mouseGroup.add(mouseShell);

  // scroll wheel (Gold metallic)
  const wheelGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.01, 24);
  const scrollWheel = new THREE.Mesh(wheelGeo, goldAccentMat);
  scrollWheel.position.set(0, 0.048, 0.05);
  scrollWheel.rotation.z = Math.PI / 2;
  mouseGroup.add(scrollWheel);

  // Split clicks separator gap line
  const splitGeo = new THREE.BoxGeometry(0.002, 0.002, 0.08);
  const splitLine = new THREE.Mesh(splitGeo, new THREE.MeshBasicMaterial({ color: 0x0f172a }));
  splitLine.position.set(0, 0.046, 0.05);
  mouseGroup.add(splitLine);

  // 5. Coffee Mug & Liquid (With floating animated steam)
  const cupGroup = new THREE.Group();
  cupGroup.position.set(-1.0, -0.925, 0.5);
  deskGroup.add(cupGroup);

  // Mug Body: Glossy porcelain (using MeshPhysicalMaterial for clean specular reflections)
  const cupGeo = new THREE.CylinderGeometry(0.1, 0.08, 0.22, 32);
  const cupMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xfcfbf7, // Glossy bone china
    roughness: 0.12, 
    metalness: 0.05,
    clearcoat: 1.0, // Glazed ceramic sheen
    clearcoatRoughness: 0.05,
    reflectivity: 0.9
  });
  const cup = new THREE.Mesh(cupGeo, cupMat);
  cup.position.y = 0.11;
  cup.castShadow = true;
  cupGroup.add(cup);

  // Handle
  const handleGeo = new THREE.TorusGeometry(0.06, 0.02, 16, 32, Math.PI);
  const handle = new THREE.Mesh(handleGeo, cupMat);
  handle.position.set(-0.1, 0.11, 0);
  handle.rotation.z = Math.PI / 2;
  cupGroup.add(handle);

  // Coffee liquid level inside the cup (MeshPhysicalMaterial for liquid reflections)
  const coffeeGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.01, 32);
  const coffeeMat = new THREE.MeshPhysicalMaterial({ 
    color: 0x1f0e05, 
    roughness: 0.05,
    metalness: 0.1,
    clearcoat: 1.0,
    reflectivity: 0.9
  });
  const coffee = new THREE.Mesh(coffeeGeo, coffeeMat);
  coffee.position.y = 0.19; // recessed down from the rim
  cupGroup.add(coffee);

  // Floating Steam Particle Group
  steamGroup = new THREE.Group();
  steamGroup.position.set(-1.0, -0.7, 0.5);
  deskGroup.add(steamGroup);

  for (let i = 0; i < 6; i++) {
    const scale = 0.015 + (i % 3) * 0.008;
    const steamLineGeo = new THREE.SphereGeometry(scale * 1.5, 12, 12);
    // Unique material per steam puff to allow individual opacity shifting
    const uniqueSteamMat = new THREE.MeshBasicMaterial({ 
      color: 0xf1f5f9, 
      transparent: true, 
      opacity: 0.03 + (6 - i) * 0.015,
      depthWrite: false
    });
    const steamLine = new THREE.Mesh(steamLineGeo, uniqueSteamMat);
    // Stagger heights and random offsets
    steamLine.position.set(
      (Math.random() - 0.5) * 0.05, 
      i * 0.08, 
      (Math.random() - 0.5) * 0.05
    );
    steamLine.scale.set(0.4, 1.8, 0.4); // Vertically elongated wisp of steam
    steamLine.rotation.set(
      (Math.random() - 0.5) * 0.1,
      Math.random() * Math.PI,
      (Math.random() - 0.5) * 0.15
    );
    steamGroup.add(steamLine);
  }

  // 6. Cozy Desk Lamp (Detailed Brushed Brass with MeshPhysicalMaterial)
  deskLamp = new THREE.Group();
  deskLamp.position.set(-2.0, -0.925, -0.8);
  deskGroup.add(deskLamp);

  // Base (premium beveled square base plate)
  const lampBaseGeo = createRoundedBoxGeometry(0.36, 0.04, 0.36, 0.012, 2);
  const lampBaseMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xc89d3c, // Polished brushed brass
    roughness: 0.2, 
    metalness: 0.95, // Highly metallic
    clearcoat: 0.9,
    clearcoatRoughness: 0.15,
    reflectivity: 1.0
  });
  const lampBase = new THREE.Mesh(lampBaseGeo, lampBaseMat);
  lampBase.position.y = 0.02;
  lampBase.castShadow = true;
  lampBase.receiveShadow = true;
  deskLamp.add(lampBase);

  // Pivot Joints (high-poly smooth cylinders)
  const jointGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.08, 24);
  const joint1 = new THREE.Mesh(jointGeo, lampBaseMat);
  joint1.position.set(0.04, 0.08, 0.04);
  joint1.rotation.z = Math.PI / 2;
  joint1.castShadow = true;
  deskLamp.add(joint1);

  const joint2 = new THREE.Mesh(jointGeo, lampBaseMat);
  joint2.position.set(0.2, 0.76, 0.15);
  joint2.rotation.z = Math.PI / 2;
  joint2.castShadow = true;
  deskLamp.add(joint2);

  // Angled Arm segments
  const arm1Geo = new THREE.CylinderGeometry(0.02, 0.02, 0.8, 16);
  const arm1 = new THREE.Mesh(arm1Geo, lampBaseMat);
  arm1.position.set(0.1, 0.4, 0.1);
  arm1.rotation.z = -0.2;
  arm1.castShadow = true;
  arm1.receiveShadow = true;
  deskLamp.add(arm1);

  const arm2Geo = new THREE.CylinderGeometry(0.016, 0.016, 0.7, 16);
  const arm2 = new THREE.Mesh(arm2Geo, lampBaseMat);
  arm2.position.set(0.3, 0.9, 0.2);
  arm2.rotation.z = -0.6;
  arm2.castShadow = true;
  arm2.receiveShadow = true;
  deskLamp.add(arm2);

  // Shade (Brushed brass outer, white interior - high-poly cone)
  const shadeGeo = new THREE.ConeGeometry(0.25, 0.35, 32, 1, true);
  const lampShade = new THREE.Mesh(shadeGeo, lampBaseMat);
  lampShade.position.set(0.55, 1.15, 0.3);
  lampShade.rotation.z = -1.4;
  lampShade.castShadow = true;
  lampShade.receiveShadow = true;
  deskLamp.add(lampShade);

  const shadeInnerGeo = new THREE.ConeGeometry(0.245, 0.34, 32, 1, true);
  const shadeInnerMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xfffcf0, 
    roughness: 0.6,
    clearcoat: 0.1
  });
  const shadeInner = new THREE.Mesh(shadeInnerGeo, shadeInnerMat);
  shadeInner.position.set(0.54, 1.14, 0.3);
  shadeInner.rotation.z = -1.4;
  shadeInner.castShadow = true;
  deskLamp.add(shadeInner);

  // Light Bulb (high-poly smooth sphere)
  const bulbGeo = new THREE.SphereGeometry(0.07, 16, 16);
  const bulbMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xfffbeb,
    emissive: 0xffa24d,
    emissiveIntensity: 6.0,
    roughness: 0.1,
    clearcoat: 1.0
  });
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.position.set(0.54, 1.05, 0.3);
  deskLamp.add(bulb);

  // Warm glowing desk light (SpotLight cone for realism)
  lampLight = new THREE.SpotLight(0xffa24d, 5.0, 10, Math.PI / 4.5, 0.95, 1.5);
  lampLight.position.set(0.54, 1.08, 0.3);
  const lampTarget = new THREE.Object3D();
  lampTarget.position.set(0.54, -1.0, 0.5);
  scene.add(lampTarget);
  lampLight.target = lampTarget;
  lampLight.castShadow = false;
  lampLight.shadow.bias = -0.002;
  lampLight.shadow.mapSize.width = 1024;  // Reduced from 2048
  lampLight.shadow.mapSize.height = 1024; // Reduced from 2048

  deskLamp.add(lampLight);

  // Volumetric cozy light beam cone (MeshBasicMaterial with transparency and additive blending)
  const coneGeo = new THREE.ConeGeometry(0.48, 1.6, 16, 1, true);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffa24d,
    transparent: true,
    opacity: 0.07,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  lampLightCone = new THREE.Mesh(coneGeo, coneMat);
  lampLightCone.position.set(0.54, 0.25, 0.3);
  lampLightCone.rotation.x = 0.12; // tilt forward slightly matching target
  deskLamp.add(lampLightCone);

  // Second soft outer volumetric light cone
  const coneGeo2 = new THREE.ConeGeometry(0.64, 1.6, 16, 1, true);
  const coneMat2 = new THREE.MeshBasicMaterial({
    color: 0xffedd5,
    transparent: true,
    opacity: 0.03,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  lampLightCone2 = new THREE.Mesh(coneGeo2, coneMat2);
  lampLightCone2.position.set(0.54, 0.25, 0.3);
  lampLightCone2.rotation.x = 0.12;
  deskLamp.add(lampLightCone2);

  // Soft bulb glow glare flare ring
  const flareGeo = new THREE.RingGeometry(0.0, 0.22, 16);
  const flareMat = new THREE.MeshBasicMaterial({
    color: 0xffedd5,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const flare = new THREE.Mesh(flareGeo, flareMat);
  flare.position.set(0.54, 1.05, 0.31);
  flare.rotation.y = Math.PI / 2;
  deskLamp.add(flare);

  // 7. Towering Book Stacks (Framing Viewport Left & Right)
  createBookStack(-6.5, -3.0, 2.0, 10, true);
  createBookStack(6.5, -3.0, 2.0, 10, false);

  // 8. Glowing Flowers (Foreground ground)
  createGlowingFlowers();

  // 9. Background Workspaces
  createBackgroundBuilders();

  // 10. Interactive Assistant Companion
  assistantSprite = createAssistantRobot();
  // Positioned on top of the books stack initially on the left side of the desk mat
  assistantSprite.position.set(-1.45, -0.419, 0.45);
  assistantSprite.scale.set(1, 1, 1);
  assistantSprite.visible = true;
  Object.assign(assistantSprite.userData, {
    jumpTimer: 0,
    originalY: -0.419,
    transitPhase: null,
    transitGoalX: -1.85,
    transitSafeX: -2.3,
    transitStartX: -2.3
  });
  deskGroup.add(assistantSprite);

  // Stack of books on the desk for the robot to sit/stand on
  createDeskBookStack();
}

function createBookStack(x, startY, z, count, isLeft) {
  let currentY = startY;
  const bookColors = [
    0x4a2520, // oxblood leather
    0x263a33, // forest cloth
    0x263348, // ink blue
    0x594432, // tobacco brown
    0x6a5130, // antique ochre
    0x33343a  // charcoal cloth
  ];
  const spineDetailMat = new THREE.MeshPhysicalMaterial({ color: 0xc4a56a, roughness: 0.48, metalness: 0.12, clearcoat: 0.12 });

  const pageMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xfbf6eb, // Ivory / cream paper
    map: pagesTexture,
    bumpMap: pagesTexture,
    bumpScale: 0.008,
    roughness: 0.75,
    metalness: 0.0
  }); // Cream-colored paper pages with stacked lines

  for (let i = 0; i < count; i++) {
    const bookWidth = 1.35 + Math.random() * 0.3;
    const bookHeight = 0.17 + Math.random() * 0.1;
    const bookDepth = 0.95 + Math.random() * 0.2;

    const bookGroup = new THREE.Group();
    const rotY = (Math.random() - 0.5) * 0.15;
    const offsetX = (Math.random() - 0.5) * 0.06;
    const offsetZ = (Math.random() - 0.5) * 0.06;

    bookGroup.position.set(x + offsetX, currentY + bookHeight / 2, z + offsetZ);
    bookGroup.rotation.y = rotY;

    // Cover (Slightly larger than pages, beveled spine)
    const coverGeo = createRoundedBoxGeometry(bookWidth, bookHeight, bookDepth, 0.015, 1);
    const color = bookColors[Math.floor(Math.random() * bookColors.length)];
    const coverMat = new THREE.MeshPhysicalMaterial({ 
      color: color, 
      roughness: 0.65, 
      metalness: 0.05,
      bumpMap: noiseTexture,
      bumpScale: 0.003,
      clearcoat: 0.15,
      clearcoatRoughness: 0.35
    });
    const cover = new THREE.Mesh(coverGeo, coverMat);
    cover.castShadow = true;
    cover.receiveShadow = true;
    bookGroup.add(cover);

    if (window.innerWidth >= 768) {
      const spineLabel = new THREE.Mesh(
        new THREE.BoxGeometry(bookWidth * 0.42, bookHeight * 0.28, 0.008),
        spineDetailMat
      );
      spineLabel.position.set(0, 0, bookDepth / 2 + 0.006);
      bookGroup.add(spineLabel);
      const spineBandGeo = new THREE.BoxGeometry(bookWidth * 0.9, Math.max(0.008, bookHeight * 0.035), 0.008);
      [-0.34, 0.34].forEach((offset) => {
        const band = new THREE.Mesh(spineBandGeo, spineDetailMat);
        band.position.set(0, offset * bookHeight, bookDepth / 2 + 0.006);
        bookGroup.add(band);
      });
    }

    // Page Block (Slightly inset inside the cover)
    const pageWidth = bookWidth - 0.04;
    const pageHeight = bookHeight - 0.03;
    const pageDepth = bookDepth - 0.04;
    const pagesGeo = new THREE.BoxGeometry(pageWidth, pageHeight, pageDepth);
    const pages = new THREE.Mesh(pagesGeo, pageMat);
    // Offset pages slightly so the opening is recessed realistically
    pages.position.set(isLeft ? 0.015 : -0.015, 0, 0.015);
    bookGroup.add(pages);

    scene.add(bookGroup);
    bookMeshes.push(bookGroup);

    currentY += bookHeight;
  }
}

function createDeskBookStack() {
  const stack = new THREE.Group();
  stack.position.set(-1.45, -0.917, 0.45); // Centered next to keyboard on the desk mat

  const goldAccentMat = new THREE.MeshPhysicalMaterial({ 
    color: 0xd97706, 
    metalness: 0.95, 
    roughness: 0.12,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1
  });
  
  // Book 1 (bottom) - Terracotta
  const book1 = new THREE.Group();
  const book1Geo = createRoundedBoxGeometry(0.36, 0.045, 0.28, 0.01, 2);
  const book1Mat = new THREE.MeshPhysicalMaterial({ 
    color: 0x5a1b0c, // Rich leather terracotta
    roughness: 0.65, 
    metalness: 0.05, 
    clearcoat: 0.2, 
    clearcoatRoughness: 0.4
  });
  const cover1 = new THREE.Mesh(book1Geo, book1Mat);
  cover1.castShadow = true;
  cover1.receiveShadow = true;
  book1.add(cover1);
  
  const pages1Geo = new THREE.BoxGeometry(0.34, 0.035, 0.26);
  const pages1Mat = new THREE.MeshPhysicalMaterial({ 
    color: 0xfaf6eb, // warm ivory pages
    roughness: 0.75,
    metalness: 0.0
  });
  const pages1 = new THREE.Mesh(pages1Geo, pages1Mat);
  pages1.position.set(0.005, 0, 0.005);
  book1.add(pages1);
  
  // Gold lettering strip on bottom book spine
  const goldSpine1Geo = new THREE.BoxGeometry(0.01, 0.046, 0.22);
  const goldSpine1 = new THREE.Mesh(goldSpine1Geo, goldAccentMat);
  goldSpine1.position.set(-0.178, 0, 0); // Spine edge
  book1.add(goldSpine1);
  
  book1.position.y = 0.0225;
  stack.add(book1);
  
  // Book 2 (top) - Navy
  const book2 = new THREE.Group();
  const book2Geo = createRoundedBoxGeometry(0.32, 0.04, 0.24, 0.01, 2);
  const book2Mat = new THREE.MeshPhysicalMaterial({ 
    color: 0x0f2240, // Premium dark library navy
    roughness: 0.65, 
    metalness: 0.05, 
    clearcoat: 0.2, 
    clearcoatRoughness: 0.4
  });
  const cover2 = new THREE.Mesh(book2Geo, book2Mat);
  cover2.castShadow = true;
  cover2.receiveShadow = true;
  book2.add(cover2);
  
  const pages2Geo = new THREE.BoxGeometry(0.30, 0.03, 0.22);
  const pages2 = new THREE.Mesh(pages2Geo, pages1Mat);
  pages2.position.set(0.005, 0, 0.005);
  book2.add(pages2);
  
  // Gold lettering strip on top book spine
  const goldSpine2Geo = new THREE.BoxGeometry(0.01, 0.041, 0.18);
  const goldSpine2 = new THREE.Mesh(goldSpine2Geo, goldAccentMat);
  goldSpine2.position.set(-0.158, 0, 0); // Spine edge
  book2.add(goldSpine2);
  
  // Ribbon bookmark draping down from pages
  const ribbonGeo = new THREE.BoxGeometry(0.03, 0.005, 0.08);
  const ribbonMat = new THREE.MeshPhysicalMaterial({ color: 0x991b1b, roughness: 0.8, clearcoat: 0.1 });
  const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
  ribbon.position.set(0.14, -0.015, 0.10);
  ribbon.rotation.x = 0.5; // drape downwards
  book2.add(ribbon);
  
  book2.position.set(0.02, 0.045 + 0.02, -0.01);
  book2.rotation.y = 0.08;
  stack.add(book2);
  
  deskGroup.add(stack);
}

function createGlowingFlowers() {
  const flowerColors = [
    0xb58aa7, // dusty mauve
    0x92b2b2, // muted blue-green
    0xd4b978, // soft butter yellow
    0xc58d83  // faded rose
  ];

  const allPositions = [
    { x: -3.5, z: 0.4, count: 3 },
    { x: 3.5, z: 0.4, count: 3 },
    { x: -5.4, z: 1.8, count: 3 },
    { x: 5.4, z: 1.8, count: 3 }
  ];
  const positions = window.innerWidth < 768 ? allPositions.slice(0, 2) : allPositions;
  const flowerPetalGeo = new THREE.SphereGeometry(1, 12, 10);
  const flowerCenterGeo = new THREE.SphereGeometry(1, 12, 10);
  const flowerPetalMaterials = new Map();
  const stemGeo = new THREE.CylinderGeometry(1, 1, 1, 8);
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x28513c, roughness: 0.9, bumpMap: noiseTexture, bumpScale: 0.008 });
  const leafGeo = new THREE.SphereGeometry(1, 12, 8);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x315b43, roughness: 0.86, bumpMap: noiseTexture, bumpScale: 0.005 });
  const flowerCenterMat = new THREE.MeshStandardMaterial({
    color: 0xfff1b8,
    emissive: 0xfacc15,
    emissiveIntensity: 0.22,
    roughness: 0.55
  });
  const petalTransform = new THREE.Object3D();
  const planterMat = new THREE.MeshPhysicalMaterial({ color: 0x555c61, roughness: 0.58, metalness: 0.02, clearcoat: 0.12 });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x30241b, roughness: 1 });

  positions.forEach(group => {
    const planter = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.135, 0.25, 20, 1, true), planterMat);
    planter.position.set(group.x, -2.875, group.z);
    planter.castShadow = true;
    planter.receiveShadow = true;
    scene.add(planter);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20), soilMat);
    soil.rotation.x = -Math.PI / 2;
    soil.position.set(group.x, -2.75, group.z);
    scene.add(soil);
    const planterRim = new THREE.Mesh(new THREE.TorusGeometry(0.153, 0.012, 8, 24), planterMat);
    planterRim.rotation.x = Math.PI / 2;
    planterRim.position.set(group.x, -2.75, group.z);
    scene.add(planterRim);

    for (let i = 0; i < group.count; i++) {
      const offsetX = (Math.random() - 0.5) * 0.22;
      const offsetZ = (Math.random() - 0.5) * 0.22;

      const fx = group.x + offsetX;
      const fz = group.z + offsetZ;
      const fy = -2.75;

      const stemHeight = 0.25 + Math.random() * 0.45;
      const plant = new THREE.Group();
      plant.position.set(fx, fy + stemHeight / 2, fz);
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.scale.set(0.012, stemHeight, 0.012);
      stem.rotation.x = (Math.random() - 0.5) * 0.15;
      stem.rotation.z = (Math.random() - 0.5) * 0.15;
      plant.add(stem);

      [-1, 1].forEach((side) => {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.set(side * 0.055, -stemHeight * 0.12, 0.015);
        leaf.scale.set(0.075, 0.16, 0.022);
        leaf.rotation.z = side * 0.62;
        leaf.rotation.x = side * 0.18;
        plant.add(leaf);
      });
      scene.add(plant);

      const bloomSize = 0.08 + Math.random() * 0.05;
      const color = flowerColors[Math.floor(Math.random() * flowerColors.length)];
      if (!flowerPetalMaterials.has(color)) {
        flowerPetalMaterials.set(color, new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.08,
          roughness: 0.6
        }));
      }
      const petalMat = flowerPetalMaterials.get(color);
      const bloom = new THREE.Group();
      const petals = new THREE.InstancedMesh(flowerPetalGeo, petalMat, 5);
      for (let petalIndex = 0; petalIndex < 5; petalIndex++) {
        const angle = (petalIndex / 5) * Math.PI * 2;
        petalTransform.position.set(Math.cos(angle) * bloomSize * 0.52, Math.sin(angle) * bloomSize * 0.52, 0);
        petalTransform.rotation.set(0, 0, angle);
        petalTransform.scale.set(bloomSize * 0.62, bloomSize * 0.42, bloomSize * 0.45);
        petalTransform.updateMatrix();
        petals.setMatrixAt(petalIndex, petalTransform.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
      bloom.add(petals);
      const center = new THREE.Mesh(flowerCenterGeo, flowerCenterMat);
      center.scale.setScalar(bloomSize * 0.28);
      center.position.z = bloomSize * 0.3;
      bloom.add(center);

      bloom.position.set(fx, fy + stemHeight, fz);
      scene.add(bloom);

      flowerMeshes.push({
        bloom: bloom,
        stem: plant,
        baseX: fx,
        baseZ: fz,
        baseY: fy + stemHeight,
        offset: Math.random() * Math.PI * 2,
        baseScale: 1.0,
        currentScale: 1.0
      });
    }
  });
}

function createBackgroundBuilders() {
  const bgPositions = [
    { x: -14, y: -2.8, z: -18, color: 0x38bdf8 },
    { x: 12, y: -2.8, z: -16, color: 0xa855f7 },
    { x: -7, y: -2.8, z: -25, color: 0xeab308 },
    { x: 9, y: -2.8, z: -21, color: 0xf43f5e }
  ];

  bgPositions.forEach(pos => {
    const bgGroup = new THREE.Group();
    bgGroup.position.set(pos.x, pos.y, pos.z);
    scene.add(bgGroup);

    // Simple desk
    const deskGeo = new THREE.BoxGeometry(2.4, 0.08, 1.4);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x07090d, roughness: 0.8 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.y = 0.5;
    bgGroup.add(desk);

    // Simple monitor frame
    const monGeo = new THREE.BoxGeometry(0.8, 0.5, 0.04);
    const monFrame = new THREE.Mesh(monGeo, deskMat);
    monFrame.position.set(0, 0.9, -0.2);
    bgGroup.add(monFrame);

    // Glowing screen (Standard material with emissive glow)
    const scrGeo = new THREE.PlaneGeometry(0.76, 0.46);
    const scrMat = new THREE.MeshStandardMaterial({ 
      color: 0x05070f, 
      emissive: pos.color,
      emissiveIntensity: 1.5,
      roughness: 0.2
    });
    const screen = new THREE.Mesh(scrGeo, scrMat);
    screen.position.set(0, 0.9, -0.17);
    bgGroup.add(screen);

    // Lamp bulb
    const bulbGeo = new THREE.SphereGeometry(0.06, 6, 6);
    const bulbMat = new THREE.MeshStandardMaterial({ 
      color: 0xffedd5,
      emissive: 0xffedd5,
      emissiveIntensity: 2.0
    });
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(-0.55, 1.1, 0.1);
    bgGroup.add(bulb);



    backgroundDesks.push(bgGroup);
  });
}

// ==========================================================================
// STARFIELD & COSMIC EMBERS (Twinkle particles)
// ==========================================================================
function buildStarfield() {
  const starGeom = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  const starScale = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    const r = 16 + Math.random() * 45;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    starPos[i * 3 + 2] = r * Math.cos(phi) - 6;

    starScale[i] = 0.05 + Math.random() * 0.18;
  }

  starGeom.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  starGeom.setAttribute("scale", new THREE.BufferAttribute(starScale, 1));

  const starCanvas = document.createElement("canvas");
  starCanvas.width = starCanvas.height = 64;
  const starContext = starCanvas.getContext("2d");
  const starGradient = starContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  starGradient.addColorStop(0, "rgba(255,255,255,1)");
  starGradient.addColorStop(0.24, "rgba(255,255,255,.8)");
  starGradient.addColorStop(1, "rgba(255,255,255,0)");
  starContext.fillStyle = starGradient;
  starContext.fillRect(0, 0, 64, 64);
  const starTexture = new THREE.CanvasTexture(starCanvas);

  const starMat = new THREE.PointsMaterial({
    color: 0xffffff,
    map: starTexture,
    size: 0.2,
    transparent: true,
    opacity: 0.62,
    alphaTest: 0.02,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  starField = new THREE.Points(starGeom, starMat);
  scene.add(starField);
}

function buildEmbers() {
  const emberGeom = new THREE.BufferGeometry();
  const emberPos = new Float32Array(emberCount * 3);

  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 30;
    emberPos[i * 3 + 1] = (Math.random() - 0.5) * 30;
    emberPos[i * 3 + 2] = (Math.random() - 0.5) * 15;
  }

  emberGeom.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));

  const emberCanvas = document.createElement("canvas");
  emberCanvas.width = emberCanvas.height = 64;
  const emberContext = emberCanvas.getContext("2d");
  const emberGradient = emberContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  emberGradient.addColorStop(0, "rgba(255,255,255,.95)");
  emberGradient.addColorStop(0.22, "rgba(255,255,255,.55)");
  emberGradient.addColorStop(1, "rgba(255,255,255,0)");
  emberContext.fillStyle = emberGradient;
  emberContext.fillRect(0, 0, 64, 64);
  const emberTexture = new THREE.CanvasTexture(emberCanvas);

  const emberMat = new THREE.PointsMaterial({
    color: 0xeab308, // Warm amber
    map: emberTexture,
    size: 0.2,
    transparent: true,
    opacity: 0.4,
    alphaTest: 0.02,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  emberField = new THREE.Points(emberGeom, emberMat);
  scene.add(emberField);
}

// ==========================================================================
// SCROLL CAMERA CHOREOGRAPHY
// ==========================================================================
const PROJECT_GLOW_COLORS = {
  hero: 0x000000,
  "trans-phase1": 0x000000,
  sitecraft: 0xe58c35,     // warm sunset orange
  glow_finger: 0xa855f7,   // purple
  instagram_bot: 0x0ea5e9, // sky blue
  cta: 0x000000
};
const _scrollColorA = new THREE.Color();
const _scrollColorB = new THREE.Color();
let _cachedSectionOffsets = [];
let _cachedIsMobile = false;

function updateCameraScrollInterpolation() {
  if (!_cachedSectionOffsets.length) {
    updateMaxScrollCache();
  }
  const sections = _cachedSectionOffsets;
  if (!sections.length) return;

  const scrollTop = _cachedScrollY || window.scrollY;

  // Find scroll index range using cached offsets (zero layout reflow)
  let idx = 0;
  for (let i = 0; i < sections.length - 1; i++) {
    const currentSec = sections[i];
    const nextSec = sections[i + 1];
    if (scrollTop >= currentSec.offsetTop && scrollTop < nextSec.offsetTop) {
      idx = i;
      break;
    }
    if (scrollTop >= nextSec.offsetTop) {
      idx = i + 1;
    }
  }

  const currentSec = sections[idx];
  const nextSec = sections[idx + 1] || currentSec;

  let t = 0;
  const range = nextSec.offsetTop - currentSec.offsetTop;
  if (range > 0) {
    t = (scrollTop - currentSec.offsetTop) / range;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
  }

  const curKey = currentSec.id;
  const nextKey = nextSec.id;

  const targetsSource = _cachedIsMobile ? mobileScrollTargets : scrollTargets;
  const curTarget = targetsSource[curKey] || targetsSource.hero;
  const nextTarget = targetsSource[nextKey] || curTarget;

  // Interpolate camera values
  targetCamPos.copy(curTarget.camPos).lerp(nextTarget.camPos, t);
  targetLookAt.copy(curTarget.lookAt).lerp(nextTarget.lookAt, t);

  // Active texture logic
  activeTextureKey = (t < 0.5) ? curTarget.texture : nextTarget.texture;

  const curGlow = PROJECT_GLOW_COLORS[curKey] || 0x000000;
  const nextGlow = PROJECT_GLOW_COLORS[nextKey] || curGlow;
  _scrollColorA.setHex(curGlow);
  _scrollColorB.setHex(nextGlow);

  // Dynamic Monitor Screen glow cast light on desk mat and keyboard
  if (screenLight) {
    screenLight.color.copy(_scrollColorA).lerp(_scrollColorB, t);
    const curInt = (curGlow === 0x000000) ? 0.0 : 1.35;
    const nextInt = (nextGlow === 0x000000) ? 0.0 : 1.35;
    screenLight.intensity = THREE.MathUtils.lerp(curInt, nextInt, t);
  }

  // Dynamic Keyboard Backlight color and intensity bleed
  if (kbLight) {
    kbLight.color.copy(_scrollColorA).lerp(_scrollColorB, t);
    const curInt = (curGlow === 0x000000) ? 0.0 : 0.22;
    const nextInt = (nextGlow === 0x000000) ? 0.0 : 0.22;
    kbLight.intensity = THREE.MathUtils.lerp(curInt, nextInt, t);
  }
}

// ==========================================================================
// EVENTS & RAYCASTING
// ==========================================================================
// Toggle Iframe Pointer Events
function toggleIframeInteraction(enable) {
  const iframe = document.getElementById('screen-iframe');
  if (iframe) {
    if (enable) {
      iframe.style.pointerEvents = 'auto';
      if (cssRenderer && cssRenderer.domElement) {
        cssRenderer.domElement.style.pointerEvents = 'auto';
      }
    } else {
      iframe.style.pointerEvents = 'none';
      if (cssRenderer && cssRenderer.domElement) {
        cssRenderer.domElement.style.pointerEvents = 'none';
      }
    }
  }
}

function onMouseMove(e) {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  targetMouseX = (e.clientX / width) * 2 - 1;
  targetMouseY = -(e.clientY / height) * 2 + 1;
}

function onCanvasClick(event) {
  // Ignore clicks on UI elements (nav, buttons, text, modals)
  if (event.target.closest('.main-nav') || 
      event.target.closest('.scrolly-container') || 
      event.target.closest('.modal-overlay')) {
    return;
  }

  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  mouseVec.x = (event.clientX / width) * 2 - 1;
  mouseVec.y = -(event.clientY / height) * 2 + 1;

  raycaster.setFromCamera(mouseVec, camera);

  // Check if user clicked on the interactive 3D companion mascot
  if (assistantSprite) {
    const robotHits = raycaster.intersectObject(assistantSprite, true);
    if (robotHits.length > 0) {
      console.log("Companion mascot clicked! Triggering wave and jump.");
      assistantSprite.userData.waveTime = 0;
      assistantSprite.userData.jumpTimer = 0.5;
      return; // Handled click, prevent screen zoom action
    }
  }

  const intersects = raycaster.intersectObject(monitorScreen);
  
  console.log("Canvas clicked. Mouse coords:", mouseVec.x.toFixed(3), mouseVec.y.toFixed(3), "Intersects found:", intersects.length);

  if (intersects.length > 0) {
    if (!isZoomedIn) {
      isZoomedIn = true;
      console.log("Zooming in. Target position will be set.");
      const screenWorldPos = new THREE.Vector3();
      monitorScreen.getWorldPosition(screenWorldPos);
      
      // Zoom close to monitor screen (adjust distance on mobile to prevent horizontal clipping)
      const isMobile = window.innerWidth < 768;
      const zoomDistance = isMobile ? 3.6 : 1.6;
      targetCamPos.set(screenWorldPos.x, screenWorldPos.y, screenWorldPos.z + zoomDistance);
      targetLookAt.copy(screenWorldPos);
      toggleIframeInteraction(true); // Enable interaction!
    } else {
      isZoomedIn = false;
      console.log("Zoomed in, now zooming out.");
      updateCameraScrollInterpolation();
      toggleIframeInteraction(false); // Disable interaction
    }
  } else {
    if (isZoomedIn) {
      isZoomedIn = false;
      console.log("Clicked outside while zoomed in, zooming out.");
      updateCameraScrollInterpolation();
      toggleIframeInteraction(false); // Disable interaction
    }
  }
}

function onWindowResize() {
  const width = document.documentElement.clientWidth;
  const height = document.documentElement.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  renderer.setPixelRatio(1);
  if (cssRenderer) {
    cssRenderer.setSize(width, height);
  }
  updateMaxScrollCache();
}

// ==========================================================================
// RENDER LOOP & ANIMATE
// ==========================================================================
let _cachedScrollY = 0;
let _cachedMaxScrollDoc = 1;

let _cssDirty = true;
const _lastCssCamPos = new THREE.Vector3(Infinity, Infinity, Infinity);
const _lastCssLookAt = new THREE.Vector3(Infinity, Infinity, Infinity);
let _cachedBgLights = null;
let _lastScrollRatioBg = -1;

function updateMaxScrollCache() {
  _cachedIsMobile = window.innerWidth < 768;
  _cachedMaxScrollDoc = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const els = document.querySelectorAll(".story-section, .phase-transition");
  _cachedSectionOffsets = Array.from(els, (el) => ({ id: el.id, offsetTop: el.offsetTop }));
  _cssDirty = true;
}

const _finalCamPos = new THREE.Vector3();
let _shadowFrameCounter = 0;

function animate() {
  requestAnimationFrame(animate);
  if (document.hidden) return;

  const delta = Math.min(clock.getDelta(), 0.05);
  const time = clock.getElapsedTime();

  // 1. Mouse drift interpolation (frame-rate independent)
  const mouseLerp = 1 - Math.exp(-6.0 * delta);
  mouseX += (targetMouseX - mouseX) * mouseLerp;
  mouseY += (targetMouseY - mouseY) * mouseLerp;

  // 2. Camera scroll LERPing (frame-rate independent for 60Hz/120Hz smoothness)
  const camRate = isZoomedIn ? 8.0 : 6.5;
  const camLerp = 1 - Math.exp(-camRate * delta);
  currentCamPos.lerp(targetCamPos, camLerp);
  currentLookAt.lerp(targetLookAt, camLerp);

  // Smooth parallax offset + subtle cinematic idle breathing sway (only when not zoomed in)
  _finalCamPos.copy(currentCamPos);
  if (!isZoomedIn) {
    const swayX = Math.sin(time * 0.4) * 0.035;
    const swayY = Math.cos(time * 0.5) * 0.025;
    _finalCamPos.x += mouseX * 0.4 + swayX;
    _finalCamPos.y += mouseY * 0.3 + swayY;
  }

  camera.position.copy(_finalCamPos);
  camera.lookAt(currentLookAt);

  // Refresh shadow map periodically (every 8 frames) instead of every frame
  _shadowFrameCounter = (_shadowFrameCounter + 1) & 7;
  if (_shadowFrameCounter === 0) {
    renderer.shadowMap.needsUpdate = true;
  }

  // 3. Rotate space stars
  if (starField) {
    starField.rotation.y = time * 0.012 + mouseX * 0.04;
    starField.rotation.x = mouseY * 0.04;
    starField.position.y = _cachedScrollY * 0.002;
    starField.material.opacity = 0.55 + Math.sin(time * 1.6) * 0.2;
  }

  // 4. Float and drift gold embers (half-rate GPU buffer upload)
  if (emberField) {
    if ((_shadowFrameCounter & 1) === 0) {
      const positions = emberField.geometry.attributes.position.array;
      for (let i = 0; i < emberCount; i++) {
        positions[i * 3 + 1] += 0.022 + Math.sin(time + i) * 0.004;
        positions[i * 3] += Math.cos(time * 0.4 + i) * 0.006;

        if (positions[i * 3 + 1] > 18) {
          positions[i * 3 + 1] = -18;
          positions[i * 3] = (Math.random() - 0.5) * 30;
        }
      }
      emberField.geometry.attributes.position.needsUpdate = true;
    }
    emberField.position.y = _cachedScrollY * 0.004;

    emberField.rotation.y = -time * 0.008 + mouseX * 0.03;
    emberField.rotation.x = -mouseY * 0.03;
  }

  // 5. Sway glowing flowers, scale them on scroll (blooming), and add breathing pulse
  if (flowerMeshes.length > 0) {
    const scrollRatio = _cachedScrollY / _cachedMaxScrollDoc;
    
    flowerMeshes.forEach(flower => {
      // sway stem
      const swayX = Math.sin(time * 1.4 + flower.offset) * 0.04;
      const swayZ = Math.cos(time * 1.1 + flower.offset) * 0.04;
      flower.stem.rotation.x = swayX;
      flower.stem.rotation.z = swayZ;

      // sway bloom directly
      flower.bloom.position.x = flower.baseX + Math.sin(time * 1.4 + flower.offset) * 0.06;
      flower.bloom.position.z = flower.baseZ + Math.cos(time * 1.1 + flower.offset) * 0.06;

      // blooming scale + bioluminescent organic breathing pulse
      const targetScale = flower.baseScale * (0.6 + scrollRatio * 0.8);
      const pulse = 1.0 + Math.sin(time * 1.6 + flower.offset) * 0.08;
      flower.currentScale += (targetScale - flower.currentScale) * 0.06;
      const finalScale = flower.currentScale * pulse;
      flower.bloom.scale.set(finalScale, finalScale, finalScale);
      
    });
  }

  // 5a. Flicker cozy lamp light
  if (lampLight && lampLightCone) {
    const flicker = 0.96 + Math.sin(time * 65.0) * 0.02 + Math.cos(time * 30.0) * 0.015;
    if (lampLightCone.material) {
      lampLightCone.material.opacity = 0.07 * flicker;
    }
    if (lampLightCone2 && lampLightCone2.material) {
      lampLightCone2.material.opacity = 0.03 * flicker;
    }
  }

  // 5b. Animate steam drifting and fading from coffee cup (billowy vapor physics)
  if (steamGroup) {
    steamGroup.children.forEach((steamLine, idx) => {
      // drift upward
      steamLine.position.y += 0.0022;
      // wobble sway (using sine waves on X and Z for 3D air currents)
      steamLine.position.x = Math.sin(time * 2.0 + idx * 2.2) * 0.02;
      steamLine.position.z = Math.cos(time * 1.5 + idx * 1.8) * 0.015;
      
      // rotate wisp as it rises
      steamLine.rotation.y = time * 0.4 + idx;
      steamLine.rotation.z = Math.sin(time * 1.2 + idx) * 0.08;
      
      // fade out as it goes high
      const progress = steamLine.position.y / 0.45; // max height of 0.45
      const baseOpacity = 0.03 + (6 - (idx % 3)) * 0.015;
      steamLine.material.opacity = Math.max(0, baseOpacity * (1.0 - progress));
      
      // puff expands non-uniformly (wispy convective expansion)
      const currentScale = 0.6 + progress * 2.2;
      steamLine.scale.set(currentScale * 0.45, currentScale * 1.8, currentScale * 0.45);

      // Reset when too high
      if (progress >= 1.0) {
        steamLine.position.y = 0;
        steamLine.position.x = (Math.random() - 0.5) * 0.03;
        steamLine.position.z = (Math.random() - 0.5) * 0.03;
      }
    });
  }

  // 5c. Pulse monitor bezel LED power indicator
  if (powerLed) {
    powerLed.material.opacity = 0.45 + Math.sin(time * 2.2) * 0.4;
  }

  // 5d. Animate mechanical keyboard typing (ghostly typing animation)
  if (keycapMeshes.length > 0) {
    // Randomly trigger typing on keycaps
    if (Math.random() < 0.12) {
      const k = keycapMeshes[Math.floor(Math.random() * keycapMeshes.length)];
      if (k.userData.pressTimer <= 0) {
        k.userData.pressTimer = 1.0;
      }
    }

    keycapMeshes.forEach(key => {
      if (key.userData.pressTimer > 0) {
        key.userData.pressTimer -= 0.16; // rapid keystroke release
        // curve dip (press down then return)
        const dip = Math.sin(key.userData.pressTimer * Math.PI) * 0.004;
        key.position.y = key.userData.originalY - dip;
      } else {
        key.position.y = key.userData.originalY;
      }
    });
  }

  // 6. Dynamic background workspaces glow intensity on scroll (cached lights)
  if (backgroundDesks.length > 0) {
    if (!_cachedBgLights) {
      _cachedBgLights = [];
      backgroundDesks.forEach(bgGroup => {
        bgGroup.traverse(child => {
          if (child.isPointLight) _cachedBgLights.push(child);
        });
      });
    }
    const scrollRatio = _cachedScrollY / _cachedMaxScrollDoc;
    if (Math.abs(scrollRatio - _lastScrollRatioBg) > 0.002) {
      _lastScrollRatioBg = scrollRatio;
      const bgIntensity = 0.15 + scrollRatio * 0.5;
      for (let i = 0; i < _cachedBgLights.length; i++) {
        _cachedBgLights[i].intensity = bgIntensity;
      }
    }
  }

  // 7. Screen dynamic textures and terminal flicker
  // No textures or flicker needed, iframe is permanently displayed via hole punching
  
  // 8. Update fog colors
  scene.fog.color.lerp(targetGlowColor, 0.04);

  // 9. Animate assistant floating/bobbing & dynamic speech bubble position
  if (assistantSprite) {
    // Check active scene/project to determine if we should be zoomed in
    const currentScene = elements.body.getAttribute("data-active-scene") || "hero";
    const isRobotZoomed = isZoomedIn || currentScene === "sitecraft" || currentScene === "glow_finger" || currentScene === "instagram_bot";
    const userData = assistantSprite.userData;

    const destinationX = currentScene === "hero" && window.innerWidth >= 768 ? 2.0 : -1.85;
    let targetX = destinationX;
    let targetY = -0.419; // sits on the book stack (feet bottom at -0.832)
    let targetZ = 0.45; // beside the computer monitor
    const crossingZ = -1.55;

    // Long lateral moves use a one-way route behind the monitor and around the lamp.
    if (!userData.transitPhase && window.innerWidth >= 768 && Math.abs(destinationX - assistantSprite.position.x) > 2.4) {
      userData.transitGoalX = destinationX;
      if (destinationX < assistantSprite.position.x) {
        userData.transitSafeX = -2.3;
        userData.transitPhase = "step-back";
      } else {
        userData.transitStartX = -2.3;
        userData.transitSafeX = 1.5;
        userData.transitPhase = "avoid-lamp";
      }
    }
    if (userData.transitPhase === "avoid-lamp") {
      targetX = userData.transitStartX;
      targetZ = 0.45;
      if (Math.abs(assistantSprite.position.x - userData.transitStartX) < 0.08) userData.transitPhase = "step-back";
    } else if (userData.transitPhase === "step-back") {
      targetX = assistantSprite.position.x;
      targetZ = crossingZ;
      if (Math.abs(assistantSprite.position.z - crossingZ) < 0.1) userData.transitPhase = "cross-behind";
    } else if (userData.transitPhase === "cross-behind") {
      targetX = userData.transitSafeX;
      targetZ = crossingZ;
      if (Math.abs(assistantSprite.position.x - userData.transitSafeX) < 0.08) userData.transitPhase = "clear-lamp";
    } else if (userData.transitPhase === "clear-lamp") {
      targetX = userData.transitSafeX;
      targetZ = 0.45;
      if (Math.abs(assistantSprite.position.z - 0.45) < 0.1) userData.transitPhase = "approach";
    } else if (userData.transitPhase === "approach") {
      targetX = userData.transitGoalX;
      targetZ = 0.45;
      if (Math.abs(assistantSprite.position.x - userData.transitGoalX) < 0.08) {
        userData.transitPhase = null;
      }
    }

    const isTraveling = Math.abs(targetX - assistantSprite.position.x) > 0.02 ||
      Math.abs(targetZ - assistantSprite.position.z) > 0.02 || Boolean(userData.transitPhase);
    userData.walkBlend += ((isTraveling ? 1 : 0) - userData.walkBlend) * Math.min(1, delta * 8);
    if (isTraveling) userData.walkTime += delta * 10;
    if (isTraveling) {
      userData.jumpTimer = 0;
      userData.activeAction = null;
    }
    let walkYawTarget = 0;
    if (isTraveling) {
      const moveX = targetX - assistantSprite.position.x;
      const moveZ = targetZ - assistantSprite.position.z;
      if (Math.abs(moveX) > Math.abs(moveZ)) walkYawTarget = moveX > 0 ? Math.PI / 2 : -Math.PI / 2;
      else if (moveZ < 0) walkYawTarget = Math.PI;
    }
    const yawDelta = THREE.MathUtils.euclideanModulo(walkYawTarget - userData.walkYaw + Math.PI, Math.PI * 2) - Math.PI;
    userData.walkYaw += yawDelta * Math.min(1, delta * 8);

    // Smooth position LERP
    const animSpeed = 1 - Math.exp(-(isRobotZoomed ? 5.0 : 3.0) * delta);
    assistantSprite.position.x += (targetX - assistantSprite.position.x) * animSpeed;
    assistantSprite.position.z += (targetZ - assistantSprite.position.z) * animSpeed;

    const robot = userData.robot;
    const armL = userData.armL;
    const armR = userData.armR;

    // Blinking animation
    userData.blinkTimer -= delta;
    const closing = userData.blinkTimer < 0.12 && userData.blinkTimer > 0;
    const blinkPhase = closing ? Math.abs(Math.sin((0.12 - userData.blinkTimer) / 0.12 * Math.PI)) : 0;
    const eyeScaleY = 1.25 - blinkPhase * 1.1;
    userData.eyes.forEach((e) => (e.scale.y = eyeScaleY));
    userData.highlights.forEach((h) => (h.visible = eyeScaleY > 0.4));
    if (userData.blinkTimer <= 0) userData.blinkTimer = 2.5 + Math.random() * 2.5;

    // Autonomous actions triggers
    if (!isTraveling && userData.waveTime < 0 && !userData.activeAction) {
      userData.actionCooldown -= delta;
      if (userData.actionCooldown <= 0) {
        const ACTION_TYPES = ["jump", "spin", "stretch"];
        const ACTION_DURATIONS = { jump: 0.7, spin: 0.9, stretch: 1.1 };
        const type = ACTION_TYPES[Math.floor(Math.random() * ACTION_TYPES.length)];
        userData.activeAction = { type, t: 0, duration: ACTION_DURATIONS[type] };
      }
    }

    if (userData.activeAction) {
      userData.activeAction.t += delta;
      if (userData.activeAction.t >= userData.activeAction.duration) {
        userData.activeAction = null;
        userData.actionCooldown = 4 + Math.random() * 4;
      }
    }

    // Waving animation trigger
    if (userData.waveTime >= 0) {
      userData.waveTime += delta;
      robot.rotation.z = Math.sin(userData.waveTime * 12) * 0.14 * Math.max(0, 1 - userData.waveTime);
      armR.rotation.x = -Math.sin(userData.waveTime * 10) * 0.5 * Math.max(0, 1 - userData.waveTime);
      if (userData.waveTime > 1) userData.waveTime = -1;
    } else {
      robot.rotation.z += (0 - robot.rotation.z) * 0.1;
      if (!userData.activeAction) {
        const stride = Math.sin(userData.walkTime) * 0.32 * userData.walkBlend;
        armR.rotation.x += (stride * 0.55 - armR.rotation.x) * 0.15;
        armL.rotation.x += (-stride * 0.55 - armL.rotation.x) * 0.15;
        userData.legR.rotation.x += (-stride - userData.legR.rotation.x) * 0.15;
        userData.legL.rotation.x += (stride - userData.legL.rotation.x) * 0.15;
      }
    }

    // Process bobbing and extra action Y offset
    const bob = Math.sin(time * 1.6) * 0.05;
    let extraY = 0;

    if (userData.activeAction?.type === "jump") {
      const p = userData.activeAction.t / userData.activeAction.duration;
      const hopPhase = p < 0.5 ? p * 2 : (p - 0.5) * 2;
      extraY = Math.sin(hopPhase * Math.PI) * (p < 0.5 ? 0.32 : 0.2);
      armL.rotation.x = -extraY * 1.2;
      armR.rotation.x = -extraY * 1.2;
    } else if (userData.activeAction?.type === "stretch") {
      const p = userData.activeAction.t / userData.activeAction.duration;
      const reach = Math.sin(p * Math.PI);
      armL.rotation.x = -reach * 2.4;
      armR.rotation.x = -reach * 2.4;
      extraY = reach * 0.08;
    }

    // Set position and scale locally on the robot group
    if (userData.jumpTimer > 0) {
      userData.jumpTimer -= delta;
      const jumpY = Math.sin((userData.jumpTimer / 0.5) * Math.PI) * 0.08;
      robot.position.y = bob + extraY + jumpY;
      const squish = 1.0 + Math.sin((userData.jumpTimer / 0.5) * Math.PI) * 0.15;
      robot.scale.set(1.0 / squish, 1.0 * squish, 1.0);
    } else {
      robot.position.y = bob + extraY;
      robot.scale.set(1, 1, 1);
    }

    // Spin action rotation
    if (userData.activeAction?.type === "spin") {
      const p = userData.activeAction.t / userData.activeAction.duration;
      robot.rotation.y = p * Math.PI * 2;
    } else {
      robot.rotation.y = userData.walkYaw + Math.sin(time * 0.45) * 0.03;
    }

    // Dynamic scale and position LERP for the world group Y
    assistantSprite.position.y += ((targetY) - assistantSprite.position.y) * animSpeed;
    assistantSprite.scale.set(0.43, 0.43, 0.43); // Lock mecha robot size to 0.43 on the desk (1.3x increase)

    // Scale down the shadow mesh size as the robot bobbles up
    if (userData.shadowMesh) {
      userData.shadowMesh.scale.setScalar(1 - bob * 0.4);
    }

    // Make the 3D robot face the camera straight-on (parallel to screen/viewport)
    assistantSprite.rotation.set(0, 0, 0);

    // Update bubble text dynamically based on zoom and active section
    const bubbleEl = elements.assistantBubble;
    if (bubbleEl) {
      if (currentScene === "cta" || currentScene === "hero") {
        // Clear the projector animation as well as hiding the panel.
        bubbleEl.classList.remove("hologram-mode", "glitch-appear", "glitch-disappear", "project-screen-clean");
        bubbleEl.classList.add("hidden");
        const bubbleText = bubbleEl.querySelector(".bubble-text");
        if (bubbleText) bubbleText.textContent = "Hi! I'm your dev companion. Scroll to explore the projects.";
      } else {
        if (bubbleEl.classList.contains("hidden")) {
          bubbleEl.classList.remove("hidden");
        }
        
        const bubbleText = bubbleEl.querySelector(".bubble-text");
        if (bubbleText) {
          const isProjectScene = currentScene === "sitecraft" || currentScene === "glow_finger" || currentScene === "instagram_bot";
          // The monitor already renders the project itself; don't cover it with a second preview card.
          bubbleEl.classList.toggle("project-screen-clean", isProjectScene);
          
          if (isProjectScene) {
            const projData = projectDetailsData[currentScene];
            const expectedHTML = `
              <div class="holo-panel-kicker"><span class="holo-live-dot"></span> PROJECT PREVIEW · LIVE</div>
              <div class="holo-title">${projData.title}</div>
              <p class="holo-description">${projData.projection}</p>
              <div class="holo-footer"><span>CASE STUDY ON THIS PAGE</span><span>↘</span></div>
            `;
            
            if (bubbleText.innerHTML !== expectedHTML) {
              bubbleText.innerHTML = expectedHTML;
              
              // Trigger glitch appear animation
              bubbleEl.classList.remove("glitch-disappear", "glitch-appear");
              void bubbleEl.offsetWidth; // trigger reflow
              bubbleEl.classList.add("hologram-mode", "glitch-appear");
              
              assistantSprite.userData.jumpTimer = 0.5;
            }
          } else {
            const expectedText = "Hi! I'm your dev companion. Click any project on the screen to view details!";
            if (bubbleEl.classList.contains("hologram-mode")) {
              if (!bubbleEl.classList.contains("glitch-disappear")) {
                bubbleEl.classList.remove("glitch-appear");
                bubbleEl.classList.add("glitch-disappear");
                
                setTimeout(() => {
                  const checkScene = elements.body.getAttribute("data-active-scene") || "hero";
                  if (checkScene === "hero" || checkScene === "cta") {
                    bubbleEl.classList.remove("hologram-mode", "glitch-disappear");
                    bubbleText.innerHTML = expectedText;
                    bubbleEl.style.boxShadow = `0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(14, 165, 233, 0.25)`;
                  }
                }, 250);
              }
            } else {
              if (bubbleText.innerHTML !== expectedText) {
                bubbleText.innerHTML = expectedText;
                bubbleEl.style.boxShadow = `0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 0 15px rgba(14, 165, 233, 0.25)`;
                assistantSprite.userData.jumpTimer = 0.5;
              }
            }
          }
        }
        
        // Project status stays within the monitor; it never expands into a floating card.
        const isProjectScene = currentScene === "sitecraft" || currentScene === "glow_finger" || currentScene === "instagram_bot";
        const tempV = new THREE.Vector3();
        if (isProjectScene && monitorScreen) {
          // Keep the compact label below the page headline within the monitor.
          tempV.set(0, -0.32, 0.025);
          monitorScreen.localToWorld(tempV);
        } else if (userData.head) {
          userData.head.getWorldPosition(tempV);
          tempV.y += 1.18;
        } else {
          assistantSprite.getWorldPosition(tempV);
          tempV.y += 1.05;
        }
        tempV.project(camera);

        // The CSS panel is positioned in viewport pixels, so scale it to the
        // monitor's projected size and hide it when the screen leaves the view.
        let screenVisible = true;
        let screenScale = 1;
        if (isProjectScene && monitorScreen) {
          const screenCenter = new THREE.Vector3();
          const screenEdge = new THREE.Vector3();
          monitorScreen.localToWorld(screenCenter.set(0, 0, 0.025));
          monitorScreen.localToWorld(screenEdge.set(1.1, 0, 0.025));
          screenCenter.project(camera);
          screenEdge.project(camera);
          const monitorWidth = Math.abs(screenEdge.x - screenCenter.x) * window.innerWidth;
          screenScale = THREE.MathUtils.clamp(monitorWidth / 350, 0, 1);
          screenVisible = screenCenter.z > -1 && screenCenter.z < 1 &&
            screenCenter.x > -1.2 && screenCenter.x < 1.2 &&
            screenCenter.y > -1.2 && screenCenter.y < 1.2;
        }
        
        const x = (tempV.x * 0.5 + 0.5) * window.innerWidth;
        const y = (tempV.y * -0.5 + 0.5) * window.innerHeight;
        const isMobile = window.innerWidth < 768;

        if (isMobile && isProjectScene && screenVisible) {
          const mobilePanels = document.querySelectorAll(`#${currentScene} .project-details, #${currentScene} .mobile-project-toggle`);
          const panelWidth = 240 * screenScale;
          const panelHeight = bubbleEl.offsetHeight * screenScale;
          const overlapsContent = [...mobilePanels].some((panel) => {
            if (getComputedStyle(panel).display === "none") return false;
            const rect = panel.getBoundingClientRect();
            return x + panelWidth / 2 > rect.left && x - panelWidth / 2 < rect.right &&
              y + panelHeight / 2 > rect.top && y - panelHeight / 2 < rect.bottom;
          });
          if (overlapsContent) screenVisible = false;
        }
        
        bubbleEl.style.left = `${x}px`;
        bubbleEl.style.top = `${y}px`;
        bubbleEl.style.setProperty("--screen-scale", String(screenScale));
        bubbleEl.classList.toggle("screen-out-of-view", isProjectScene && !screenVisible);

        // 3D Hologram Projection Beams
        const beamsActive = !isMobile && isProjectScene;

        if (beamL && beamR) {
          beamL.visible = beamsActive;
          beamR.visible = beamsActive;

          if (beamsActive && userData.head) {
            // Get left and right eye positions in world coordinates
            const eyeLWorld = new THREE.Vector3(-0.18, -0.04, 0.44);
            const eyeRWorld = new THREE.Vector3(0.18, -0.04, 0.44);
            
            userData.head.localToWorld(eyeLWorld);
            userData.head.localToWorld(eyeRWorld);
            
            // Convergence point in 3D world space (where the bubble is projected)
            const targetPoint = new THREE.Vector3(0, 0, 0.025);
            if (monitorScreen) monitorScreen.localToWorld(targetPoint);
            else {
              userData.head.getWorldPosition(targetPoint);
              targetPoint.y += 0.72;
            }
            
            // Align beams between eye positions and convergence target
            alignCylinderBetweenPoints(beamL, eyeLWorld, targetPoint);
            alignCylinderBetweenPoints(beamR, eyeRWorld, targetPoint);
            
            // Animate high-frequency project flicker on material opacity
            const flicker = 0.08 + Math.sin(time * 65.0) * 0.03 + Math.sin(time * 12.0) * 0.02 + (Math.random() - 0.5) * 0.01;
            beamMaterial.opacity = Math.max(0.03, Math.min(0.16, flicker));
            
            // Make eyes glow brighter during projection
            userData.eyes.forEach(e => { e.material.emissiveIntensity = 2.8; });
          } else {
            // Dim eyes back to idle glow
            userData.eyes.forEach(e => { e.material.emissiveIntensity = 1.0; });
          }
        }
      }
    }
  }

  renderer.render(scene, camera);
  if (cssRenderer) {
    const cssMoved =
      _cssDirty ||
      _lastCssCamPos.distanceToSquared(currentCamPos) > 1e-5 ||
      _lastCssLookAt.distanceToSquared(currentLookAt) > 1e-5;
    const nowMs = performance.now();
    if (cssMoved) {
      if (_cssDirty || !window._lastCssRenderMs || (nowMs - window._lastCssRenderMs) >= 45) {
        const savedX = camera.position.x;
        const savedY = camera.position.y;
        const savedZ = camera.position.z;
        camera.position.copy(currentCamPos);
        camera.lookAt(currentLookAt);
        cssRenderer.render(scene, camera);
        camera.position.set(savedX, savedY, savedZ);
        _lastCssCamPos.copy(currentCamPos);
        _lastCssLookAt.copy(currentLookAt);
        _cssDirty = false;
        window._lastCssRenderMs = nowMs;
        window._cssPendingSnap = true;
      }
    } else if (window._cssPendingSnap) {
      const savedX = camera.position.x;
      const savedY = camera.position.y;
      const savedZ = camera.position.z;
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);
      cssRenderer.render(scene, camera);
      camera.position.set(savedX, savedY, savedZ);
      window._cssPendingSnap = false;
    }
  }
}

function updateScreenTexture() {
  // Empty, iframe is permanently on screen
}

// ==========================================================================
// SCROLL STATE PROGRESS & EVENT BINDINGS
// ==========================================================================
function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const progressPercent = _cachedMaxScrollDoc > 0 ? (scrollTop / _cachedMaxScrollDoc) * 100 : 0;
  
  const fillElement = elements.navProgressFill;
  if (fillElement) {
    fillElement.style.height = `${progressPercent}%`;
  }
}

let _scrollPending = false;
window.addEventListener("scroll", () => {
  _cachedScrollY = window.scrollY; // update cache immediately (no layout trigger)
  if (!_scrollPending) {
    _scrollPending = true;
    requestAnimationFrame(() => {
      _scrollPending = false;
      updateScrollProgress();
      updateCameraScrollInterpolation();
      if (isZoomedIn) {
        isZoomedIn = false;
        toggleIframeInteraction(false);
      }
    });
  }
}, { passive: true });

function handleSceneChange(sceneId, glowColor) {
  elements.body.setAttribute("data-active-scene", sceneId);
  // project pet visibility/positioning removed
  
  // Highlight active dot
  elements.navDots.forEach(dot => {
    if (dot.getAttribute("data-scene") === sceneId) {
      dot.classList.add("active");
    } else {
      dot.classList.remove("active");
    }
  });

  // Shift target fog color
  targetGlowColor.set(glowColor);

  // Shift HTML glow backdrop
  const glowElement = elements.globalGlow;
  if (glowElement) {
    glowElement.style.setProperty("--glow-color", glowColor + "22");
  }

  // Shift gold ember colors based on active narrative phases
  if (emberField) {
    let emberColor = 0xeab308; // default gold
    
    if (sceneId === "driveeasy" || sceneId === "web_dev") {
      emberColor = 0xeab308; // Phase 1: warm amber gold
    } else if (sceneId === "cta") {
      emberColor = 0xef4444; // Campfire flame red
    }
    
    emberField.material.color.setHex(emberColor);
  }

  // Update screen iframe source dynamically
  const projectWebsites = {
    sitecraft: 'https://sitecraft-ui.vercel.app/',
    glow_finger: 'https://glow-finger.vercel.app/',
    instagram_bot: './local-preview-instagram.html',
  };
  
  const targetSrc = projectWebsites[sceneId] || 'https://sitecraft-ui.vercel.app/';
  if (window._iframeSwapTimer) clearTimeout(window._iframeSwapTimer);
  window._iframeSwapTimer = setTimeout(() => {
    const iframe = document.getElementById('screen-iframe');
    if (!iframe) return;
    const normalizedTarget = new URL(targetSrc, window.location.href).href.replace(/\/$/, "");
    const normalizedCurrent = iframe.src.replace(/\/$/, "");
    if (normalizedCurrent !== normalizedTarget) {
      iframe.src = targetSrc;
    }
  }, 220);
}

// ==========================================================================
// MODAL DETAILS CONTROLLERS
// ==========================================================================
window.openProjectModal = function(projectId) {
  const data = projectDetailsData[projectId];
  if (!data) return;

  const modalBody = elements.projectModal.querySelector(".modal-content-body");
  if (!modalBody) return;
  
  modalBody.innerHTML = `
    <span class="scene-chapter">${data.category}</span>
    <h2 class="modal-title">${data.title}</h2>
    <div class="project-meta" style="margin-bottom: 20px;">
      ${data.tags.map(tag => `<span class="meta-tag">${tag}</span>`).join('')}
    </div>
    <div class="modal-detail-content" style="font-family: var(--font-body); color: var(--text-muted); line-height: 1.8;">
      ${data.description}
    </div>
  `;

  elements.projectModal.classList.add("open");
  elements.projectModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

window.closeProjectModal = function() {
  elements.projectModal.classList.remove("open");
  elements.projectModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};

window.openContactModal = function() {
  elements.contactModal.classList.add("open");
  elements.contactModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  elements.contactForm.style.display = "flex";
  elements.contactSuccess.style.display = "none";
};

window.closeContactModal = function() {
  elements.contactModal.classList.remove("open");
  elements.contactModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};

window.handleContactSubmit = function(e) {
  e.preventDefault();
  const formData = new FormData(e.currentTarget);
  const subject = `Portfolio inquiry from ${formData.get("name")}`;
  const body = `Name: ${formData.get("name")}\nEmail: ${formData.get("email")}\n\n${formData.get("message")}`;
  window.location.href = `mailto:sanjaypoola1@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

window.addEventListener("click", (e) => {
  if (e.target === elements.projectModal) closeProjectModal();
  if (e.target === elements.contactModal) closeContactModal();
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeProjectModal();
    closeContactModal();
  }
});

// ==========================================================================
// THEME SWITCHER
// ==========================================================================
function bindThemeToggle() {
  if (elements.themeToggle && !elements.themeToggle.dataset.bound) {
    elements.themeToggle.dataset.bound = "true";
    elements.themeToggle.addEventListener("click", () => {
      elements.body.classList.toggle("light-theme");
    });
  }
}

// ==========================================================================
// SCROLL INTERSECTION OBSERVER
// ==========================================================================
const observerOptions = {
  root: null,
  rootMargin: "-25% 0px -40% 0px",
  threshold: 0
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const section = entry.target;
      const sceneId = section.id;
      const glow = section.getAttribute("data-glow") || "#05070f";
      
      if (!sceneId.startsWith("trans-")) {
        handleSceneChange(sceneId, glow);
      }

      const animElements = section.querySelectorAll(".animate-in");
      animElements.forEach(el => el.classList.add("visible"));
    }
  });
}, observerOptions);

// ==========================================================================
// ===========================================================================
// STANDALONE 3D PROJECT PET
// ===========================================================================
function createProjectPetModel() {
  const pet = new THREE.Group();
  const blue = new THREE.MeshStandardMaterial({ color: 0x4d7cff, roughness: 0.38, metalness: 0.18 });
  const blueLight = new THREE.MeshStandardMaterial({ color: 0x75a3ff, roughness: 0.34, metalness: 0.12 });
  const navy = new THREE.MeshStandardMaterial({ color: 0x10255f, roughness: 0.2, metalness: 0.38 });
  const glow = new THREE.MeshStandardMaterial({ color: 0xc8f6ff, emissive: 0x56cfff, emissiveIntensity: 1.35 });
  const add = (geo, mat, x, y, z, parent = pet) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  const head = new THREE.Group(); head.position.y = 0.25; pet.add(head);
  add(new THREE.SphereGeometry(0.16, 24, 20), blue, 0, 0, 0, head).scale.set(1.12, 0.9, 0.9);
  add(new THREE.SphereGeometry(0.09, 20, 16), blueLight, -0.115, 0.045, 0, head);
  add(new THREE.SphereGeometry(0.09, 20, 16), blueLight, 0.115, 0.045, 0, head);
  add(new THREE.SphereGeometry(0.085, 20, 16), blueLight, 0, 0.105, 0, head);
  const face = add(new THREE.BoxGeometry(0.205, 0.11, 0.018), navy, 0, -0.008, 0.145, head); face.rotation.x = -0.02;
  const eyeL = add(new THREE.SphereGeometry(0.014, 12, 12), glow, -0.048, 0, 0.16, head);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.048; head.add(eyeR);
  add(new THREE.BoxGeometry(0.15, 0.12, 0.12), blue, 0, 0.035, 0);
  add(new THREE.SphereGeometry(0.045, 16, 12), blueLight, 0, 0.085, 0.065);
  const leftArm = new THREE.Group(), rightArm = new THREE.Group();
  [[leftArm,-0.105,1],[rightArm,0.105,-1]].forEach(([arm,x,side]) => { arm.position.set(x,0.075,0); add(new THREE.SphereGeometry(0.035,16,12),blueLight,0,0,0,arm); add(new THREE.CylinderGeometry(0.025,0.025,0.08,12),blue,side*0.022,-0.05,0,arm).rotation.z=side*0.35; pet.add(arm); });
  const leftLeg = new THREE.Group(), rightLeg = new THREE.Group();
  [[leftLeg,-0.055],[rightLeg,0.055]].forEach(([leg,x]) => { leg.position.set(x,-0.055,0); add(new THREE.CylinderGeometry(0.028,0.028,0.075,12),blue,0,-0.02,0,leg); add(new THREE.SphereGeometry(0.038,16,12),blueLight,0,-0.075,0.018,leg).scale.set(1.25,0.7,1); pet.add(leg); });
  pet.userData = { leftArm, rightArm, leftLeg, rightLeg };
  return pet;
}

// PORTFOLIO INITIALIZER FOR VUE
// ==========================================================================
export function initPortfolio() {
  elements.body = document.body;
  elements.globalGlow = document.getElementById("global-glow");
  elements.navProgressFill = document.getElementById("nav-progress-fill");
  elements.navDots = document.querySelectorAll(".nav-dot-item");
  elements.themeToggle = document.getElementById("theme-toggle");
  elements.projectModal = document.getElementById("project-modal");
  elements.contactModal = document.getElementById("contact-modal");
  elements.contactForm = document.getElementById("portfolio-contact-form");
  elements.contactSuccess = document.getElementById("contact-success-msg");
  elements.sections = document.querySelectorAll(".story-section, .phase-transition");
  elements.assistantBubble = document.getElementById("assistant-bubble");

  bindThemeToggle();
  updateMaxScrollCache();
  updateScrollProgress();
  
  // Init 3D Scene
  init3D();
  

  
  // Observe sections
  if (elements.sections) {
    elements.sections.forEach(sec => observer.observe(sec));
  }
  
  // Initial slide reveals
  const heroAnims = document.querySelectorAll("#hero .animate-in");
  heroAnims.forEach(anim => anim.classList.add("visible"));
}

function alignCylinderBetweenPoints(cylinder, p1, p2) {
  const direction = new THREE.Vector3().subVectors(p2, p1);
  const length = direction.length();
  
  // Set scale of cylinder height to match length
  cylinder.scale.set(1, length, 1);
  
  // Position cylinder center halfway between p1 and p2
  const midPoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
  cylinder.position.copy(midPoint);
  
  // Orient cylinder along the direction vector
  direction.normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(up, direction);
  cylinder.setRotationFromQuaternion(quaternion);
}
