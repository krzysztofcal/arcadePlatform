import * as THREE from 'three';

/** Light that belongs to a hall. The people, the wall and the lamps read it from here, so that everything in the picture stands in the same light. */
export const air = {
  edge: { value: new THREE.Color().setRGB(1, 0.62, 0.36) },    // comes round the shoulders and the hair from behind
  below: { value: new THREE.Vector2(1, 0) },                   // how dark a body gets towards the lap: at the rail, on the table level
  eyes: { value: 0 },                                          // 1: lids throw a shadow on the eyes and a lamp is mirrored in them
  calm: { value: 0 }                                           // 1: hair far away does not glitter
};

const FULL = { vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', depthTest: false, depthWrite: false };
const quad = (shader) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ ...FULL, ...shader })); m.frustumCulled = false; return m; };

/**
 * The hall a little out of focus behind the people, with lights that bloom into the air; everybody still sees where the table stands.
 * It is worked out once when the hall is loaded; afterwards the wall costs one look into a picture, as before.
 */
export function soften(renderer, picture, mood) {
  const w = 1600, h = 350, out = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthBuffer: false, wrapS: THREE.MirroredRepeatWrapping });
  const q = quad({
    uniforms: { wall: { value: picture }, blur: { value: mood.blur }, boost: { value: mood.boost }, glow: { value: mood.glow }, tint: { value: new THREE.Color().setRGB(...mood.tint) }, haze: { value: new THREE.Vector4(...mood.haze) }, vivid: { value: mood.vivid } },
    fragmentShader: `varying vec2 vUv; uniform sampler2D wall; uniform float blur, boost, glow, vivid; uniform vec3 tint; uniform vec4 haze;
      const vec2 px = vec2(1. / 1600., 1. / 350.);
      vec3 at(vec2 p, float l){ p.y = clamp(1. - abs(1. - abs(p.y)), .006, .994); vec3 c = texture2D(wall, p, l).rgb; float m = dot(c, vec3(.3, .55, .15)); return c * (1. + boost * m * m * m); }
      void main(){
        vec3 c = vec3(0.), g = vec3(0.); float n = 0., k = 0.;
        for (int i = 0; i < 72; i++) { float f = sqrt((float(i) + .5) / 72.), a = float(i) * 2.39996; vec3 s = at(vUv + vec2(cos(a), sin(a)) * f * blur * px, max(0., log2(blur * .22))); float w = 1. + .4 * dot(s, vec3(.33)); c += s * w; n += w; }
        for (int i = 0; i < 72; i++) { float f = (float(i) + .5) / 72., a = float(i) * 2.39996; vec3 s = at(vUv + vec2(cos(a), sin(a)) * f * 150. * px, 4.); float w = 1. - f * .8; g += max(vec3(0.), s - .45) * w; k += w; }
        c = c / n + g / k * glow; c = max(vec3(0.), mix(vec3(dot(c, vec3(.3, .55, .15))), c, vivid)) * tint;
        gl_FragColor = vec4(mix(c, haze.rgb, haze.a * exp(-vUv.y * 2.4)), 1.);
      }`
  });
  const old = renderer.getRenderTarget(), cam = new THREE.Camera(), scene = new THREE.Scene();
  scene.add(q);
  renderer.setRenderTarget(out); renderer.render(scene, cam); renderer.setRenderTarget(old);
  q.geometry.dispose(); q.material.dispose();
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
    void main(){ vec2 v = (vUv - vec2(.5, .6)) * vec2(1.05, 1.1); float a = power * smoothstep(.12, .95, dot(v, v) * 2.2) + low * smoothstep(.42, 0., vUv.y);
      a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .012; gl_FragColor = vec4(.004, .005, .008, clamp(a, 0., 1.)); }` });
  m.renderOrder = 999; m.visible = false; m.castShadow = m.receiveShadow = false;
  m.userData.set = (power, low) => { m.material.uniforms.power.value = power; m.material.uniforms.low.value = low; m.visible = power + low > 0; };
  scene.add(m);
  return m;
}
