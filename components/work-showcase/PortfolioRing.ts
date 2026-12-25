import * as THREE from "three";

/** Shared by the cards, their reflection and the grains in front of them. */
const PICTURE = /* glsl */ `
  uniform sampler2D uPoster, uVideo;
  uniform float uLive;
  uniform vec4 uCrop;
  vec3 picture(vec2 uv) {
    // Films keep their shape: tall reels and wide films are cropped to the card, never stretched.
    vec2 film = uv * uCrop.xy + uCrop.zw;
    return mix(texture2D(uPoster, uv).rgb, texture2D(uVideo, film).rgb, uLive);
  }
`;

/** Still dust near the ring, slow dunes further out. World space, so it never turns with the ring. */
const TERRAIN = /* glsl */ `
  uniform float uTime;
  float terrain(vec2 p) {
    float away = smoothstep(2.9, 8.0, length(p));
    float h = sin(p.x * 0.8 + p.y * 0.5 + uTime * 0.05) * 0.1 + sin(p.x * 0.34 - p.y * 0.62) * 0.2;
    return -0.045 + h * away + sin(p.x * 3.1 + uTime * 0.3) * sin(p.y * 2.7 - uTime * 0.2) * 0.012;
  }
`;

const CARD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  ${PICTURE}
  uniform vec2 uSize;
  uniform float uScreen, uShow, uFocus, uMirror;
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - 0.5) * uSize;
    vec2 q = abs(p) - uSize * 0.5 + 0.045;
    float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.045;
    float soft = fwidth(edge);
    float shape = smoothstep(soft * 0.5, -soft, edge);
    vec3 color;
    float alpha = shape * uShow;
    if (uMirror > 0.5) {
      // Polished dark floor: the picture upside down, gone within a third of its height.
      color = picture(vUv);
      alpha *= pow(clamp(1.0 - vUv.y * 2.6, 0.0, 1.0), 1.6) * 0.34 * uScreen * uFocus;
    } else {
      // Seen from above, the far side shows its film through the back.
      vec3 lit = picture(gl_FrontFacing ? vUv : vec2(1.0 - vUv.x, vUv.y)) * uScreen * uFocus;
      if (!gl_FrontFacing) lit *= 0.6;
      float rim = smoothstep(-0.014, -0.002, edge) * (0.1 + 0.22 * (1.0 - uScreen));
      color = lit + vec3(0.014) + rim;
    }
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

/** Light spilled by one card: every grain takes the colour of the picture above it. */
const SPILL_VERTEX = /* glsl */ `
  ${PICTURE}
  ${TERRAIN}
  attribute vec3 aSeed;
  uniform vec2 uSize;
  uniform float uScreen, uShow, uFocus, uGrain;
  varying vec4 vColor;
  void main() {
    // position.x runs along the card, position.y away from it, both 0..1.
    float away = position.y;
    vec3 p = vec3((position.x - 0.5) * uSize.x * (1.0 + away * 1.1), 0.0, 0.06 - abs(position.x - 0.5) * 0.28 + away * 2.7);
    vec4 world = modelMatrix * vec4(p, 1.0);
    world.y = terrain(world.xz) + aSeed.x * 0.02;
    vec4 view = viewMatrix * world;
    gl_Position = projectionMatrix * view;
    gl_PointSize = uGrain * (0.5 + aSeed.y * aSeed.y * 1.5) / -view.z;

    vec2 uv = clamp(vec2(position.x, away * 0.85) + (aSeed.yz - 0.5) * 0.07, 0.02, 0.98);
    vec3 light = picture(uv);
    float glint = 0.6 + 0.4 * sin(uTime * (0.5 + aSeed.z * 1.4) + aSeed.x * 40.0);
    // Before the screens light up the ring still glows, faintly, so it reads from above.
    light = mix(vec3(0.5), light + 0.05, uScreen);
    float side = smoothstep(0.0, 0.12, position.x) * smoothstep(1.0, 0.88, position.x);
    float reach = 1.5 * exp(-away * 2.5) * mix(0.35, 1.0, side);
    vColor = vec4(light, reach * glint * uShow * mix(0.8, uFocus, uScreen));
  }
`;

