// Distant rolling foothills give the open arena a landscape instead of an empty plane.
// One instanced batch keeps the extra scenery inexpensive on mobile.
export function buildEnvironmentHills(args) {
  const { THREE, scene, IS_MOBILE } = args;
  const count = IS_MOBILE ? 12 : 18;
  const geometry = new THREE.SphereGeometry(1, IS_MOBILE ? 9 : 12, IS_MOBILE ? 6 : 8);
  const material = IS_MOBILE
    ? new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, fog: true })
    : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, vertexColors: true, fog: true });
  const hills = new THREE.InstancedMesh(geometry, material, count);
  const dummy = new THREE.Object3D();
  const palette = [0x789b68, 0x668c5c, 0x8eaa76, 0x577d55];

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.11;
    const radius = 34 + (i % 4) * 7;
    const width = 7 + (i % 3) * 2.4;
    const height = 4.5 + (i % 4) * 1.45;
    const depth = 8 + (i % 5) * 1.7;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    dummy.position.set(x, height * 0.34 - 0.55, z);
    dummy.rotation.set(0, -angle + 0.35, (i % 2 ? 1 : -1) * 0.035);
    dummy.scale.set(width, height, depth);
    dummy.updateMatrix();
    hills.setMatrixAt(i, dummy.matrix);
    hills.setColorAt(i, new THREE.Color(palette[i % palette.length]));
  }

  hills.instanceMatrix.needsUpdate = true;
  if (hills.instanceColor) hills.instanceColor.needsUpdate = true;
  hills.castShadow = false;
  hills.receiveShadow = false;
  hills.frustumCulled = false;
  hills.name = 'distant-rolling-foothills';
  scene.add(hills);
  return hills;
}
