// Landing: the name's particles rest scattered as a drifting, breathing cloud; the cursor
// gathers them back into ATHANG where it passes (exclusion-blended over the page).
import * as THREE from 'three';

const TRAIL = 24; // cursor history points that leave a lingering wake

const vert = /* glsl */ `
  uniform float uTime, uDpr, uReveal, uIdle;
  uniform vec2 uRes;
  uniform vec4 uTrail[${TRAIL}]; // xy = px position, z = strength (decays), w = birth time
  uniform vec3 uCursor;           // xy = lagged cursor px, z = eased hover strength
  attribute vec2 aHome;
  attribute vec4 aSeed;
  varying float vA;

  // simplex 3D (Ashima / Ian McEwan)
  vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }
  // 2D curl of a noise potential: divergence-free, reads as smoke
  vec2 curl(vec2 p, float t){
    float e = 0.01;
    float n1 = snoise(vec3(p.x, p.y + e, t)), n2 = snoise(vec3(p.x, p.y - e, t));
    float n3 = snoise(vec3(p.x + e, p.y, t)), n4 = snoise(vec3(p.x - e, p.y, t));
    return vec2(n1 - n2, -(n3 - n4)) / (2.0 * e);
  }

  void main(){
    float t = uTime * 0.06 + aSeed.x * 0.4;
    float scale = 1.0 / 420.0;
    bool dust = aSeed.w > 0.8;

    // the name, held almost still (crisp target)
    vec2 home = aHome + curl(aHome * scale * 3.0, t) * 1.2;

    // resting state: free particles spread over the whole viewport (independent of the
    // letters, so the cloud keeps no trace of their footprint), churned by 3 octaves of curl
    float tc = uTime * 0.16 + aSeed.x * 3.0;
    vec2 sc = vec2(fract(aSeed.z * 7.13 + aSeed.x), fract(aSeed.w * 5.71 + aSeed.y * 3.3)) * (uRes + 200.0) - 100.0;
    sc += curl(sc / 300.0, tc) * 150.0 * (0.5 + aSeed.y);
    sc += curl(sc / 110.0 + 7.0, tc * 2.3) * 48.0;
    sc += curl(sc / 35.0 - 3.0, tc * 5.0) * 10.0;
    // wrap around the edges (with a margin) so nothing piles up at a boundary
    sc = mod(sc + 100.0, uRes + 200.0) - 100.0;
    // idle: the cloud breathes (slow swell from the centre) and warps in soft waves
    float breath = sin(uTime * 0.85);                 // ~7.4s cycle
    sc = uRes * 0.5 + (sc - uRes * 0.5) * (1.0 + uIdle * 0.03 * breath);
    float wob = 0.6 + 0.4 * sin(uTime * 0.31);
    sc.x += uIdle * 14.0 * wob * sin(sc.y * 0.016 + uTime * 1.1);
    sc.y += uIdle * 8.0 * sin(sc.x * 0.009 - uTime * 0.7 + aSeed.x * 0.6);

    // cursor wake gathers letter particles back to their place in the name;
    // measured at the home position so the revealed patch stays stable
    float gather = 0.0;
    for (int i = 0; i < ${TRAIL}; i++) {
      vec4 tr = uTrail[i];
      if (tr.z < 0.001) continue;
      vec2 d = aHome - tr.xy;
      float r = 120.0 + 70.0 * tr.z;
      // each particle answers a new trail point over its own 0.35-1.2s, so the name
      // assembles progressively instead of snapping
      float rise = smoothstep(0.0, mix(0.35, 1.2, aSeed.y), uTime - tr.w);
      gather += exp(-dot(d, d) / (r * r)) * tr.z * rise;
    }
    // resting brush under the cursor: holds the reveal while hovering
    vec2 dc = aHome - uCursor.xy;
    gather += exp(-dot(dc, dc) / (165.0 * 165.0)) * uCursor.z * 1.15;
    // each particle needs a slightly different pull, so edges of the reveal shimmer
    float k = dust ? 0.0 : smoothstep(0.1 + 0.3 * aSeed.y, 0.85 + 0.3 * aSeed.y, gather);
    // eased travel along a curved path: particles swirl in rather than sliding straight
    float e = k * k * (3.0 - 2.0 * k);
    vec2 path = home - sc;
    vec2 p = mix(sc, home, e) + vec2(-path.y, path.x) * sin(e * 3.14159) * 0.22 * (aSeed.x - 0.5) * 2.0;
    // intro: fade/drift in from further out
    // (intro just fades in; see vA)

    float base = (0.03 + 0.05 * aSeed.z) * (1.0 + uIdle * 0.45 * (breath * 0.5 + 0.5));
    vA = (base + k * 0.32) * uReveal;
    vec2 ndc = (p / uRes) * 2.0 - 1.0;
    gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);
    gl_PointSize = (1.0 + aSeed.y * 0.8 + k * 0.5) * uDpr;
  }
`;

const frag = /* glsl */ `
  varying float vA;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float a = smoothstep(0.5, 0.1, length(c)) * vA;
    gl_FragColor = vec4(vec3(1.0), a);
  }
`;

