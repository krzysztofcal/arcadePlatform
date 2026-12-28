import * as THREE from 'three';

/** Light that belongs to a hall and is read by the skin of everybody in it */
export const air = { edge: { value: new THREE.Color().setRGB(1, 0.62, 0.36) } }; // comes round the shoulders and the hair from behind

const FULL = { vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', depthTest: false, depthWrite: false };
const quad = (shader) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...FULL, ...shader })); m.frustumCulled = false; return m; };

/**
 * The hall a little out of focus behind the people, with lights that bloom into the air; everybody still sees where the table stands.
 * It is worked out once when the hall is loaded; afterwards the wall costs one look into a picture, as before.
 */
export function soften(renderer, picture, mood) {
  const AT = `varying vec2 vUv; uniform sampler2D wall; uniform float boost; const vec2 px = vec2(1. / 1600., 1. / 350.);
    vec3 at(vec2 p, float l){ p.y = clamp(1. - abs(1. - abs(p.y)), .006, .994); vec3 c = textureLod(wall, p, l).rgb; float m = dot(c, vec3(.3, .55, .15)); return c * (1. + boost * m * m * m); }`;
  const target = (w, h, mips) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: mips, minFilter: mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, depthBuffer: false, wrapS: THREE.MirroredRepeatWrapping });
  const wall = { value: picture }, boost = { value: mood.boost }, small = target(320, 70, false), out = target(1600, 350, true);
  // the glow of the lamps is wide and soft: a small picture is enough for it
  const glow = quad({ uniforms: { wall, boost }, fragmentShader: `${AT}
    void main(){ vec3 g = vec3(0.); float k = 0.;
      for (int i = 0; i < 160; i++) { float f = sqrt((float(i) + .5) / 160.), a = float(i) * 2.39996, w = (1. - f) * (1. - f); g += max(vec3(0.), at(vUv + vec2(cos(a), sin(a)) * f * 150. * px, 5.) - .3) * w; k += w; }
      gl_FragColor = vec4(g / k, 1.); }` });
  const lens_ = quad({
    uniforms: { wall, boost, glow: { value: small.texture }, power: { value: mood.glow }, blur: { value: mood.blur }, tint: { value: new THREE.Color().setRGB(...mood.tint) }, haze: { value: new THREE.Vector4(...mood.haze) }, vivid: { value: mood.vivid } },
    fragmentShader: `${AT} uniform sampler2D glow; uniform float power, blur, vivid; uniform vec3 tint; uniform vec4 haze;
      void main(){ vec3 c = vec3(0.); float n = 0.;
        for (int i = 0; i < 24; i++) { float f = sqrt((float(i) + .5) / 24.), a = float(i) * 2.39996; vec3 s = at(vUv + vec2(cos(a), sin(a)) * f * blur * px, 0.); float w = 1. + .4 * dot(s, vec3(.33)); c += s * w; n += w; }
        c = c / n + texture2D(glow, vUv).rgb * power; c = max(vec3(0.), mix(vec3(dot(c, vec3(.3, .55, .15))), c, vivid)) * tint;
        gl_FragColor = vec4(mix(c, haze.rgb, haze.a * exp(-vUv.y * 2.4)), 1.); }`
  });
  const old = renderer.getRenderTarget(), cam = new THREE.Camera(), scene = new THREE.Scene();
  for (const [q, to] of [[glow, small], [lens_, out]]) { scene.add(q); renderer.setRenderTarget(to); renderer.render(scene, cam); scene.remove(q); q.geometry.dispose(); q.material.dispose(); }
  renderer.setRenderTarget(old); small.dispose();
  out.texture.anisotropy = 4;
  return out;
}

/** what skin, leather, brass and cards mirror: this hall, the lamps over the table and the cloth below. `hall`: wall, floor and ceiling around the origin of the hall */
export function reflection(renderer, hall, mood, felt) {
  const scene = new THREE.Scene(), own = [], put = (geometry, r, g, b, x, y, z) => { const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y, z); scene.add(m); own.push(m); };
  const parent = hall.parent, [r, g, b] = mood.lamp;
  scene.add(hall);
  for (const x of [-0.8, 0, 0.8]) put(new THREE.SphereGeometry(0.17, 12, 8), r, g, b, x, 2.1, 0);
  if (mood.window) { const [wr, wg, wb, x, y, z, size] = mood.window; put(new THREE.SphereGeometry(size / 2, 16, 12), wr, wg, wb, x, y, z); }
  put(new THREE.CircleGeometry(1, 32).rotateX(-Math.PI / 2).scale(1.35, 1, 0.75), ...felt, 0, 0.74, 0);
  const pmrem = new THREE.PMREMGenerator(renderer), made = pmrem.fromScene(scene, 0, 0.05, 20, { size: 128, position: new THREE.Vector3(0, 1.25, 0) });
  pmrem.dispose();
  for (const m of own) { m.geometry.dispose(); m.material.dispose(); }
  parent.add(hall);
  return made;
}

/** darker towards the corners, like a real lens; one quad, no pass over the picture */
export function lens(scene) {
  const m = quad({ uniforms: { power: { value: 0 }, low: { value: 0 } }, transparent: true, toneMapped: false, fragmentShader: `varying vec2 vUv; uniform float power, low;
    void main(){ vec2 v = (vUv - vec2(.5, .6)) * vec2(1.05, 1.1); float a = power * smoothstep(.12, .95, dot(v, v) * 2.2) + low * (1. - smoothstep(0., .42, vUv.y));
      a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .012; gl_FragColor = vec4(.004, .005, .008, clamp(a, 0., 1.)); }` });
  m.renderOrder = 999; m.castShadow = m.receiveShadow = false;
  m.userData.set = (power, low) => { m.material.uniforms.power.value = power; m.material.uniforms.low.value = low; };
  scene.add(m);
  return m;
}
