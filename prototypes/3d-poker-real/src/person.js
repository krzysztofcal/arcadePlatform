import * as THREE from 'three';

/** Skin: light wraps around the form and turns red at the edge of the shadow, like real skin. */
export function makeSkin(source, wrap) {
  const m = new THREE.MeshPhysicalMaterial({
    map: source.map, normalMap: source.normalMap, normalScale: source.normalScale, roughnessMap: source.roughnessMap,
    roughness: 1, metalness: 0, specularIntensity: 0.55, sheen: 0.18, sheenRoughness: 0.55, sheenColor: new THREE.Color(0.9, 0.72, 0.6)
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.wrap = { value: new THREE.Vector3(...wrap) };
    const direct = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
      'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
      'vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;\n\treflectedLight.directDiffuse += softIrradiance * diffuseBRDF * ( 1.0 - F );'
    );
    if (!direct.includes('softIrradiance')) return;
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', 'uniform vec3 wrap;\n' + direct);
  };
  return m;
}
export function makeCloth(source) {
  return makeSkin(source, [0.06, 0.05, 0.05]);
}

const q = new THREE.Quaternion();
const axis = new THREE.Vector3();
const v = new THREE.Vector3();
const look = new THREE.Vector3();
const parent = new THREE.Quaternion();
const smooth = (x) => x * x * (3 - 2 * x);
const noise = (t, s) => Math.sin(t * 0.61 + s) * 0.5 + Math.sin(t * 1.13 + s * 2.3) * 0.3 + Math.sin(t * 2.17 + s * 4.1) * 0.2;

/** Seated pose from the file plus small live movement: breathing, blinking, gaze, fingers. */
export class Person {
  constructor(gltf, make) {
    this.bones = {};
    this.rest = {};
    this.head = null;
    gltf.scene.traverse((o) => {
      if (o.isBone) this.bones[o.name] = o;
      if (!o.isMesh) return;
      o.frustumCulled = false;
      o.castShadow = true;
      o.receiveShadow = true;
      const isHead = o.material.name.includes('head') || Boolean(o.morphTargetInfluences);
      if (isHead) this.head = o;
      for (const t of [o.material.map, o.material.normalMap]) if (t) t.anisotropy = 8;
      o.material = isHead ? make.makeSkin(o.material, [0.32, 0.13, 0.07]) : make.makeCloth(o.material);
    });
    const mixer = new THREE.AnimationMixer(gltf.scene);
    for (const clip of gltf.animations) mixer.clipAction(clip).play();
    mixer.setTime(0);
    mixer.stopAllAction = () => {};
    for (const [n, b] of Object.entries(this.bones)) this.rest[n] = b.quaternion.clone();
    this.yaw = 0;
    this.pitch = 0;
    gltf.scene.updateMatrixWorld(true);
  }

  /** rotate a bone about a world axis on top of the seated pose */
  turn(name, x, y, z, angle) {
    const b = this.bones[name];
    if (!b) return;
    b.parent.getWorldQuaternion(parent).invert();
    q.setFromAxisAngle(axis.set(x, y, z).applyQuaternion(parent).normalize(), angle);
    b.quaternion.premultiply(q);
  }

  blink(t) {
    // irregular blinks, sometimes a double one
    const c = t % 9.7;
    let k = 0;
    for (const at of [1.3, 4.9, 5.25, 8.4]) {
      const d = c - at;
      if (d > 0 && d < 0.24) k = Math.max(k, d < 0.08 ? smooth(d / 0.08) : 1 - smooth((d - 0.08) / 0.16));
    }
    return k;
  }

  update(t, camera) {
    for (const [n, b] of Object.entries(this.bones)) b.quaternion.copy(this.rest[n]);
    const breath = Math.sin(t * 1.45);
    this.turn('spine', 1, 0, 0, breath * 0.006 + noise(t * 0.5, 1) * 0.006);
    this.turn('chest', 1, 0, 0, -breath * 0.009);
    this.turn('clavL', 0, 0, 1, breath * 0.012);
    this.turn('clavR', 0, 0, 1, -breath * 0.012);
    // looks at the viewer, from time to time down at the cards
    const head = this.bones.head;
    if (head) {
      head.updateWorldMatrix(true, false);
      head.getWorldPosition(v);
      const cycle = t % 14;
      const cards = smooth(Math.min(1, Math.max(0, (cycle - 6) / 0.7))) * (1 - smooth(Math.min(1, Math.max(0, (cycle - 9.6) / 0.8))));
      look.copy(camera.position).sub(v);
      const yaw = THREE.MathUtils.clamp(Math.atan2(look.x, look.z), -0.75, 0.75) * 0.8 * (1 - cards);
      const pitch = THREE.MathUtils.clamp(-Math.atan2(look.y, Math.hypot(look.x, look.z)), -0.25, 0.3) * 0.6 * (1 - cards) + cards * 0.34;
      this.yaw += (yaw - this.yaw) * 0.06;
      this.pitch += (pitch - this.pitch) * 0.08;
      this.turn('chest', 0, 1, 0, this.yaw * 0.12);
      this.turn('head', 0, 1, 0, this.yaw * 0.88 + noise(t, 3) * 0.018);
      this.turn('head', Math.cos(this.yaw), 0, -Math.sin(this.yaw), this.pitch + noise(t, 7) * 0.014);
      this.turn('head', 0, 0, 1, noise(t * 0.8, 11) * 0.02);
    }
    // fingers drum lightly on the felt
    const drum = t % 11;
    if (drum < 1.5) for (let i = 0; i < 4; i += 1) {
      const p = (drum - i * 0.11) % 0.75;
      if (p > 0 && p < 0.24) this.turn('f' + (4 - i) + 'aL', 1, 0, 0, -Math.sin((p / 0.24) * Math.PI) * 0.16);
    }
    if (this.head && this.head.morphTargetInfluences) this.head.morphTargetInfluences[0] = this.blink(t);
  }
}
