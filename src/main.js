import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// get canvas DOM element
const canvas = document.querySelector('#canvas');

// create a scene and set cube map background
const scene = new THREE.Scene();
scene.background = new THREE.CubeTextureLoader()
  .setPath('/textures/cubeMap/')
  .load(['px.png', 'nx.png', 'py.png', 'ny.png', 'pz.png', 'nz.png']);

// create a basic sphere geometry
const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);

// initiate texture loader and load all planet textures
const textureLoader = new THREE.TextureLoader();
const sunTexture = textureLoader.load('/textures/2k_sun.jpg');
const marsTexture = textureLoader.load('/textures/2k_mars.jpg');
const mercuryTexture = textureLoader.load('/textures/2k_mercury.jpg');
const moonTexture = textureLoader.load('/textures/2k_moon.jpg');
const venusTexture = textureLoader.load('/textures/2k_venus_surface.jpg');
const earthTexture = textureLoader.load('/textures/2k_earth_daymap.jpg');

// create all materials from the textures
const sunMaterial = new THREE.MeshBasicMaterial({
  map: sunTexture,
});
const marsMaterial = new THREE.MeshStandardMaterial({
  map: marsTexture,
});
const mercuryMaterial = new THREE.MeshStandardMaterial({
  map: mercuryTexture,
});
const moonMaterial = new THREE.MeshStandardMaterial({
  map: moonTexture,
});
const venusMaterial = new THREE.MeshStandardMaterial({
  map: venusTexture,
});
const earthMaterial = new THREE.MeshStandardMaterial({
  map: earthTexture,
});

// create the sun mesh
const sunMesh = new THREE.Mesh(sphereGeometry, sunMaterial);
sunMesh.scale.setScalar(5);
scene.add(sunMesh);

// create all other planet meshes
const planets = [
  {
    name: 'Mercury',
    radius: 0.5,
    distance: 10,
    speed: 0.01,
    material: mercuryMaterial,
    moons: [],
  },
  {
    name: 'Venus',
    radius: 0.8,
    distance: 15,
    speed: 0.007,
    material: venusMaterial,
    moons: [],
  },
  {
    name: 'Earth',
    radius: 1,
    distance: 20,
    speed: 0.005,
    material: earthMaterial,
    moons: [
      {
        name: 'Moon',
        radius: 0.3,
        distance: 3,
        speed: 0.015,
      },
    ],
  },
  {
    name: 'Mars',
    radius: 0.7,
    distance: 25,
    speed: 0.003,
    material: marsMaterial,
    moons: [
      {
        name: 'Phobos',
        radius: 0.1,
        distance: 2,
        speed: 0.02,
      },
      {
        name: 'Deimos',
        radius: 0.2,
        distance: 3,
        speed: 0.015,
        color: 0xffffff,
      },
    ],
  },
];

const planetMeshes = planets.map((planet) => {
  const planetMesh = new THREE.Mesh(sphereGeometry, planet.material);
  planetMesh.scale.setScalar(planet.radius);
  planetMesh.position.x = planet.distance;
  scene.add(planetMesh);

  if (planet.moons.length > 0) {
    planet.moons.forEach((moon) => {
      const moonMesh = new THREE.Mesh(sphereGeometry, moonMaterial);
      moonMesh.scale.setScalar(moon.radius);
      moonMesh.position.x = moon.distance;
      planetMesh.add(moonMesh);
    });
  }
  return planetMesh;
});

// create a perspective camera
const camera = new THREE.PerspectiveCamera(
  35,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.z = 100;
scene.add(camera);

// create lights
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight = new THREE.PointLight(0xffffff, 400, 0, 1.5);
scene.add(pointLight);

// create a control
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.minDistance = 20;
controls.maxDistance = 200;

// create a renderer and initiate render
const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.render(scene, camera);

// add resize listeners
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// initialize clock
const clock = new THREE.Clock();

// animation loop
function animate() {
  const delta = clock.getDelta();

  // rotation
  planetMeshes.forEach((planet, planetIndex) => {
    planet.rotation.y += planets[planetIndex].speed * delta * 100;
    // orbiting
    planet.position.x =
      Math.sin(planet.rotation.y) * planets[planetIndex].distance;
    planet.position.z =
      Math.cos(planet.rotation.y) * planets[planetIndex].distance;

    // moons rotation and orbition
    planet.children.forEach((moon, moonIndex) => {
      moon.rotation.y +=
        planets[planetIndex].moons[moonIndex].speed * delta * 100;
      moon.position.x =
        Math.sin(moon.rotation.y) *
        planets[planetIndex].moons[moonIndex].distance;
      moon.position.z =
        Math.cos(moon.rotation.y) *
        planets[planetIndex].moons[moonIndex].distance;
    });
  });
  controls.update();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);
