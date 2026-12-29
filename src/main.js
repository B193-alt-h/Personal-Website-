import './style.css';
import * as THREE from 'three';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Minimalist outer wireframe + inner metallic core
const group = new THREE.Group();

const outerGeo = new THREE.IcosahedronGeometry(1.35, 1);
const outerMat = new THREE.MeshBasicMaterial({
  color: 0xf4f4f5,
  wireframe: true,
  transparent: true,
  opacity: 0.22,
});
const outerMesh = new THREE.Mesh(outerGeo, outerMat);

const innerGeo = new THREE.OctahedronGeometry(0.55, 0);
const innerMat = new THREE.MeshStandardMaterial({
  color: 0x27272a,
  metalness: 0.85,
  roughness: 0.2,
});
const innerMesh = new THREE.Mesh(innerGeo, innerMat);

group.add(outerMesh);
group.add(innerMesh);
scene.add(group);

// Subtle monochrome ambient particles
const particleCount = 120;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i++) {
  positions[i] = (Math.random() - 0.5) * 14;
}
const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particleMat = new THREE.PointsMaterial({
  color: 0xa1a1aa,
  size: 0.025,
  transparent: true,
  opacity: 0.45,
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

const light = new THREE.DirectionalLight(0xffffff, 2.5);
light.position.set(3, 4, 2);
scene.add(light);
scene.add(new THREE.AmbientLight(0xffffff, 0.5));

camera.position.z = 4.5;

// Track mouse position softly
const mouse = { x: 0, y: 0 };
window.addEventListener('mousemove', (e) => {
  mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
  mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

function updateLayout() {
  const isMobile = window.innerWidth < 768;
  group.position.x = isMobile ? 0 : 1.65;
  group.scale.setScalar(isMobile ? 0.8 : 1);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', updateLayout);
updateLayout();

function animate() {
  requestAnimationFrame(animate);

  const scrollTarget = window.scrollY * 0.0025;
  const targetRotY = scrollTarget + mouse.x * 0.25;
  const targetRotX = mouse.y * 0.18;

  group.rotation.y += (targetRotY - group.rotation.y) * 0.05;
  group.rotation.x += (targetRotX - group.rotation.x) * 0.04;
  outerMesh.rotation.z += 0.0008;
  innerMesh.rotation.y -= 0.004;

  particles.rotation.y += 0.0003;
  particles.rotation.x = mouse.y * 0.05;

  renderer.render(scene, camera);
}

animate();