// Sample the name from a 2D canvas into particle home positions (screen px).
function sampleText(lines, w, h, count) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = '400 100px Anton, Impact, sans-serif';
  const longest = Math.max(...lines.map((l) => g.measureText(l).width));
  const size = Math.min((w * 0.72) / longest * 100, (h * 0.5) / lines.length);
  g.font = `400 ${size}px Anton, Impact, sans-serif`;
  lines.forEach((s, i) => g.fillText(s, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.02));
  const data = g.getImageData(0, 0, w, h).data;
  const hits = [];
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (data[(y * w + x) * 4] > 128) hits.push(x, y);
  const out = new Float32Array(count * 2);
  const dust = Math.floor(count * 0.2);
  for (let i = 0; i < count; i++) {
    if (i < count - dust && hits.length) {
      const k = (Math.random() * (hits.length / 2)) | 0;
      out[i * 2] = hits[k * 2] + Math.random() * 2;
      out[i * 2 + 1] = hits[k * 2 + 1] + Math.random() * 2;
    } else {
      out[i * 2] = Math.random() * w;
      out[i * 2 + 1] = Math.random() * h;
    }
  }
  return { homes: out, dust };
}

export async function createLanding(canvas) {
  await document.fonts.load('400 100px Anton').catch(() => {});
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const mobile = matchMedia('(pointer: coarse)').matches;
  const COUNT = mobile ? 50000 : 110000;

  const trail = Array.from({ length: TRAIL }, () => new THREE.Vector4());
  const uniforms = {
    uTime: { value: 0 }, uDpr: { value: dpr }, uReveal: { value: 0 }, uIdle: { value: 0 },
    uCursor: { value: new THREE.Vector3(-9999, -9999, 0) },
    uRes: { value: new THREE.Vector2() }, uTrail: { value: trail },
  };
  const geo = new THREE.BufferGeometry();
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, uniforms,
    transparent: true, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  function build() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h);
    uniforms.uRes.value.set(w, h);
    const { homes, dust } = sampleText(['ATHANG'], w, h, COUNT);
    const seeds = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i++) {
      seeds[i * 4] = Math.random(); seeds[i * 4 + 1] = Math.random(); seeds[i * 4 + 2] = Math.random();
      // w > .8 marks ambient dust (see shader); the rest belong to the letters
      seeds[i * 4 + 3] = i >= COUNT - dust ? 0.8 + Math.random() * 0.2 : Math.random() * 0.79;
    }
    geo.setAttribute('aHome', new THREE.BufferAttribute(homes, 2));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
    geo.setDrawRange(0, COUNT);
  }
  build();
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 150); });

  // cursor wake: push a new point every ~16px of travel, older points fade
  let head = 0, last = null, lastMove = 0, hovering = false;
  const aim = { x: -9999, y: -9999 };
  document.addEventListener('pointerleave', () => { hovering = false; });
  addEventListener('blur', () => { hovering = false; });
  addEventListener('pointermove', (e) => {
    const x = e.clientX, y = e.clientY;
    aim.x = x; aim.y = y;
    if (!hovering) { hovering = true; if (uniforms.uCursor.value.z < 0.05) uniforms.uCursor.value.set(x, y, uniforms.uCursor.value.z); }
    if (last && Math.hypot(x - last.x, y - last.y) < 16) return;
    const speed = last ? Math.min(Math.hypot(x - last.x, y - last.y) / 60, 1) : 0.5;
    last = { x, y };
    trail[head].set(x, y, 0.35 + speed * 0.65, uniforms.uTime.value);
    lastMove = performance.now();
    head = (head + 1) % TRAIL;
  });

  const clock = new THREE.Clock();
  let running = true, raf;
  function frame() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    uniforms.uTime.value += dt;
    // wall-clock based so a throttled tab still finishes the intro; ease-out cubic
    const r = Math.min(1, clock.elapsedTime / 2.2);
    uniforms.uReveal.value = 1 - Math.pow(1 - r, 3);
    // idle eases in ~1.2s after the cursor stops, and out quickly when it moves
    const idle = performance.now() - lastMove > 1200 ? 1 : 0;
    // brush lags the pointer (~0.2s) and fades in/out, so nothing snaps
    const cur = uniforms.uCursor.value;
    cur.x += (aim.x - cur.x) * (1 - Math.exp(-dt * 5));
    cur.y += (aim.y - cur.y) * (1 - Math.exp(-dt * 5));
    cur.z += ((hovering ? 1 : 0) - cur.z) * (1 - Math.exp(-dt * (hovering ? 1.6 : 1.1)));
    uniforms.uIdle.value += (idle - uniforms.uIdle.value) * (1 - Math.exp(-dt * (idle ? 0.8 : 4)));
    for (const p of trail) p.z *= Math.pow(0.6, dt); // ~1.4s half-life: covers the staggered rise, then lets go gently
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  frame();

  return {
    dispose() { running = false; cancelAnimationFrame(raf); geo.dispose(); mat.dispose(); renderer.dispose(); },
  };
}
