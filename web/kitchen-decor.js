import * as THREE from './vendor/three/three.module.min.js';

const decoration = document.querySelector('.kitchen-decor');
const canvas = decoration.querySelector('canvas');
const context = canvas.getContext('webgl2', {alpha: true, antialias: true, powerPreference: 'low-power'});

if (context) {
  try {
    mount(context);
  } catch (error) {
    console.warn('Could not render the kitchen decoration.', error);
  }
}

function mount(context) {
  const renderer = new THREE.WebGLRenderer({canvas, context, alpha: true, antialias: true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2, 2, 1.3, -1.3, 0.1, 20);
  camera.position.set(0.5, 4, 5);
  camera.lookAt(0, 0.22, 0);
  scene.add(new THREE.HemisphereLight(0xfff8de, 0x695444, 1.7));
  const sunlight = new THREE.DirectionalLight(0xffedd1, 2.1);
  sunlight.position.set(-3, 5, 2);
  scene.add(sunlight);

  const display = new THREE.Group();
  scene.add(display);
  display.rotation.y = -0.34;

  function mesh(parent, geometry, color) {
    const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({color, roughness: 0.7}));
    parent.add(object);
    return object;
  }

  // The low maple board and cream-colored bowl share the same soft lighting.
  const board = mesh(display, new THREE.CylinderGeometry(1.12, 1.15, 0.16, 48), 0xc7945b);
  board.scale.set(1.32, 1, 0.75);
  board.position.set(-0.23, 0, 0.08);

  const profile = [[0,0],[0.23,0],[0.33,0.05],[0.45,0.19],[0.49,0.29],[0.46,0.31],[0.42,0.21],[0.30,0.08],[0,0.05]];
  const bowl = mesh(display, new THREE.LatheGeometry(profile.map(([x,y]) => new THREE.Vector2(x,y)), 36), 0xffdfab);
  bowl.position.set(0.61, 0.08, 0.08);

  const berryGeometry = new THREE.SphereGeometry(1, 20, 14);
  const leafGeometry = new THREE.SphereGeometry(1, 12, 8);
  const tomatoPositions = [[-0.75,0.32,0.10,0.28],[-0.47,0.28,-0.34,0.24],[-0.29,0.26,0.39,0.20],[0.61,0.40,0.08,0.18]];
  for (const [x,y,z,radius] of tomatoPositions) {
    const fruit = new THREE.Group();
    fruit.position.set(x,y,z);
    display.add(fruit);
    const tomato = mesh(fruit, berryGeometry, x < -0.5 ? 0xc9442b : 0xe05a34);
    tomato.scale.set(radius,radius*0.9,radius);
    for (let index = 0; index < 5; index++) {
      const angle = index * Math.PI * 0.4;
      const leaf = mesh(fruit, leafGeometry, 0x487344);
      leaf.position.set(Math.cos(angle)*radius*0.26, radius*0.87, Math.sin(angle)*radius*0.26);
      leaf.scale.set(radius*0.34,0.022,radius*0.115);
      leaf.rotation.y = -angle;
    }
  }

  for (const [x,z,angle,color] of [[-0.14,-0.39,-0.3,0x678a55],[0.10,-0.29,0.8,0x86a46b],[-0.07,-0.58,-0.9,0x547c49]]) {
    const leaf = mesh(display, leafGeometry, color);
    leaf.position.set(x,0.12,z);
    leaf.scale.set(0.29,0.035,0.11);
    leaf.rotation.y = angle;
  }

  let ready = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function draw() {
    renderer.render(scene, camera);
  }
  const resize = new ResizeObserver(([entry]) => {
    const {width,height} = entry.contentRect;
    if (!width || !height) return;
    const halfWidth = 1.26 * width / height;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = 1.26;
    camera.bottom = -1.26;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
    if (!ready) {
      decoration.classList.add('decor-ready');
      ready = true;
    }
  });
  resize.observe(decoration);

  const header = decoration.closest('.plan-header');
  header.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const {left,width} = header.getBoundingClientRect();
    display.rotation.y = -0.34 + ((event.clientX-left)/width-0.5)*0.45;
    draw();
  });
  header.addEventListener('pointerleave', () => {
    display.rotation.y = -0.34;
    draw();
  });
  canvas.addEventListener('webglcontextlost', () => {
    resize.disconnect();
    decoration.classList.remove('decor-ready');
  });
}