/** Everything the light does not reach: pale dust thinning out into the stars. */
const DUST_VERTEX = /* glsl */ `
  ${TERRAIN}
  attribute vec3 aSeed;
  uniform float uShow, uGrain;
  varying vec4 vColor;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    float r = length(world.xz);
    world.y = terrain(world.xz) + aSeed.x * 0.02;
    vec4 view = viewMatrix * world;
    gl_Position = projectionMatrix * view;
    gl_PointSize = uGrain * (0.4 + aSeed.y * aSeed.y * 1.4) / -view.z;
    float fade = smoothstep(26.0, 7.0, r) * smoothstep(0.9, 2.6, r);
    float glint = 0.65 + 0.35 * sin(uTime * (0.4 + aSeed.z) + aSeed.x * 40.0);
    vColor = vec4(0.72, 0.78, 0.86, fade * glint * 0.6 * uShow);
  }
`;

const GRAIN_FRAGMENT = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float a = smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)) * vColor.a;
    if (a < 0.008) discard;
    gl_FragColor = vec4(vColor.rgb, a);
  }
`;

/** A card: its mark or photograph, and the film it plays when it is in front. */
export type RingItem = { title: string; logo?: string; still?: string; video?: string };
/** Fractions of the stage: centre offset from the middle, and size. */
export type FrontCard = { x: number; y: number; width: number; height: number };

const CARD = { width: 1.61, height: 0.98, y: 0.5 };
/** Ring radius for ten cards; more cards widen the ring so screens never overlap. */
const BASE_RADIUS = 2.59;
let RADIUS = BASE_RADIUS;
const FOV = 15;
const TAU = Math.PI * 2;
/** Full turns during the opening. */
const SPINS = 1.25;
/** How far apart the first and last card set off. */
const STAGGER = 0.9;
/** From the front card to the camera: near enough to watch, far enough to see the floor. */
const DISTANCE = 6.5;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

const CARD_ASPECT = CARD.width / CARD.height;

/** Scale and offset that crop a picture to the card's shape from its middle. */
function coverCrop(width: number, height: number) {
  const crop = new THREE.Vector4(1, 1, 0, 0);
  if (!width || !height) return crop;
  const aspect = width / height;
  if (aspect > CARD_ASPECT) crop.x = CARD_ASPECT / aspect;
  else crop.y = aspect / CARD_ASPECT;
  crop.z = (1 - crop.x) / 2;
  // Tall reels keep a little more of the top, where faces and titles sit.
  crop.w = aspect < 1 ? (1 - crop.y) * 0.62 : (1 - crop.y) / 2;
  return crop;
}

/**
 * The card before its film plays: a photograph filling it, or the brand mark
 * whole, on its own colour. Painted the right way up for the graphics card.
 */
function paintPoster(item: RingItem, pixels: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = Math.round(pixels / CARD_ASPECT);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const { width: w, height: h } = canvas;
  ctx.fillStyle = "#0b0b0c";
  ctx.fillRect(0, 0, w, h);
  const title = () => {
    ctx.fillStyle = "#fff";
    ctx.font = `800 ${Math.round(h * 0.16)}px Kanit, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(item.title, w / 2, h / 2, w * 0.84);
  };
  const src = item.still ?? item.logo;
  if (!src) {
    title();
    return canvas;
  }
  const image = new Image();
  image.decoding = "async";
  image.onload = () => {
    const iw = image.naturalWidth;
    const ih = image.naturalHeight;
    if (item.still) {
      const s = Math.max(w / iw, h / ih);
      ctx.drawImage(image, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
    } else {
      ctx.fillStyle = backdropFor(image);
      ctx.fillRect(0, 0, w, h);
      const s = Math.min((w * 0.56) / iw, (h * 0.5) / ih);
      ctx.drawImage(image, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
    }
    canvasReady.get(canvas)?.();
  };
  image.onerror = title;
  image.src = src;
  return canvas;
}

/** Marks on an opaque tile keep its colour; clear ones get dark behind light ink and light behind dark. */
function backdropFor(image: HTMLImageElement): string {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 32;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return "#0b0b0c";
  ctx.drawImage(image, 0, 0, 32, 32);
  const data = ctx.getImageData(0, 0, 32, 32).data;
  if (data[3] > 240) return `rgb(${data[0]}, ${data[1]}, ${data[2]})`;
  let light = 0;
  let ink = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    light += 0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2];
    ink++;
  }
  return ink && light / ink < 120 ? "#ececea" : "#0b0b0c";
}

