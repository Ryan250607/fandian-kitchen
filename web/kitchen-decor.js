const hero = document.querySelector('.kitchen-hero');
const sceneLayer = hero.querySelector('.cover-scene');
const photo = sceneLayer.querySelector('img');
const focusButton = hero.querySelector('.cover-focus');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function showCloseUp(close) {
  hero.classList.toggle('is-close', close);
  focusButton.setAttribute('aria-pressed', String(close));
  focusButton.querySelector('.focus-label').textContent = close ? '返回全景' : '看菜品特写';
}

focusButton.hidden = false;
focusButton.addEventListener('click', () => showCloseUp(!hero.classList.contains('is-close')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && hero.classList.contains('is-close') && !document.querySelector('dialog[open]')) {
    showCloseUp(false);
    focusButton.focus({preventScroll:true});
  }
});

// The picture paints first. Enhance it with a short camera move after the selected crop loads.
if (!navigator.connection?.saveData && !reducedMotion.matches) {
  Promise.all([import('./vendor/three/three.module.min.js'), photo.decode()])
    .then(([THREE]) => mountCover(THREE))
    .catch(() => { /* The native picture and close-up control remain usable. */ });
}

function mountCover(THREE) {
  const canvas = sceneLayer.querySelector('canvas');
  const context = canvas.getContext('webgl2', {alpha:false, antialias:false, powerPreference:'low-power'});
  if (!context) return;
  const renderer = new THREE.WebGLRenderer({canvas, context});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  const texture = new THREE.Texture();
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  const uniforms = {
    plate: {value:texture}, crop: {value:new THREE.Vector2(1,1)},
    focus: {value:new THREE.Vector2()}, tilt: {value:new THREE.Vector2()},
    warmth: {value:0}, time: {value:0}, entryZoom: {value:0}
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 screenUV;
      void main() {
        screenUV = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D plate;
      uniform vec2 crop, focus, tilt;
      uniform float warmth, time, entryZoom;
      varying vec2 screenUV;
      void main() {
        vec2 uv = (screenUV - 0.5) * crop * 0.982 + 0.5;
        uv = mix(uv, focus, entryZoom);
        vec2 fromBite = uv - focus;
        float nearBite = exp(-dot(fromBite * vec2(5.7, 7.0), fromBite * vec2(5.7, 7.0)));
        float bowl = (1.0 - smoothstep(0.20, 0.63, uv.y)) * smoothstep(0.10, 0.55, uv.x);
        float depth = 0.15 + 0.78 * max(bowl, nearBite);
        uv += tilt * depth * crop * 0.009;
        // Refract only the rising steam above the lifted bite.
        vec2 plume = (uv - focus - vec2(-0.065, 0.18)) * vec2(7.0, 5.0);
        float steam = exp(-dot(plume, plume)) * smoothstep(0.04, 0.14, fromBite.y);
        uv.x += steam * warmth * 0.0026 * sin(uv.y * 42.0 - time * 2.0 + uv.x * 16.0);
        vec3 sampleColor = texture2D(plate, uv).rgb;
        float gloss = smoothstep(0.30,0.87,max(sampleColor.r,sampleColor.g));
        sampleColor += vec3(0.046,0.030,0.014) * gloss * nearBite * tilt.x;
        gl_FragColor = vec4(sampleColor, 1.0);
      }`
  });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2), material));

  const target = new THREE.Vector2();
  let inView = false;
  let lost = false;
  let frame = 0;
  let previousFrame = 0;
  let motionEnds = 0;
  let entryStart;

  function draw(now) {
    frame = 0;
    if (lost || !inView || reducedMotion.matches || document.hidden || !texture.image) return;
    const elapsed = Math.max(0, motionEnds - now);
    if (now - previousFrame >= 32 || !elapsed) {
      const blend = elapsed ? 1 - Math.exp(-Math.min(now - previousFrame, 100) / 110) : 1;
      uniforms.tilt.value.lerp(target, blend);
      uniforms.time.value = now / 1000;
      uniforms.warmth.value = Math.min(elapsed / 650, 1);
      entryStart ??= now;
      uniforms.entryZoom.value = 0.065 * Math.max(0, 1 - (now - entryStart) / 2800) ** 2;
      renderer.render(scene, camera);
      sceneLayer.classList.add('rendered');
      previousFrame = now;
    }
    if (elapsed) frame = requestAnimationFrame(draw);
  }

  function wake(duration = 0) {
    if (!inView || lost || document.hidden || reducedMotion.matches) return;
    motionEnds = Math.max(motionEnds, performance.now() + duration);
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function fit() {
    const {clientWidth:width, clientHeight:height} = sceneLayer;
    if (!width || !height || !photo.naturalWidth || lost) return;
    const imageAspect = photo.naturalWidth / photo.naturalHeight;
    const ratio = width / height / imageAspect;
    uniforms.crop.value.set(Math.min(1,ratio), Math.min(1,1/ratio));
    uniforms.focus.value.set(imageAspect < 1 ? 0.67 : 0.73, imageAspect < 1 ? 0.74 : 0.71);
    renderer.setSize(width, height, false);
    wake();
  }
  function usePicture() {
    if (!photo.complete || !photo.naturalWidth || lost) return;
    // The landscape and portrait textures need differently sized GPU storage.
    if (texture.image) texture.dispose();
    texture.image = photo;
    texture.needsUpdate = true;
    fit();
  }

  photo.addEventListener('load', usePicture);
  const resize = new ResizeObserver(fit);
  resize.observe(sceneLayer);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) wake(3600);
  });
  observer.observe(hero);
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const rect = hero.getBoundingClientRect();
    target.set(2*(event.clientX-rect.left)/rect.width-1, 1-2*(event.clientY-rect.top)/rect.height);
    wake(800);
  });
  hero.addEventListener('pointerleave', () => {target.set(0,0); wake(800);});
  focusButton.addEventListener('click', () => wake(2400));
  document.addEventListener('visibilitychange', () => wake());
  reducedMotion.addEventListener('change', () => {
    sceneLayer.classList.remove('rendered');
    wake();
  });
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    cancelAnimationFrame(frame);
    sceneLayer.classList.remove('rendered');
    observer.disconnect();
    resize.disconnect();
  });
  usePicture();
}
