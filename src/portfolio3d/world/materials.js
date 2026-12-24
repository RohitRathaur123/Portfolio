import * as THREE from "three";

// The whole site can rise out of its own floor plan. One number (uRise, 0 to 1)
// drives every material, so the opening costs nothing extra to draw. Paint on the
// ground (below 12 cm) keeps its height, and flat buildings keep 2% of theirs, so
// surfaces never fall into each other.
export const RISE_FUNCTION = `
uniform float uRise;
float riseHeight( vec3 p ) {
  float wait = min( length( ( p.xz - vec2( -4.0, -6.0 ) ) * vec2( 1.0, 1.35 ) ) / 78.0, 1.3 );
  float t = clamp( uRise * 2.3 - wait, 0.0, 1.0 );
  float grown = max( 1.0 - pow( 1.0 - t, 3.0 ), 0.02 );
  return min( p.y, 0.12 ) + max( p.y - 0.12, 0.0 ) * grown;
}`;
const RISE_VERTEX = `
vec4 siteP = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  siteP = instanceMatrix * siteP;
#endif
siteP = modelMatrix * siteP;
siteP.y = riseHeight( siteP.xyz );
vec4 mvPosition = viewMatrix * siteP;
gl_Position = projectionMatrix * mvPosition;
`;

export function withRise(material, uniforms) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRise = uniforms.uRise;
    shader.vertexShader =
      RISE_FUNCTION + "\n" + shader.vertexShader.replace("#include <project_vertex>", RISE_VERTEX);
  };
  material.customProgramCacheKey = () => "site-rise";
  return material;
}

export function createMaterials() {
  const uniforms = {
    uRise: { value: 1 },
    uNight: { value: 0 },
    uTime: { value: 0 },
  };
  const rise = (m) => withRise(m, uniforms);

  const clay = rise(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const live = rise(new THREE.MeshBasicMaterial({ vertexColors: true }));
  // The entrance of the university: like clay by day, lit by lamps at night.
  const room = rise(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: "#ffd9a0", emissiveIntensity: 0 }));
  const risen = room.onBeforeCompile;
  room.onBeforeCompile = (shader) => {
    risen(shader);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;"
    );
  };
  room.customProgramCacheKey = () => "site-room";
  const sign = rise(new THREE.MeshBasicMaterial({ color: "#14304a" }));
  const ink = rise(new THREE.LineBasicMaterial({ color: "#14304a", transparent: true, opacity: 0.4 }));

  // Window panes: cool glass by day, warm lights that switch on and off by night.
  const panes = new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms,
      uGlassA: { value: new THREE.Color("#6f93a9") },
      uGlassB: { value: new THREE.Color("#a9c4d2") },
      uDark: { value: new THREE.Color("#2b3368") },
      uWarm: { value: new THREE.Color("#ffc25e") },
      uPale: { value: new THREE.Color("#ffe7b8") },
    },
    vertexShader: `
      ${RISE_FUNCTION}
      attribute float aSeed;
      varying float vSeed;
      varying vec2 vUv;
      void main() {
        vSeed = aSeed;
        vUv = uv;
        vec3 transformed = position;
        ${RISE_VERTEX}
      }`,
    fragmentShader: `
      uniform float uNight, uTime;
      uniform vec3 uGlassA, uGlassB, uDark, uWarm, uPale;
      varying float vSeed;
      varying vec2 vUv;
      void main() {
        vec3 day = mix( uGlassA, uGlassB, vUv.y * 0.7 + vSeed * 0.3 );
        float turn = floor( uTime * 0.045 + vSeed * 13.0 );
        float lit = step( 0.42, fract( vSeed * 7.13 + turn * 0.381 ) );
        vec3 night = mix( uDark, mix( uWarm, uPale, fract( vSeed * 31.7 ) ), lit );
        gl_FragColor = vec4( mix( day, night, uNight ), 1.0 );
        #include <colorspace_fragment>
      }`,
  });

  return { uniforms, clay, room, live, sign, ink, panes, rise };
}