/** Lets a poster tell its texture that the picture has arrived. */
const canvasReady = new WeakMap<HTMLCanvasElement, () => void>();

type Screen = {
  node: THREE.Group;
  video: HTMLVideoElement | null;
  uniforms: Record<string, THREE.IUniform>;
  live: boolean;
};

/**
 * The project ring: curved screens standing on a floor of the same grains the
 * services are made of. The only colour in the scene is what the films give off.
 */
export class PortfolioRing {
  /** Which card to face. Fractions lean towards the next one. */
  target = 0;
  /** 1 = seen from above, 0 = standing in front of the screens. */
  overhead = 1;
  /** Floor and ring fading in. */
  show = 1;
  /** Films fading in. */
  screen = 0;
  /** 0 = every card still folded into the middle, 1 = the ring stands complete. */
  gather = 1;
  /** How much of the opening spin is left: 1 = turning freely, 0 = landed. */
  turn = 0;
  /** Index of the film to play, or -1 for none. */
  playing = -1;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 120);
  private ring = new THREE.Group();
  private screens: Screen[] = [];
  private shared = {
    uTime: { value: 0 },
    uShow: { value: 0 },
    uScreen: { value: 0 },
    uGrain: { value: 1 },
    uSize: { value: new THREE.Vector2(CARD.width, CARD.height) },
  };
  private disposables: { dispose: () => void }[] = [];
  private observer: ResizeObserver;
  private still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private frame = 0;
  private running = false;
  private ready = false;
  private last = 0;
  private angle = 0;
  private spin = 0;
  private idle = 0;
  private view = 1;
  private pointer = new THREE.Vector2();
  private sway = new THREE.Vector2();
  private distance = DISTANCE;
  private above = 1;
  /** How much wider than the ten-card ring this one is; the overhead view steps back to match. */
  private wide = 1;

  constructor(
    canvas: HTMLCanvasElement,
    private host: HTMLElement,
    private items: RingItem[],
  ) {
    RADIUS = Math.max(BASE_RADIUS, (items.length * CARD.width * 1.02) / TAU);
    this.wide = RADIUS / BASE_RADIUS;
    const coarse = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.scene.add(this.ring);
    this.buildScreens(coarse ? 4000 : 13000, coarse ? 640 : 1080);
    this.buildDust(coarse ? 14000 : 46000);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
    // The graphics card compiles in the background; until it is done there is nothing to draw.
    const ready = () => {
      this.ready = true;
    };
    this.renderer.compileAsync(this.scene, this.camera).then(ready, ready);
  }

  private own<T extends { dispose: () => void }>(thing: T): T {
    this.disposables.push(thing);
    return thing;
  }

  private buildScreens(grains: number, pixels: number) {
    // Decoded away from the page, already the right way up for the graphics card.
    const step = (Math.PI * 2) / this.items.length;

    const panel = this.own(new THREE.PlaneGeometry(CARD.width, CARD.height, 24, 1));
    const at = panel.attributes.position;
    for (let i = 0; i < at.count; i++) {
      // Bend each screen along the ring, so the row reads as one sweep.
      const a = at.getX(i) / RADIUS;
      at.setX(i, Math.sin(a) * RADIUS);
      at.setZ(i, (Math.cos(a) - 1) * RADIUS);
    }
    const spill = this.own(new THREE.BufferGeometry());
    const place = new Float32Array(grains * 3);
    for (let i = 0; i < grains; i++) {
      place[i * 3] = Math.random();
      place[i * 3 + 1] = Math.pow(Math.random(), 1.7);
    }
    spill.setAttribute("position", new THREE.BufferAttribute(place, 3));
    spill.setAttribute("aSeed", this.seeds(grains));

    this.items.forEach((item, i) => {
      const painted = paintPoster(item, pixels);
      const poster = this.own(new THREE.CanvasTexture(painted));
      canvasReady.set(painted, () => {
        poster.needsUpdate = true;
      });
      const video = item.video ? document.createElement("video") : null;
      let film: THREE.Texture = poster;
      if (video && item.video) {
        Object.assign(video, { loop: true, muted: true, playsInline: true, preload: "none", src: item.video });
        film = this.own(new THREE.VideoTexture(video));
        film.generateMipmaps = false;
      }
      const uniforms = {
        ...this.shared,
        uPoster: { value: poster },
        uVideo: { value: film },
        uLive: { value: 0 },
        uFocus: { value: 0 },
        uCrop: { value: new THREE.Vector4(1, 1, 0, 0) },
      };
      video?.addEventListener("loadedmetadata", () => {
        uniforms.uCrop.value.copy(coverCrop(video.videoWidth, video.videoHeight));
      });
      const card = (mirror: number) =>
        this.own(
          new THREE.ShaderMaterial({
            vertexShader: CARD_VERTEX,
            fragmentShader: CARD_FRAGMENT,
            uniforms: { ...uniforms, uMirror: { value: mirror } },
            transparent: true,
            depthWrite: mirror === 0,
            side: THREE.DoubleSide,
          }),
        );

      const node = new THREE.Group();
      const angle = -i * step;
      node.position.set(Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS);
      node.rotation.y = angle;

      const face = new THREE.Mesh(panel, card(0));
      face.position.y = CARD.y;
      face.renderOrder = 2;
      const mirror = new THREE.Mesh(panel, card(1));
      mirror.position.y = -CARD.y - 0.06;
      mirror.scale.y = -1;
      mirror.renderOrder = 1;
      const light = new THREE.Points(spill, this.grains(SPILL_VERTEX, uniforms));
      light.renderOrder = 3;
      light.frustumCulled = false;
      node.add(face, mirror, light);
      this.ring.add(node);

      const screen: Screen = { node, video, uniforms, live: false };
      video?.addEventListener("playing", () => {
        screen.live = true;
      });
      this.screens.push(screen);
    });
  }

  private buildDust(count: number) {
    const geometry = this.own(new THREE.BufferGeometry());
    const at = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.9 + Math.pow(Math.random(), 1.35) * 25;
      at[i * 3] = Math.cos(a) * r;
      at[i * 3 + 2] = Math.sin(a) * r;
    }
    geometry.setAttribute("position", new THREE.BufferAttribute(at, 3));
    geometry.setAttribute("aSeed", this.seeds(count));
    const dust = new THREE.Points(geometry, this.grains(DUST_VERTEX, this.shared));
    dust.frustumCulled = false;
    dust.renderOrder = 3;
    this.scene.add(dust);
  }

  private seeds(count: number) {
    return new THREE.BufferAttribute(
      Float32Array.from({ length: count * 3 }, () => Math.random()),
      3,
    );
  }

  private grains(vertexShader: string, uniforms: Record<string, THREE.IUniform>) {
    return this.own(
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader: GRAIN_FRAGMENT,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    const aspect = w / h;
    const spread = 2 * Math.tan((FOV * Math.PI) / 360);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    // Step back until the whole card, and from above the whole ring, fits.
    this.distance = Math.max(DISTANCE, CARD.width / (0.92 * spread * aspect));
    this.above = Math.max(0.76, 6.4 / (28.4 * spread * aspect));
    this.renderer.setSize(w, h, false);
    this.shared.uGrain.value = h * this.renderer.getPixelRatio() * 0.02;
    if (!this.running && this.ready) this.draw(0);
  }

  /** Pointer from -1 to 1 across the stage. */
  point(x: number, y: number) {
    this.pointer.set(x, y);
  }

  /** Skips the turn, for arriving straight at a card. */
  jump(index: number) {
    this.target = index;
    this.angle = index;
    this.spin = 0;
  }

  frontCard(): FrontCard {
    this.camera.updateMatrixWorld();
    const half = CARD.width / 2 / RADIUS;
    const corner = new THREE.Vector3(-Math.sin(half) * RADIUS, CARD.y + CARD.height / 2, Math.cos(half) * RADIUS);
    corner.project(this.camera);
    const [left, top] = [corner.x, corner.y];
    corner
      .set(Math.sin(half) * RADIUS, CARD.y - CARD.height / 2, Math.cos(half) * RADIUS)
      .project(this.camera);
    return {
      x: (left + corner.x) / 4,
      y: -(top + corner.y) / 4,
      width: Math.abs(corner.x - left) / 2,
      height: Math.abs(top - corner.y) / 2,
    };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.screens.forEach(({ video }) => video?.pause());
  }

  private syncVideos() {
    if (this.still) return;
    this.screens.forEach(({ video }, i) => {
      if (!video) return;
      if (i === this.playing) {
        if (video.paused) void video.play().catch(() => {});
        return;
      }
      if (!video.paused) video.pause();
      // Have the next film ready before it is needed.
      if (this.playing >= 0 && i === this.playing + 1 && video.preload === "none") video.preload = "auto";
    });
  }

  private tick = (now: number) => {
    if (!this.running) return;
    this.frame = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.ready) return;
    this.syncVideos();
    this.draw(dt);
  };

  private draw(dt: number) {
    const { shared, camera } = this;
    shared.uTime.value += dt;
    shared.uShow.value = this.show;
    shared.uScreen.value = this.screen;

    // A damped spring: each card swings in, settles and stays.
    const stiffness = 90;
    this.spin +=
      ((this.target - this.angle) * stiffness - this.spin * 2 * Math.sqrt(stiffness) * 0.92) * dt;
    this.angle += this.spin * dt;
    const step = (Math.PI * 2) / this.items.length;
    // Turns by itself until it lands; only a full circle may be dropped unseen.
    const turn = this.still ? 0 : this.turn;
    this.idle += dt * 0.32 * turn ** 4;
    if (turn > 0.999) this.idle %= TAU;
    const opening = turn * (TAU * SPINS + this.idle);
    this.ring.rotation.y = this.angle * step - opening;
    this.place(this.still ? 1 : this.gather);

    this.screens.forEach((screen, i) => {
      const facing = Math.cos((this.angle - i) * step - opening);
      const watched = 0.3 + 0.7 * smooth(0.84, 0.99, facing);
      screen.uniforms.uFocus.value = watched + (1 - watched) * smooth(0, 0.8, this.view);
      const live = screen.uniforms.uLive;
      live.value += ((screen.live ? 1 : 0) - live.value) * (1 - Math.exp(-dt * 6));
    });

    this.sway.lerp(this.pointer, 1 - Math.exp(-dt * 4));
    this.view += (this.overhead - this.view) * (dt ? 1 - Math.exp(-dt * 16) : 1);
    const t = 1 - this.view;
    const [a, b, c] = [this.view * this.view, 2 * this.view * t, t * t];
    const near = RADIUS + this.distance;
    camera.position.set(
      b * 4.8 + this.sway.x * (0.1 + this.view * 0.25),
      a * 18.5 * this.above * this.wide + b * 6.2 * this.wide + c * 1.05 - this.sway.y * 0.05,
      a * 21.5 * this.above * this.wide + b * (14.5 * this.wide + this.distance - DISTANCE) + c * near,
    );
    // Look slightly low, so the floor has room under the card.
    const low = 0.3 - Math.min(0.5, (this.distance - DISTANCE) * 0.035);
    camera.lookAt(b * 0.1, a * 0.15 + b * 0.35 + c * low, 0);
    this.renderer.render(this.scene, camera);
  }

  /** The projects unfold out of the middle in a spiral, one after the other. */
  private place(gather: number) {
    const count = this.screens.length;
    this.screens.forEach(({ node }, i) => {
      const raw = clamp01(gather * (1 + STAGGER) - (i / count) * STAGGER);
      const k = 1 - Math.pow(1 - raw, 3);
      const angle = (-i / count) * TAU - (1 - k) * 2.6;
      node.position.set(Math.sin(angle) * RADIUS * k, (1 - k) * 1.1, Math.cos(angle) * RADIUS * k);
      node.rotation.y = angle;
      node.scale.setScalar(Math.max(0.001, k));
      node.visible = k > 0.002;
    });
  }

  dispose() {
    this.stop();
    this.observer.disconnect();
    this.screens.forEach(({ video }) => {
      video?.removeAttribute("src");
      video?.load();
    });
    this.disposables.forEach((thing) => thing.dispose());
    this.renderer.dispose();
  }
}
