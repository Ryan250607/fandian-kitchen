import * as THREE from './vendor/three/three.module.min.js';

const button = document.querySelector('.brand-logo');
const canvas = button.querySelector('canvas');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const context = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'});

if (context) {
  try {
    mountLogo(context);
  } catch (error) {
    console.warn('Could not render the 3D brand mark.', error);
  }
}

function mountLogo(context) {
  const renderer = new THREE.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 3));
  renderer.setSize(72, 72, false);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1.55, 1.55, 1.55, -1.55, 0.1, 30);
  camera.position.set(3, 3.25, 5);
  camera.lookAt(0, 0.39, 0);

  scene.add(new THREE.HemisphereLight(0xfff6df, 0x3e6254, 2.2));
  const key = new THREE.DirectionalLight(0xffecd1, 2.5);
  key.position.set(-2, 5, 3);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xb8e5d1, 1.15);
  fill.position.set(3, 1, -4);
  scene.add(fill);

  const bowl = new THREE.Group();
  scene.add(bowl);
  const material = (color, roughness = 0.62) => new THREE.MeshStandardMaterial({color, roughness});
  const profile = [
    [0,-0.29],[0.47,-0.29],[0.56,-0.26],[0.65,-0.20],[0.78,-0.08],
    [0.91,0.11],[1,0.33],[1.035,0.45],[1.03,0.49],[1,0.51],
    [0.96,0.48],[0.92,0.33],[0.83,0.14],[0.7,-0.01],[0.43,-0.15],[0,-0.16]
  ].map(([x,y]) => new THREE.Vector2(x,y));
  const ceramic = new THREE.Mesh(new THREE.LatheGeometry(profile, 56), material(0x488576, 0.31));
  bowl.add(ceramic);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.005, 0.028, 8, 56), material(0xbfd4af, 0.42));
  rim.rotation.x = Math.PI/2;
  rim.position.y = 0.482;
  bowl.add(rim);

  const sphere = new THREE.SphereGeometry(1, 18, 12);
  function topping(glaze, position, size, roll = 0) {
    const mesh = new THREE.Mesh(sphere, glaze);
    mesh.position.set(...position);
    mesh.scale.set(...size);
    mesh.rotation.y = roll;
    bowl.add(mesh);
    return mesh;
  }
  const rice = material(0xffefd1);
  topping(rice, [0,0.40,0], [0.94,0.26,0.92]);
  for (let index = 0; index < 36; index++) {
    const radius = Math.sqrt(index/36) * 0.87;
    const angle = index * 2.399963;
    const height = 0.40 + 0.26 * Math.sqrt(1 - (radius/0.94)**2);
    topping(rice, [radius*Math.cos(angle),height,radius*Math.sin(angle)], [0.09,0.032,0.039], angle);
  }
  const egg = material(0xffffeb, 0.42);
  topping(egg, [0.21,0.64,0.09], [0.43,0.083,0.34], 0.25);
  topping(material(0xf5a627, 0.35), [0.22,0.72,0.13], [0.22,0.115,0.20]);
  const leaf = material(0x4c8137);
  topping(leaf, [-0.46,0.64,0.16], [0.26,0.046,0.099], 0.5).rotation.z = -0.32;
  topping(leaf, [-0.49,0.66,-0.12], [0.23,0.048,0.1], -0.6).rotation.z = -0.41;
  const carrot = material(0xd45b37);
  topping(carrot, [-0.16,0.62,-0.53], [0.155,0.073,0.10], 0.2);
  topping(carrot, [0.13,0.59,-0.62], [0.14,0.077,0.095], -0.5);

  let yaw = -0.22;
  let tilt = 0;
  let animation = 0;
  let pointer = null;
  function draw() {
    bowl.rotation.set(tilt, yaw, 0);
    renderer.render(scene, camera);
  }

  function stop() {
    cancelAnimationFrame(animation);
    animation = 0;
  }

  function turn(angle, duration) {
    stop();
    if (reducedMotion.matches || document.hidden) {
      yaw += angle;
      draw();
      return;
    }
    const start = performance.now();
    const initialYaw = yaw;
    function step(now) {
      const progress = Math.min(1, (now-start)/duration);
      yaw = initialYaw + angle * (1 - (1-progress)**3);
      draw();
      animation = progress < 1 ? requestAnimationFrame(step) : 0;
    }
    animation = requestAnimationFrame(step);
  }

  button.addEventListener('pointerdown', event => {
    if (event.button !== 0 || pointer) return;
    stop();
    pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, yaw, tilt, dragged:false};
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) pointer.dragged = true;
    if (!pointer.dragged) return;
    yaw = pointer.yaw + dx * 0.04;
    tilt = THREE.MathUtils.clamp(pointer.tilt + dy * 0.02, -0.5, 0.5);
    draw();
  });
  button.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return;
    if (!pointer.dragged) turn(Math.PI / 3, 520);
    pointer = null;
  });
  button.addEventListener('lostpointercapture', () => { pointer = null; });
  button.addEventListener('click', event => {
    if (event.detail === 0) turn(Math.PI / 3, 520);
  });
  reducedMotion.addEventListener('change', event => { if (event.matches) stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  canvas.addEventListener('webglcontextlost', () => {
    stop();
    button.classList.remove('brand-ready');
    button.disabled = true;
  });

  draw();
  button.classList.add('brand-ready');
  button.disabled = false;
  if (!reducedMotion.matches) turn(0.52, 1800);
}
