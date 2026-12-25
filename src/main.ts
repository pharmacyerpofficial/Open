import "./style.css";

type Vec3 = [number, number, number];
const canvas = document.querySelector<HTMLCanvasElement>("#scene")!;
const statusEl = document.querySelector<HTMLElement>("#status")!;
const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });

if (!gl) {
  statusEl.textContent = "WebGL 2 is unavailable in this browser.";
  throw new Error("This prototype requires WebGL 2.");
}

const vertexShader = `#version 300 es
in vec3 aPosition;
in vec3 aNormal;
uniform mat4 uViewProjection;
uniform vec3 uDragonPosition;
uniform float uDragonYaw;
uniform float uDragonPitch;
uniform float uDragonBank;
uniform float uDragonMode;
uniform float uDragonWings;
uniform float uDragonSpeed;
uniform float uTime;
out vec3 vNormal;
out vec3 vPosition;
out float vDragon;
void main() {
  vec3 p = aPosition;
  vec3 n = aNormal;
  vDragon = uDragonMode;
  if (uDragonMode > 0.5) {
    // Slightly larger silhouette keeps the creature readable on phone screens.
    p *= 1.18;
    if (uDragonWings > 0.5) {
      // Rotate each whole wing from its shoulder, then flex the outer membrane.
      float side = sign(p.x);
      float speedBlend = smoothstep(1.0, 22.0, abs(uDragonSpeed));
      float wingRate = mix(3.35, 6.1, speedBlend);
      float wingPower = sin(uTime * wingRate);
      wingPower = sign(wingPower) * pow(abs(wingPower), 0.72);
      float flap = wingPower * mix(0.42, 0.88, speedBlend);
      // True bird-like flap: rotate each sideways wing up/down in the X/Y
      // plane around its shoulder. The mirrored sign makes both tips rise/fall together.
      float angle = side * flap;
      float wingX = p.x - side * 0.50;
      float wingY = p.y - 0.28;
      p.x = side * 0.50 + wingX * cos(angle) - wingY * sin(angle);
      p.y = 0.28 + wingX * sin(angle) + wingY * cos(angle);
      n = vec3(n.x*cos(angle)-n.y*sin(angle),n.x*sin(angle)+n.y*cos(angle),n.z);
      float outer = smoothstep(0.85,3.75,abs(p.x));
      float flex = outer*sin(uTime*wingRate+1.05)*0.20;
      p.y += flex;
      p.z += outer*cos(uTime*wingRate+0.55)*0.10;
      n = normalize(n+vec3(-flex*0.12,0.0,outer*0.06));
    } else {
      // A living spine-to-tail wave, plus a small breathing motion in the chest.
      float tail = max(0.0, p.z - 0.48);
      p.x += sin(uTime * 2.55 + p.z * 1.55) * tail * 0.075;
      p.y += sin(uTime * 2.55 + p.z * 1.55) * tail * 0.035;
      p.y += sin(uTime * 2.1) * max(0.0, 0.9 - abs(p.z)) * 0.026;
      if (p.y < -0.35 && abs(p.x) > 0.36) {
        p.z += sin(uTime * 5.0 + p.z * 2.0) * 0.075;
        p.y += abs(sin(uTime * 5.0 + p.z * 2.0)) * 0.035;
      }
    }
    // Bank around the forward axis, then pitch the body before yawing into world space.
    float cb = cos(uDragonBank), sb = sin(uDragonBank);
    p = vec3(p.x, p.y * cb - p.z * sb, p.y * sb + p.z * cb);
    n = vec3(n.x, n.y * cb - n.z * sb, n.y * sb + n.z * cb);
    float cp = cos(uDragonPitch), sp = sin(uDragonPitch);
    p = vec3(p.x, p.y * cp - p.z * sp, p.y * sp + p.z * cp);
    n = vec3(n.x, n.y * cp - n.z * sp, n.y * sp + n.z * cp);
    float c = cos(uDragonYaw), si = sin(uDragonYaw);
    // The dragon model faces local -Z. Use the matching yaw convention
    // so positive steering turns both its nose and travel direction to the right.
    p = vec3(c * p.x - si * p.z, p.y, si * p.x + c * p.z) + uDragonPosition;
    n = vec3(c * n.x - si * n.z, n.y, si * n.x + c * n.z);
  }
  vNormal = n;
  vPosition = p;
  gl_Position = uViewProjection * vec4(p, 1.0);
}`;

const fragmentShader = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vPosition;
in float vDragon;
uniform vec3 uSun;
uniform vec3 uTint;
uniform vec3 uCameraPosition;
uniform float uFlatColor;
uniform float uTime;
out vec4 outColor;

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise3(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i+vec3(1,0,0)),f.x),
                 mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),
                 mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void main() {
  vec3 n = normalize(vNormal);
  vec3 sunDir = normalize(uSun);
  float diffuse = max(dot(n, sunDir), 0.0);
  float height = vPosition.y;
  float slope = 1.0 - clamp(n.y, 0.0, 1.0);
  float distanceToCamera = distance(vPosition, uCameraPosition);

  // Multi-scale natural surface variation: broad color patches plus fine grain.
  float broad = noise3(vec3(vPosition.xz * 0.075, height * 0.035));
  float medium = noise3(vec3(vPosition.xz * 0.31, height * 0.12));
  float fine = noise3(vec3(vPosition.xz * 1.15, height * 0.4));
  float detail = broad * 0.52 + medium * 0.32 + fine * 0.16;

  vec3 deepGrass = vec3(0.075, 0.19, 0.095);
  vec3 meadow = vec3(0.19, 0.34, 0.14);
  vec3 sunGrass = vec3(0.34, 0.39, 0.19);
  vec3 alpineGrass = vec3(0.29, 0.32, 0.20);
  vec3 soil = vec3(0.29, 0.22, 0.15);
  vec3 rock = vec3(0.39, 0.39, 0.37);
  vec3 paleRock = vec3(0.53, 0.52, 0.47);
  vec3 snow = vec3(0.88, 0.91, 0.92);

  vec3 color = mix(deepGrass, meadow, smoothstep(-3.0, 10.0, height));
  color = mix(color, sunGrass, smoothstep(0.38, 0.76, detail) * 0.52);
  color = mix(color, alpineGrass, smoothstep(13.0, 22.0, height) * 0.65);
  color = mix(color, soil, smoothstep(0.35, 0.78, detail) * smoothstep(8.0, 21.0, height) * 0.42);
  float exposedRock = smoothstep(0.18, 0.68, slope) * (0.72 + medium * 0.28);
  color = mix(color, mix(rock, paleRock, medium * 0.55), exposedRock);
  color = mix(color, rock, smoothstep(20.0, 32.0, height) * 0.88);
  float snowLine = smoothstep(34.0 + broad * 2.2, 45.0 + broad * 2.2, height + slope * 4.0);
  color = mix(color, snow, snowLine);

  // Soft ambient fill, directional sunlight and restrained rim illumination.
  float ambient = 0.43 + 0.13 * clamp(n.y, 0.0, 1.0);
  float lighting = ambient + diffuse * 0.72;
  // Slowly drifting high cloud cover softly modulates sunlight on the landscape.
  float cloudField = noise3(vec3(vPosition.x * 0.035 + uTime * 0.012,
                                  vPosition.z * 0.035 - uTime * 0.008,
                                  2.7));
  float cloudShadow = smoothstep(0.48, 0.76, cloudField) * 0.17;
  lighting *= 1.0 - cloudShadow;
  vec3 viewDir = normalize(uCameraPosition - vPosition);
  vec3 halfDir = normalize(sunDir + viewDir);
  float specular = pow(max(dot(n, halfDir), 0.0), 28.0) * 0.10;
  float rim = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0) * 0.045;
  color = color * lighting + vec3(1.0, 0.91, 0.72) * specular + vec3(0.22, 0.34, 0.42) * rim;

  // Distance haze blends distant ridges into the mountain sky.
  float fog = smoothstep(105.0, 225.0, distanceToCamera);
  vec3 horizon = mix(vec3(0.72,0.80,0.84), vec3(0.56,0.68,0.76), smoothstep(0.0, 65.0, height));
  color = mix(color, horizon, fog * 0.82);
  color = mix(color, uTint, uFlatColor);
  // Animated water highlights and crossing ripples on blue flat meshes.
  float waterMask = step(0.12, uTint.b - uTint.r * 0.72) * uFlatColor;
  vec2 waterUV = vPosition.xz;
  float waveA = sin(waterUV.x * 1.8 + waterUV.y * 0.72 + uTime * 1.7);
  float waveB = sin(waterUV.y * 2.35 - waterUV.x * 0.48 - uTime * 1.25);
  float ripple = pow(max(0.0, waveA * 0.55 + waveB * 0.45), 5.0);
  float glint = pow(max(0.0, sin(waterUV.x * 3.4 + waterUV.y * 1.6 + uTime * 2.4)), 16.0);
  color = mix(color, vec3(0.43, 0.76, 0.91), waterMask * (0.10 + ripple * 0.19));
  color += vec3(0.48, 0.68, 0.72) * waterMask * glint * 0.20;
  if (vDragon > 0.5) {
    // Restrained organic scale variation and soft skin response, avoiding
    // the high-contrast faceted/plastic look.
    float scaleNoise = noise3(vPosition * 7.2);
    float broadScale = noise3(vPosition * 1.25);
    float scalePattern = smoothstep(0.34, 0.78, scaleNoise);
    vec3 dragonBase = uTint * (0.88 + broadScale * 0.10 + scalePattern * 0.035);
    float dragonDiffuse = 0.58 + max(dot(n, sunDir), 0.0) * 0.62;
    vec3 dragonView = normalize(uCameraPosition - vPosition);
    float dragonRim = pow(1.0 - max(dot(n, dragonView), 0.0), 2.8);
    float dragonSpec = pow(max(dot(n, normalize(sunDir + dragonView)), 0.0), 48.0) * 0.13;
    color = dragonBase * dragonDiffuse + vec3(0.20,0.42,0.28) * dragonRim * 0.24 + vec3(1.0,0.83,0.62) * dragonSpec;
  }
  outColor = vec4(color, 1.0);
}`;

function compile(type: number, source: string): WebGLShader {
  const shader = gl!.createShader(type)!;
  gl!.shaderSource(shader, source);
  gl!.compileShader(shader);
  if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
    const message = gl!.getShaderInfoLog(shader) || "Shader compilation failed";
    gl!.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}
const program = gl.createProgram()!;
gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexShader));
gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentShader));
gl.linkProgram(program);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || "Program link failed");

function hash(x: number, z: number): number {
  const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}
function noise(x: number, z: number): number {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
  const a = hash(ix, iz), b = hash(ix + 1, iz), c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return (a + (b-a)*sx) * (1-sz) + (c + (d-c)*sx) * sz;
}
function heightAt(x: number, z: number): number {
  const hills = noise(x * .035, z * .035) * 8 + noise(x * .09, z * .09) * 2.5;
  const ridge = Math.max(0, noise(x * .012 + 40, z * .012) + .18);
  const mountains = Math.pow(ridge, 1.8) * 31;
  const valley = Math.exp(-Math.pow((z - 5 - Math.sin(x * .025) * 10) / 13, 2)) * 7;
  return Math.max(-1.5, hills + mountains - valley);
}

const SIZE = 180, SEGMENTS = 120;
const positions: number[] = [], normals: number[] = [], indices: number[] = [];
for (let z = 0; z <= SEGMENTS; z++) {
  for (let x = 0; x <= SEGMENTS; x++) {
    const wx = (x / SEGMENTS - .5) * SIZE;
    const wz = (z / SEGMENTS - .5) * SIZE;
    const y = heightAt(wx, wz);
    positions.push(wx, y, wz);
    const e = .5;
    const dx = heightAt(wx + e, wz) - heightAt(wx - e, wz);
    const dz = heightAt(wx, wz + e) - heightAt(wx, wz - e);
    const len = Math.hypot(dx, 2 * e, dz);
    normals.push(-dx / len, 2 * e / len, -dz / len);
  }
}
for (let z = 0; z < SEGMENTS; z++) for (let x = 0; x < SEGMENTS; x++) {
  const a = z * (SEGMENTS + 1) + x, b = a + SEGMENTS + 1;
  indices.push(a, b, a + 1, b, b + 1, a + 1);
}


function makeRibbon(points: Vec3[], halfWidth: number, lift: number): { positions: number[]; normals: number[]; indices: number[] } {
  const ribbonPositions: number[] = [], ribbonNormals: number[] = [], ribbonIndices: number[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i], before = points[Math.max(0, i - 1)], after = points[Math.min(points.length - 1, i + 1)];
    const tx = after[0] - before[0], tz = after[2] - before[2];
    const length = Math.hypot(tx, tz) || 1;
    const px = -tz / length, pz = tx / length;
    for (const side of [-1, 1]) {
      const x = p[0] + px * halfWidth * side, z = p[2] + pz * halfWidth * side;
      ribbonPositions.push(x, heightAt(x, z) + lift, z);
      ribbonNormals.push(0, 1, 0);
    }
    if (i < points.length - 1) {
      const a = i * 2, b = a + 2;
      ribbonIndices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return { positions: ribbonPositions, normals: ribbonNormals, indices: ribbonIndices };
}
function makePath(kind: "road" | "river"): Vec3[] {
  const path: Vec3[] = [];
  for (let i = 0; i <= 180; i++) {
    const x = -84 + i * (168 / 180);
    const mainBend = Math.sin(x * (kind === "road" ? .035 : .025)) * (kind === "road" ? 15 : 8);
    const switchbacks = kind === "road" ? Math.sin(x * .105) * 3.2 + Math.sin(x * .19) * 1.1 : Math.sin(x * .045) * 2;
    const crossingRamp = kind === "road" ? Math.max(0, Math.min(1, (x + 5) / 10)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, (x + 5) / 10))) * 8 : 0;
    const z = 5 + mainBend + switchbacks + (kind === "river" ? 8 : crossingRamp);
    path.push([x, heightAt(x, z), z]);
  }
  return path;
}
function createMesh(data: { positions: number[]; normals: number[]; indices: number[] }): { vao: WebGLVertexArrayObject; count: number } {
  const meshVao = gl!.createVertexArray()!;
  gl!.bindVertexArray(meshVao);
  const addAttribute = (name: string, values: number[]) => {
    const buffer = gl!.createBuffer()!;
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(values), gl!.STATIC_DRAW);
    const location = gl!.getAttribLocation(program, name);
    gl!.enableVertexAttribArray(location);
    gl!.vertexAttribPointer(location, 3, gl!.FLOAT, false, 0, 0);
  };
  addAttribute("aPosition", data.positions);
  addAttribute("aNormal", data.normals);
  const buffer = gl!.createBuffer()!;
  gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER, buffer);
  gl!.bufferData(gl!.ELEMENT_ARRAY_BUFFER, new Uint32Array(data.indices), gl!.STATIC_DRAW);
  return { vao: meshVao, count: data.indices.length };
}

function addEllipsoid(mesh: MeshData, center: Vec3, radii: Vec3, segments = 10, rings = 7): void {
  for (let r = 0; r < rings; r++) {
    const p0 = -Math.PI / 2 + Math.PI * r / rings;
    const p1 = -Math.PI / 2 + Math.PI * (r + 1) / rings;
    for (let i = 0; i < segments; i++) {
      const a0 = i / segments * Math.PI * 2, a1 = (i + 1) / segments * Math.PI * 2;
      const point = (p: number, a: number): Vec3 => [
        center[0] + Math.cos(p) * Math.cos(a) * radii[0],
        center[1] + Math.sin(p) * radii[1],
        center[2] + Math.cos(p) * Math.sin(a) * radii[2]
      ];
      addTreeTriangle(mesh, point(p0,a0), point(p1,a0), point(p1,a1));
      addTreeTriangle(mesh, point(p0,a0), point(p1,a1), point(p0,a1));
    }
  }
}
// Smooth indexed ellipsoids for the dragon. Analytic normals remove the
// hard triangular facets that made its skin look like molded plastic bricks.
function addSmoothDragonEllipsoid(mesh: MeshData, center: Vec3, radii: Vec3, segments = 28, rings = 18): void {
  const base = mesh.positions.length / 3;
  for (let r = 0; r <= rings; r++) {
    const phi = -Math.PI / 2 + Math.PI * r / rings;
    const cp = Math.cos(phi), sp = Math.sin(phi);
    for (let i = 0; i <= segments; i++) {
      const theta = i / segments * Math.PI * 2;
      const ct = Math.cos(theta), st = Math.sin(theta);
      const nx = cp * ct, ny = sp, nz = cp * st;
      mesh.positions.push(center[0] + nx * radii[0], center[1] + ny * radii[1], center[2] + nz * radii[2]);
      const normalLength = Math.hypot(nx / radii[0], ny / radii[1], nz / radii[2]) || 1;
      mesh.normals.push(nx / radii[0] / normalLength, ny / radii[1] / normalLength, nz / radii[2] / normalLength);
    }
  }
  for (let r = 0; r < rings; r++) for (let i = 0; i < segments; i++) {
    const a = base + r * (segments + 1) + i, b = a + segments + 1;
    mesh.indices.push(a, b, a + 1, a + 1, b, b + 1);
  }
}
function addDragonSpike(mesh: MeshData, base: Vec3, tip: Vec3, radius: number): void {
  const sides = 5;
  for (let i=0;i<sides;i++) {
    const a=i/sides*Math.PI*2, b=(i+1)/sides*Math.PI*2;
    const p1: Vec3=[base[0]+Math.cos(a)*radius,base[1],base[2]+Math.sin(a)*radius];
    const p2: Vec3=[base[0]+Math.cos(b)*radius,base[1],base[2]+Math.sin(b)*radius];
    addTreeTriangle(mesh,p1,p2,tip);
  }
}
// A continuous sculpted body surface: one connected loft from muzzle through
// skull, neck, chest, abdomen and tapering tail (not stacked primitive blobs).
function buildDragonBodyLoft(): MeshData {
  type Section = [number, number, number, number]; // z, radiusX, radiusY, centerY
  const sections: Section[] = [
    [-2.78,.035,.045,.14],[-2.68,.22,.15,.15],[-2.48,.39,.27,.17],
    [-2.20,.48,.36,.20],[-1.98,.43,.34,.22],[-1.72,.32,.31,.20],
    [-1.48,.34,.37,.16],[-1.18,.43,.48,.10],[-.82,.57,.59,.03],
    [-.42,.72,.69,0],[0,.78,.70,-.02],[.42,.65,.57,-.02],
    [.82,.48,.43,0],[1.20,.34,.32,.02],[1.62,.26,.25,.04],
    [2.02,.21,.20,.06],[2.42,.15,.15,.08],[2.82,.095,.10,.10],
    [3.18,.045,.055,.12],[3.42,.008,.012,.12]
  ];
  const mesh=emptyMesh(), segments=36, steps=sections.length*3;
  const sample=(t:number,k:number):number=>{
    const x=Math.max(0,Math.min(sections.length-1,t));
    const i=Math.floor(x), f=x-i;
    const p0=sections[Math.max(0,i-1)][k],p1=sections[i][k];
    const p2=sections[Math.min(sections.length-1,i+1)][k],p3=sections[Math.min(sections.length-1,i+2)][k];
    return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f);
  };
  for(let j=0;j<=steps;j++){
    const t=(sections.length-1)*j/steps;
    const z=sample(t,0),rx=Math.max(.006,sample(t,1)),ry=Math.max(.008,sample(t,2)),cy=sample(t,3);
    const before=Math.max(0,t-.015),after=Math.min(sections.length-1,t+.015);
    const dz=Math.max(.001,sample(after,0)-sample(before,0));
    const drx=(sample(after,1)-sample(before,1))/dz;
    const dry=(sample(after,2)-sample(before,2))/dz;
    const dcy=(sample(after,3)-sample(before,3))/dz;
    for(let i=0;i<=segments;i++){
      const a=i/segments*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);
      mesh.positions.push(rx*c,cy+ry*sn,z);
      // Cross-section tangent crossed with longitudinal tangent gives smooth outward normals.
      let nx=ry*c,ny=-ry*dry*sn-rx*dcy*c,nz=-ry*drx*sn;
      const len=Math.hypot(nx,ny,nz)||1;
      mesh.normals.push(nx/len,ny/len,nz/len);
    }
  }
  const stride=segments+1;
  for(let j=0;j<steps;j++)for(let i=0;i<segments;i++){
    const a=j*stride+i,b=a+stride;
    mesh.indices.push(a,a+1,b,a+1,b+1,b);
  }
  return mesh;
}

// Subdivided, gently cambered wing membrane with continuous vertex normals.
function addWingFinger(mesh:MeshData,points:Vec3[],radius:number):void{
  const sides=8,base=mesh.positions.length/3;
  for(let j=0;j<points.length;j++){
    const p=points[j],prev=points[Math.max(0,j-1)],next=points[Math.min(points.length-1,j+1)];
    let tx=next[0]-prev[0],ty=next[1]-prev[1],tz=next[2]-prev[2],tl=Math.hypot(tx,ty,tz)||1;
    tx/=tl;ty/=tl;tz/=tl;
    let ax=-tz,az=tx,al=Math.hypot(ax,az)||1;ax/=al;az/=al;
    const bx=ty*az,by=tz*ax-tx*az,bz=-ty*ax;
    const taper=radius*(1-.72*j/(points.length-1));
    for(let k=0;k<=sides;k++){const a=k/sides*Math.PI*2,c=Math.cos(a),sn=Math.sin(a),nx=ax*c+bx*sn,ny=by*sn,nz=az*c+bz*sn;mesh.positions.push(p[0]+nx*taper,p[1]+ny*taper,p[2]+nz*taper);mesh.normals.push(nx,ny,nz);}
  }
  for(let j=0;j<points.length-1;j++)for(let k=0;k<sides;k++){const a=base+j*(sides+1)+k,b=a+sides+1;mesh.indices.push(a,b,a+1,a+1,b,b+1);}
}
function addDragonWingSurface(mesh: MeshData, side: number): void {
  const rows=36,cols=18,base=mesh.positions.length/3;
  const root:Vec3=[side*.50,.28,-.08],tip:Vec3=[side*3.88,1.38,.04];
  const inner:Vec3=[side*.78,-.20,.34],outer:Vec3=[side*3.48,-.76,.56];
  const point=(u:number,v:number):Vec3=>{
    const lx=root[0]+(tip[0]-root[0])*u,ly=root[1]+(tip[1]-root[1])*u,lz=root[2]+(tip[2]-root[2])*u;
    const scallop=Math.pow(Math.max(0,Math.sin(u*Math.PI*5)),1.7)*.16;
    const tx=inner[0]+(outer[0]-inner[0])*u,ty=inner[1]+(outer[1]-inner[1])*u-scallop,tz=inner[2]+(outer[2]-inner[2])*u;
    const chord=Math.pow(Math.sin(Math.PI*u),.34);
    return [lx+(tx-lx)*v,ly+(ty-ly)*v+Math.sin(Math.PI*v)*chord*.18,lz+(tz-lz)*v+Math.sin(Math.PI*v)*chord*.26+Math.sin(Math.PI*u)*.12];
  };
  for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
    const u=r/rows,v=c/cols,p=point(u,v),pu=point(Math.min(1,u+.002),v),pv=point(u,Math.min(1,v+.002));
    const ax=pu[0]-p[0],ay=pu[1]-p[1],az=pu[2]-p[2],bx=pv[0]-p[0],by=pv[1]-p[1],bz=pv[2]-p[2];
    let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
    if(side<0){nx=-nx;ny=-ny;nz=-nz;}
    const len=Math.hypot(nx,ny,nz)||1;
    mesh.positions.push(...p);mesh.normals.push(nx/len,ny/len,nz/len);
  }
  const stride=cols+1;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const a=base+r*stride+c,b=a+stride;
    if(side>0)mesh.indices.push(a,b,a+1,a+1,b,b+1);
    else mesh.indices.push(a,a+1,b,a+1,b+1,b);
  }
}

function buildDragon(): { body: MeshData; wings: MeshData; wingRibs: MeshData; horns: MeshData; details: MeshData; eyes: MeshData } {
  const body=emptyMesh(), wings=emptyMesh(), wingRibs=emptyMesh(), horns=emptyMesh(), details=emptyMesh(), eyes=emptyMesh();

  // One continuous, smooth sculpted silhouette from nose to tail.
  const bodyLoft=buildDragonBodyLoft();
  body.positions.push(...bodyLoft.positions);
  body.normals.push(...bodyLoft.normals);
  body.indices.push(...bodyLoft.indices);

  // Jaw ridge, cheek plates, brows, nostrils and expressive amber eyes.
  for (const side of [-1,1]) {
    addSmoothDragonEllipsoid(details,[side*.37,.13,-2.08],[.19,.22,.30],10,7);
    addSmoothDragonEllipsoid(details,[side*.37,.48,-2.19],[.23,.105,.16],10,6);
    addSmoothDragonEllipsoid(eyes,[side*.405,.38,-2.31],[.105,.115,.085],12,8);
    addSmoothDragonEllipsoid(details,[side*.405,.38,-2.385],[.043,.052,.035],8,6);
    addSmoothDragonEllipsoid(details,[side*.22,.22,-2.64],[.055,.04,.045],8,5);
    // Two swept-back crown horns.
    addDragonSpike(horns,[side*.30,.61,-2.05],[side*.57,1.12,-2.48],.16);
    addDragonSpike(horns,[side*.43,.52,-1.88],[side*.70,.82,-2.20],.105);
  }

  // Four articulated-looking limbs with broad paws and hooked claws.
  for (const side of [-1,1]) for (const z of [-.92,.78]) {
    addSmoothDragonEllipsoid(body,[side*.60,-.48,z],[.28,.43,.32],11,7);
    addSmoothDragonEllipsoid(body,[side*.66,-.82,z-.10],[.25,.22,.34],10,7);
    addSmoothDragonEllipsoid(details,[side*.66,-.94,z-.20],[.22,.105,.29],9,6);
    for(let claw=0;claw<3;claw++){
      const spread=(claw-1)*.13;
      addDragonSpike(horns,[side*.66+spread,-.98,z-.38],[side*.66+spread,-1.00,z-.59],.055);
    }
  }

  // Long segmented tail with a forked, leaf-shaped terminal fin.
  addSmoothDragonEllipsoid(body,[0,-.02,1.36],[.34,.31,.72],12,8);
  addSmoothDragonEllipsoid(body,[0,.02,2.02],[.23,.22,.65],11,7);
  addSmoothDragonEllipsoid(body,[0,.08,2.62],[.13,.14,.55],10,6);
  addDragonSpike(body,[0,.08,2.92],[0,.10,3.62],.13);
  addTreeTriangle(details,[0,.08,2.85],[.46,.13,3.45],[0,.10,3.70]);
  addTreeTriangle(details,[0,.08,2.85],[-.46,.13,3.45],[0,.10,3.70]);

  // A row of swept dorsal spines gives the back and tail a readable silhouette.
  for(let i=0;i<11;i++){
    const z=-1.05+i*.37;
    const h=.34+(i<4?.08:0);
    addDragonSpike(horns,[0,.52,z],[0,.52+h,z+.16],.105-i*.004);
  }

  // Broad bat wings: continuous fan membranes with visible finger supports.
  for (const side of [-1,1]) {
    // Wings are built in a broad X/Y plane so the membrane is visible from
    // the rear follow camera instead of collapsing into a thin edge-on strip.
    const root:Vec3=[side*.50,.28,-.08];
    const shoulder:Vec3=[side*1.28,.58,-.14];
    const wrist:Vec3=[side*2.55,.92,-.18];
    const tip:Vec3=[side*3.72,1.42,.04];
    const outer:Vec3=[side*3.35,-.62,.42];
    const rear:Vec3=[side*1.78,-.48,.56];
    const inner:Vec3=[side*.76,-.14,.30];
    // Curved fan panels form a broad leathery surface with a scalloped trailing edge.
    const midA:Vec3=[side*1.92,.62,-.13], midB:Vec3=[side*3.08,.88,.02];
    const midC:Vec3=[side*3.55,.22,.30], midD:Vec3=[side*2.48,-.42,.48];
    addDragonWingSurface(wings,side);
    // Reuse the wrist anchor declared above for the wing finger joints.
    const ends:Vec3[]=[[side*2.48,.94,-.04],[side*3.12,1.20,0],[side*3.88,1.38,.04],[side*3.72,.18,.34],[side*3.48,-.76,.56]];
    for(let f=0;f<ends.length;f++){const end=ends[f],mid:Vec3=[side*(2.05+f*.25),.40+(end[1]-.40)*.58,end[2]*.48];addWingFinger(wingRibs,[root,wrist,mid,end],.075-f*.006);}
    addWingFinger(wingRibs,[root,[side*.94,.24,.08],[side*1.25,-.05,.22],inner],.065);
  }
  return {body,wings,wingRibs,horns,details,eyes};
}
const dragonData=buildDragon();
const dragonBodyMesh=createMesh(dragonData.body);
const dragonWingMesh=createMesh(dragonData.wings);
const dragonWingRibMesh=createMesh(dragonData.wingRibs);
const dragonHornMesh=createMesh(dragonData.horns);
const dragonDetailMesh=createMesh(dragonData.details);
const dragonEyeMesh=createMesh(dragonData.eyes);

const vao = gl.createVertexArray()!;
gl.bindVertexArray(vao);
function attribute(name: string, data: number[], size: number): void {
  const buffer = gl!.createBuffer()!;
  gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
  gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(data), gl!.STATIC_DRAW);
  const location = gl!.getAttribLocation(program, name);
  gl!.enableVertexAttribArray(location);
  gl!.vertexAttribPointer(location, size, gl!.FLOAT, false, 0, 0);
}
attribute("aPosition", positions, 3);
attribute("aNormal", normals, 3);
const indexBuffer = gl.createBuffer()!;
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);

const roadMesh = createMesh(makeRibbon(makePath("road"), 1.65, .22));
const riverMesh = createMesh(makeRibbon(makePath("river"), 2.4, .12));

// Find a real local terrain drop beside the river and place a compact cascade there.
function findWaterfallSite(): { x: number; z: number; top: number; bottom: number } {
  let best = { x: -28, z: 8, top: 8, bottom: 2 };
  let bestDrop = 0;
  for (let x = -72; x <= 72; x += 3) {
    const riverZ = 5 + Math.sin(x * .025) * 8 + Math.sin(x * .045) * 2 + 8;
    for (let offset = -15; offset <= 15; offset += 3) {
      const upperZ = riverZ + offset - 5;
      const lowerZ = riverZ + offset + 2;
      const top = heightAt(x, upperZ), bottom = heightAt(x, lowerZ);
      const drop = top - bottom;
      if (drop > bestDrop && drop > 2.8 && Math.abs(offset) < 13) {
        bestDrop = drop;
        best = { x, z: (upperZ + lowerZ) * .5, top, bottom };
      }
    }
  }
  return best;
}
function buildWaterfall(): { water: MeshData; foam: MeshData; site: { x: number; z: number; top: number; bottom: number } } {
  const water = emptyMesh(), foam = emptyMesh();
  const site = findWaterfallSite();
  const half = 1.35;
  const topY = site.top + .18, bottomY = site.bottom + .28;
  const leftTop: Vec3 = [site.x-half, topY, site.z-1.2];
  const rightTop: Vec3 = [site.x+half, topY, site.z-1.2];
  const leftBottom: Vec3 = [site.x-half, bottomY, site.z+1.2];
  const rightBottom: Vec3 = [site.x+half, bottomY, site.z+1.2];
  addTreeTriangle(water,leftTop,leftBottom,rightTop);
  addTreeTriangle(water,rightTop,leftBottom,rightBottom);
  // Pale broken-water apron at the foot of the cascade.
  const foamY = site.bottom + .34;
  const a: Vec3 = [site.x-2.1,foamY,site.z+1.0];
  const b: Vec3 = [site.x+2.1,foamY,site.z+1.0];
  const c: Vec3 = [site.x+2.1,foamY,site.z+3.0];
  const d: Vec3 = [site.x-2.1,foamY,site.z+3.0];
  addTreeTriangle(foam,a,c,b);
  addTreeTriangle(foam,a,d,c);
  return { water, foam, site };
}


// Build a lightweight low-poly Himalayan pine forest on suitable slopes.
// Trees are generated once on the CPU and rendered as two batched meshes.
type MeshData = { positions: number[]; normals: number[]; indices: number[] };
function emptyMesh(): MeshData { return { positions: [], normals: [], indices: [] }; }
function addTreeTriangle(mesh: MeshData, a: Vec3, b: Vec3, c: Vec3): void {
  const ab: Vec3 = [b[0]-a[0], b[1]-a[1], b[2]-a[2]];
  const ac: Vec3 = [c[0]-a[0], c[1]-a[1], c[2]-a[2]];
  let nx = ab[1]*ac[2]-ab[2]*ac[1];
  let ny = ab[2]*ac[0]-ab[0]*ac[2];
  let nz = ab[0]*ac[1]-ab[1]*ac[0];
  const length = Math.hypot(nx, ny, nz) || 1;
  nx /= length; ny /= length; nz /= length;
  const base = mesh.positions.length / 3;
  for (const p of [a, b, c]) {
    mesh.positions.push(...p);
    mesh.normals.push(nx, ny, nz);
  }
  mesh.indices.push(base, base + 1, base + 2);
}
function addPineLayer(mesh: MeshData, x: number, y: number, z: number, radius: number, height: number, sides: number): void {
  const tip: Vec3 = [x, y + height, z];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2, b = ((i + 1) / sides) * Math.PI * 2;
    const p1: Vec3 = [x + Math.cos(a) * radius, y, z + Math.sin(a) * radius];
    const p2: Vec3 = [x + Math.cos(b) * radius, y, z + Math.sin(b) * radius];
    addTreeTriangle(mesh, p1, p2, tip);
  }
}
function addTrunk(mesh: MeshData, x: number, y: number, z: number, radius: number, height: number): void {
  const sides = 5;
  for (let i = 0; i < sides; i++) {
    const a = i / sides * Math.PI * 2, b = (i + 1) / sides * Math.PI * 2;
    const p1: Vec3 = [x + Math.cos(a) * radius, y, z + Math.sin(a) * radius];
    const p2: Vec3 = [x + Math.cos(b) * radius, y, z + Math.sin(b) * radius];
    const p3: Vec3 = [p2[0], y + height, p2[2]], p4: Vec3 = [p1[0], y + height, p1[2]];
    addTreeTriangle(mesh, p1, p2, p3);
    addTreeTriangle(mesh, p1, p3, p4);
  }
}
function buildForest(): { trunks: MeshData; crowns: MeshData; count: number } {
  const trunks = emptyMesh(), crowns = emptyMesh();
  let count = 0;
  for (let gx = -43; gx <= 43; gx++) for (let gz = -43; gz <= 43; gz++) {
    const seed = hash(gx * 13.7, gz * 9.3);
    if (seed < -.22) continue;
    const x = gx * 2.05 + hash(gx + 91, gz - 17) * .9;
    const z = gz * 2.05 + hash(gx - 31, gz + 63) * .9;
    const ground = heightAt(x, z);
    if (ground < -0.5 || ground > 25) continue;
    const slopeX = heightAt(x + 1, z) - heightAt(x - 1, z);
    const slopeZ = heightAt(x, z + 1) - heightAt(x, z - 1);
    if (Math.hypot(slopeX, slopeZ) > 2.3) continue;
    const roadZ = 5 + Math.sin(x * .035) * 15 + Math.sin(x * .105) * 3.2 + Math.sin(x * .19) * 1.1;
    const riverZ = 5 + Math.sin(x * .025) * 8 + Math.sin(x * .045) * 2 + 8;
    if (Math.abs(z - roadZ) < 4.8 || Math.abs(z - riverZ) < 5.2) continue;
    // Keep settlement footprints clear for houses, farms and footpaths.
    const villageCenters: [number, number][] = [[-60,-48],[-38,43],[20,-55],[58,48],[68,-28],[-68,24]];
    if (villageCenters.some(([vx,vz]) => Math.hypot(x-vx,z-vz) < 12)) continue;
    // Leave irregular clearings so the forest feels natural rather than a grid.
    const clearing = noise(x * .075 + 70, z * .075 - 40);
    if (clearing < -.48) continue;
    const scale = .78 + (seed + 1) * .28;
    const trunkHeight = 1.5 * scale, crownHeight = (4.4 + (seed + 1) * 1.4) * scale;
    addTrunk(trunks, x, ground, z, .16 * scale, trunkHeight);
    addPineLayer(crowns, x, ground + trunkHeight * .55, z, .95 * scale, crownHeight * .58, 5);
    addPineLayer(crowns, x, ground + trunkHeight * .55 + crownHeight * .27, z, .72 * scale, crownHeight * .55, 5);
    addPineLayer(crowns, x, ground + trunkHeight * .55 + crownHeight * .52, z, .48 * scale, crownHeight * .48, 5);
    count++;
  }
  return { trunks, crowns, count };
}
const forestData = buildForest();
const trunkMesh = createMesh(forestData.trunks);
const canopyMesh = createMesh(forestData.crowns);

// Scatter angular rock outcrops and boulders across exposed mountain slopes.
function addBoulder(mesh: MeshData, x: number, y: number, z: number, size: number, seed: number): void {
  const points: Vec3[] = [
    [x, y + size * (1.05 + seed * .12), z],
    [x + size, y + size * .38, z],
    [x, y + size * .48, z + size * .82],
    [x - size * .92, y + size * .34, z],
    [x, y + size * .42, z - size * .88],
    [x, y - .08, z]
  ];
  const faces = [[0,1,2],[0,2,3],[0,3,4],[0,4,1],[5,2,1],[5,3,2],[5,4,3],[5,1,4]];
  for (const [a,b,c] of faces) addTreeTriangle(mesh, points[a], points[b], points[c]);
}
function buildRockField(): MeshData {
  const rocks = emptyMesh();
  const centers: [number, number][] = [[-60,-48],[-38,43],[20,-55],[58,48],[68,-28],[-68,24]];
  for (let gx = -17; gx <= 17; gx++) for (let gz = -17; gz <= 17; gz++) {
    const seed = hash(gx * 5.7 + 23, gz * 8.1 - 11);
    if (seed < .18) continue;
    const x = gx * 5.05 + hash(gx + 71, gz - 9) * 1.8;
    const z = gz * 5.05 + hash(gx - 19, gz + 37) * 1.8;
    const y = heightAt(x,z);
    if (y < 5 || y > 34) continue;
    const slope = Math.hypot(heightAt(x+1,z)-heightAt(x-1,z), heightAt(x,z+1)-heightAt(x,z-1));
    if (slope < .55 || slope > 3.8) continue;
    const roadZ = 5 + Math.sin(x * .035) * 15 + Math.sin(x * .105) * 3.2 + Math.sin(x * .19) * 1.1;
    const riverZ = 5 + Math.sin(x * .025) * 8 + Math.sin(x * .045) * 2 + 8;
    if (Math.abs(z-roadZ) < 4.5 || Math.abs(z-riverZ) < 5) continue;
    if (centers.some(([vx,vz]) => Math.hypot(x-vx,z-vz) < 14)) continue;
    const size = .55 + Math.abs(seed) * 1.15;
    addBoulder(rocks,x,y+.08,z,size,Math.abs(seed));
  }
  return rocks;
}
const rockMesh = createMesh(buildRockField());

// Procedural village settlements: clustered stone/plaster homes, pitched roofs and terrace plots.
function rotatePoint(x: number, z: number, angle: number): [number, number] {
  return [x * Math.cos(angle) - z * Math.sin(angle), x * Math.sin(angle) + z * Math.cos(angle)];
}
function addVillageBox(mesh: MeshData, cx: number, cy: number, cz: number, width: number, height: number, depth: number, angle: number): void {
  const corners: Vec3[] = [];
  for (const y of [cy, cy + height]) for (const z of [-depth/2, depth/2]) for (const x of [-width/2, width/2]) {
    const [rx, rz] = rotatePoint(x, z, angle);
    corners.push([cx + rx, y, cz + rz]);
  }
  const faces = [[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]];
  for (const [a,b,c,d] of faces) {
    addTreeTriangle(mesh, corners[a], corners[b], corners[c]);
    addTreeTriangle(mesh, corners[a], corners[c], corners[d]);
  }
}
function buildRoadBridge(): MeshData {
  const bridge = emptyMesh();
  // A short raised deck crosses the river where the mountain road changes valley side.
  const cx = 0, cz = 13;
  const deckY = heightAt(cx, cz) + 2.1;
  addVillageBox(bridge, cx, deckY, cz, 9.5, .65, 3.4, .72);
  // Stone piers descend toward the river banks.
  for (const x of [-3.5, 3.5]) {
    const ground = heightAt(x, cz);
    addVillageBox(bridge, x, ground + .15, cz, .85, Math.max(.4, deckY - ground), .95, 0);
  }
  return bridge;
}
function addVillageRoof(mesh: MeshData, cx: number, baseY: number, cz: number, width: number, depth: number, rise: number, angle: number): void {
  const local = (x: number, y: number, z: number): Vec3 => {
    const [rx, rz] = rotatePoint(x, z, angle);
    return [cx + rx, baseY + y, cz + rz];
  };
  const leftFront = local(-width/2, 0, -depth/2), ridgeFront = local(0, rise, -depth/2);
  const rightFront = local(width/2, 0, -depth/2), leftBack = local(-width/2, 0, depth/2);
  const ridgeBack = local(0, rise, depth/2), rightBack = local(width/2, 0, depth/2);
  addTreeTriangle(mesh, leftFront, ridgeFront, ridgeBack);
  addTreeTriangle(mesh, leftFront, ridgeBack, leftBack);
  addTreeTriangle(mesh, ridgeFront, rightFront, rightBack);
  addTreeTriangle(mesh, ridgeFront, rightBack, ridgeBack);
  addTreeTriangle(mesh, leftFront, rightFront, ridgeFront);
  addTreeTriangle(mesh, leftBack, ridgeBack, rightBack);
}
function addField(mesh: MeshData, x: number, z: number, width: number, depth: number, angle: number): void {
  const points: Vec3[] = [];
  for (const [lx,lz] of [[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]]) {
    const [rx,rz] = rotatePoint(lx,lz,angle);
    points.push([x+rx,heightAt(x+rx,z+rz)+.16,z+rz]);
  }
  addTreeTriangle(mesh, points[0], points[1], points[2]);
  addTreeTriangle(mesh, points[0], points[2], points[3]);
}
function buildVillages(): { walls: MeshData; roofs: MeshData; fields: MeshData; houses: number; settlements: number } {
  const walls = emptyMesh(), roofs = emptyMesh(), fields = emptyMesh();
  const centers: [number, number][] = [[-60,-48],[-38,43],[20,-55],[58,48],[68,-28],[-68,24]];
  let houses = 0;
  centers.forEach(([cx,cz], villageIndex) => {
    const villageAngle = hash(villageIndex*7, 14) * .55;
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.399 + villageIndex * .7;
      const radius = i === 0 ? 0 : 4.2 + (i % 3) * 1.8;
      const x = cx + Math.cos(angle) * radius;
      const z = cz + Math.sin(angle) * radius;
      const y = heightAt(x,z);
      const sx = heightAt(x+1,z)-heightAt(x-1,z), sz = heightAt(x,z+1)-heightAt(x,z-1);
      if (Math.hypot(sx,sz) > 1.65 || y < -0.5 || y > 23) continue;
      const w = 2.5 + (i % 3) * .25, d = 2.1 + (i % 2) * .3, h = 2.0 + (i % 3) * .16;
      const rotation = villageAngle + hash(i,villageIndex) * .45;
      addVillageBox(walls,x,y+.12,z,w,h,d,rotation);
      addVillageRoof(roofs,x,y+h+.12,z,w+.35,d+.35,1.05,rotation);
      houses++;
    }
    // Small cultivated terraces around each settlement.
    for (let p = 0; p < 5; p++) {
      const a = villageAngle + p * 1.256;
      const fx = cx + Math.cos(a) * 10.5, fz = cz + Math.sin(a) * 10.5;
      if (Math.hypot(heightAt(fx+1,fz)-heightAt(fx-1,fz),heightAt(fx,fz+1)-heightAt(fx,fz-1)) < 2.0)
        addField(fields,fx,fz,5.8,3.2,villageAngle + (p%2)*.18);
    }
  });
  return { walls, roofs, fields, houses, settlements: centers.length };
}
const bridgeMesh = createMesh(buildRoadBridge());
const waterfallData = buildWaterfall();
const waterfallMesh = createMesh(waterfallData.water);
const waterfallFoamMesh = createMesh(waterfallData.foam);
const villageData = buildVillages();

// Narrow walking tracks connect the clustered homes with nearby terraces.
// These are separate from vehicle roads and follow the existing terrain.
function buildVillagePaths(): MeshData {
  const combined = emptyMesh();
  const centers: [number, number][] = [[-60,-48],[-38,43],[20,-55],[58,48],[68,-28],[-68,24]];
  centers.forEach(([cx,cz], villageIndex) => {
    for (let branch = 0; branch < 3; branch++) {
      const angle = villageIndex * .7 + branch * (Math.PI * 2 / 3);
      const points: Vec3[] = [];
      for (let step = 0; step <= 12; step++) {
        const t = step / 12;
        const distance = 1.5 + t * (9 + (branch % 2) * 2);
        const bend = Math.sin(t * Math.PI) * (branch - 1) * 1.15;
        const x = cx + Math.cos(angle) * distance - Math.sin(angle) * bend;
        const z = cz + Math.sin(angle) * distance + Math.cos(angle) * bend;
        points.push([x, heightAt(x,z), z]);
      }
      const strip = makeRibbon(points, .42, .24);
      const offset = combined.positions.length / 3;
      combined.positions.push(...strip.positions);
      combined.normals.push(...strip.normals);
      combined.indices.push(...strip.indices.map(index => index + offset));
    }
  });
  return combined;
}
const villagePathMesh = createMesh(buildVillagePaths());
const villageWallMesh = createMesh(villageData.walls);
const villageRoofMesh = createMesh(villageData.roofs);
const villageFieldMesh = createMesh(villageData.fields);
gl.enable(gl.DEPTH_TEST);
gl.enable(gl.CULL_FACE);
gl.useProgram(program);
gl.bindVertexArray(vao);

function perspective(fov: number, aspect: number, near: number, far: number): number[] {
  const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
  return [f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0];
}
function lookAt(eye: Vec3, target: Vec3): number[] {
  const norm = (v: Vec3): Vec3 => { const l = Math.hypot(...v); return [v[0]/l,v[1]/l,v[2]/l]; };
  const cross = (a: Vec3,b: Vec3): Vec3 => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub = (a: Vec3,b: Vec3): Vec3 => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const z = norm(sub(eye,target)), x = norm(cross([0,1,0],z)), y = cross(z,x);
  return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*eye[0]+x[1]*eye[1]+x[2]*eye[2]),-(y[0]*eye[0]+y[1]*eye[1]+y[2]*eye[2]),-(z[0]*eye[0]+z[1]*eye[1]+z[2]*eye[2]),1];
}
function multiply(a: number[], b: number[]): number[] {
  const out = new Array(16).fill(0);
  for(let c=0;c<4;c++) for(let r=0;r<4;r++) for(let k=0;k<4;k++) out[c*4+r] += a[k*4+r] * b[c*4+k];
  return out;
}

let camera: Vec3 = [0, 17, 62], yaw = 0, pitch = -.16;
const keys = new Set<string>();
window.addEventListener("keydown", e => {
  const key = e.key.toLowerCase();
  if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright","r","f"," "].includes(key)) e.preventDefault();
  keys.add(key);
});
window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());

// Desktop: click the game to capture the mouse; mouse movement then controls
// the shared look/flight heading. Dragging remains available without pointer lock.
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener("click", () => {
  if (window.matchMedia("(pointer: fine)").matches && document.pointerLockElement !== canvas) {
    canvas.requestPointerLock?.();
  }
});
canvas.addEventListener("pointerdown", e => {
  if (e.pointerType === "touch" || document.pointerLockElement !== canvas) {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    if (e.pointerType === "touch") canvas.setPointerCapture(e.pointerId);
  }
});
canvas.addEventListener("pointerup", () => dragging = false);
canvas.addEventListener("pointercancel", () => dragging = false);
document.addEventListener("mousemove", e => {
  if (document.pointerLockElement !== canvas && !dragging) return;
  const dx = document.pointerLockElement === canvas ? e.movementX : e.clientX - lastX;
  const dy = document.pointerLockElement === canvas ? e.movementY : e.clientY - lastY;
  yaw -= dx * .0027;
  pitch = Math.max(-.62, Math.min(.58, pitch - dy * .0023));
  lastX = e.clientX; lastY = e.clientY;
});
canvas.addEventListener("pointermove", e => {
  if (e.pointerType !== "touch" || !dragging) return;
  yaw -= (e.clientX - lastX) * .0027;
  pitch = Math.max(-.62, Math.min(.58, pitch - (e.clientY - lastY) * .0023));
  lastX = e.clientX; lastY = e.clientY;
});
document.addEventListener("pointerlockchange", () => { dragging = false; });
const touchButtons = document.querySelectorAll<HTMLButtonElement>("[data-move]");
touchButtons.forEach(button => {
  const key = button.dataset.move!;
  button.addEventListener("pointerdown", e => { e.preventDefault(); keys.add(key); button.setPointerCapture(e.pointerId); });
  const release = () => keys.delete(key);
  button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release); button.addEventListener("lostpointercapture", release);
});
const dragonButtons = document.querySelectorAll<HTMLButtonElement>("[data-dragon]");
dragonButtons.forEach(button => {
  const key = button.dataset.dragon!;
  button.addEventListener("pointerdown", e => { e.preventDefault(); keys.add(key); button.setPointerCapture(e.pointerId); });
  const release = () => keys.delete(key);
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});
// Analog left flight stick: horizontal steers, vertical pitches the dragon nose.
const stickBase = document.querySelector<HTMLElement>("#flight-stick");
const stickKnob = document.querySelector<HTMLElement>("#flight-stick-knob");
let stickPointer: number | null = null;
function updateFlightStick(e: PointerEvent): void {
  if (!stickBase || !stickKnob) return;
  const rect = stickBase.getBoundingClientRect();
  const radius = rect.width * .34;
  const dx = e.clientX - (rect.left + rect.width / 2);
  const dy = e.clientY - (rect.top + rect.height / 2);
  const length = Math.hypot(dx,dy) || 1;
  const scale = Math.min(1, radius / length);
  flightStickX = dx * scale / radius;
  flightStickY = -dy * scale / radius;
  stickKnob.style.transform = `translate(${dx*scale}px, ${dy*scale}px)`;
}
stickBase?.addEventListener("pointerdown", e => {
  e.preventDefault(); stickPointer = e.pointerId; stickBase.setPointerCapture(e.pointerId); updateFlightStick(e);
});
stickBase?.addEventListener("pointermove", e => { if (e.pointerId === stickPointer) updateFlightStick(e); });
const releaseStick = (e: PointerEvent) => {
  if (e.pointerId !== stickPointer) return;
  stickPointer = null; flightStickX = 0; flightStickY = 0;
  if (stickKnob) stickKnob.style.transform = "translate(0, 0)";
};
stickBase?.addEventListener("pointerup", releaseStick);
stickBase?.addEventListener("pointercancel", releaseStick);
stickBase?.addEventListener("lostpointercapture", releaseStick);
const vpLocation = gl.getUniformLocation(program, "uViewProjection");
const sunLocation = gl.getUniformLocation(program, "uSun");
const tintLocation = gl.getUniformLocation(program, "uTint");
const cameraLocation = gl.getUniformLocation(program, "uCameraPosition");
const flatLocation = gl.getUniformLocation(program, "uFlatColor");
const timeLocation = gl.getUniformLocation(program, "uTime");
const dragonPositionLocation = gl.getUniformLocation(program, "uDragonPosition");
const dragonYawLocation = gl.getUniformLocation(program, "uDragonYaw");
const dragonPitchLocation = gl.getUniformLocation(program, "uDragonPitch");
const dragonBankLocation = gl.getUniformLocation(program, "uDragonBank");
const dragonModeLocation = gl.getUniformLocation(program, "uDragonMode");
const dragonWingsLocation = gl.getUniformLocation(program, "uDragonWings");
const dragonSpeedLocation = gl.getUniformLocation(program, "uDragonSpeed");
let dragonPosition: Vec3 = [0, heightAt(0, 34) + 9, 34];
let dragonYaw = 0;
let dragonSpeed = 0;
let dragonVerticalSpeed = 0;
let dragonPitch = 0;
let dragonBank = 0;
let flightStickX = 0, flightStickY = 0;
let followDragon = true;
const followButton = document.querySelector<HTMLButtonElement>("#follow-toggle");
const flightReadout = document.querySelector<HTMLElement>("#flight-readout");
followButton?.addEventListener("click", () => {
  followDragon = !followDragon;
  followButton.textContent = followDragon ? "FOLLOW ON" : "FOLLOW OFF";
});
window.addEventListener("keydown", e => {
  if (e.key.toLowerCase() === "c" && !e.repeat) {
    followDragon = !followDragon;
    if (followButton) followButton.textContent = followDragon ? "FOLLOW ON" : "FOLLOW OFF";
  }
});
gl.uniform3f(sunLocation, -.45, .8, .35);
gl.uniform3f(tintLocation, 1, 1, 1);
gl.uniform1f(flatLocation, 0);
let previous = 0;
function frame(time: number): void {
  const dt = Math.min((time - previous) / 1000, .04); previous = time;
  const throttleInput = Number(keys.has("dragonAccelerate") || keys.has("w") || keys.has("arrowup")) -
    Number(keys.has("dragonBrake") || keys.has("s") || keys.has("arrowdown"));
  const steer = Math.max(-1, Math.min(1,
    flightStickX + Number(keys.has("d") || keys.has("arrowright") || keys.has("l")) -
    Number(keys.has("a") || keys.has("arrowleft") || keys.has("j"))));
  const pitchInput = Math.max(-1, Math.min(1, flightStickY));
  const altitudeInput = Number(keys.has("r") || keys.has("dragonClimb")) - Number(keys.has("f") || keys.has("dragonDescend"));
  const boosting = keys.has("dragonBoost") || keys.has(" ");
  const maxForwardSpeed = boosting ? 36 : 23;
  const targetSpeed = throttleInput > 0 ? maxForwardSpeed : throttleInput < 0 ? -12 : 0;
  const acceleration = throttleInput === 0 ? .62 : throttleInput < 0 ? 5.2 : (boosting ? 2.1 : 1.8);
  dragonSpeed += (targetSpeed - dragonSpeed) * (1 - Math.exp(-dt * acceleration));

  // WASD and mouse share one heading. A/D turns the intended heading;
  // mouse-look can aim freely, and the dragon smoothly aligns to that aim.
  const turnRate = 1.05 + Math.min(1, Math.abs(dragonSpeed) / 20) * .9;
  yaw += steer * turnRate * dt;
  if (Math.abs(pitchInput) > .04) pitch = Math.max(-.62, Math.min(.58, pitch + pitchInput * dt * 1.15));
  const headingError = Math.atan2(Math.sin(yaw - dragonYaw), Math.cos(yaw - dragonYaw));
  dragonYaw += headingError * (1 - Math.exp(-dt * 7.5));
  const desiredPitch = pitch;
  dragonPitch += (desiredPitch - dragonPitch) * (1 - Math.exp(-dt * 4.5));
  dragonBank += ((-steer * Math.min(.72, Math.abs(dragonSpeed) / 18) * .72) - dragonBank) * (1 - Math.exp(-dt * 3.2));

  // Forward and reverse both use the dragon's nose direction.
  const forwardX = Math.sin(dragonYaw) * Math.cos(dragonPitch);
  const forwardY = Math.sin(dragonPitch);
  const forwardZ = -Math.cos(dragonYaw) * Math.cos(dragonPitch);
  dragonPosition[0] += forwardX * dragonSpeed * dt;
  dragonPosition[2] += forwardZ * dragonSpeed * dt;

  // Flapping lift sustains flight at speed; R/F (or touch buttons) add direct climb/descent thrust.
  const lift = Math.max(0, Math.abs(dragonSpeed) - 3) * .16;
  const climbThrust = altitudeInput > 0 ? 11.5 : altitudeInput < 0 ? -8.5 : 0;
  dragonVerticalSpeed += (forwardY * dragonSpeed + lift + climbThrust - 3.0 - dragonVerticalSpeed * .82) * dt;
  dragonVerticalSpeed = Math.max(-13, Math.min(15, dragonVerticalSpeed));
  dragonPosition[1] += dragonVerticalSpeed * dt;
  const groundClearance = heightAt(dragonPosition[0], dragonPosition[2]) + 3.8;
  if (dragonPosition[1] < groundClearance) {
    dragonPosition[1] = groundClearance;
    dragonVerticalSpeed = Math.max(0, dragonVerticalSpeed);
  }
  if (dragonPosition[1] > 105) {
    dragonPosition[1] = 105;
    dragonVerticalSpeed = Math.min(0, dragonVerticalSpeed);
  }
  const heightAboveGround = Math.max(0, dragonPosition[1] - heightAt(dragonPosition[0], dragonPosition[2]));
  if (flightReadout) flightReadout.textContent = `SPEED ${Math.round(Math.abs(dragonSpeed) * 3.6)} · ALT ${Math.round(heightAboveGround)} m`;
  if (followDragon) {
    const speedRatio = Math.min(1, Math.abs(dragonSpeed) / 36);
    const followDistance = 7.8 + speedRatio * 2.2;
    const followHeight = 5.4 + speedRatio * 1.6;
    const desired: Vec3 = [
      dragonPosition[0] - Math.sin(dragonYaw) * followDistance,
      dragonPosition[1] + followHeight + Math.sin(dragonPitch) * 3,
      dragonPosition[2] + Math.cos(dragonYaw) * followDistance
    ];
    const blend = 1 - Math.exp(-dt * 4.2);
    camera[0] += (desired[0] - camera[0]) * blend;
    camera[1] += (desired[1] - camera[1]) * blend;
    camera[2] += (desired[2] - camera[2]) * blend;
  }
  // The camera looks along the same heading and pitch that the dragon is
  // aligning to, keeping the view, nose and travel direction synchronized.
  const lookDirection: Vec3 = [
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch)
  ];
  const target: Vec3 = followDragon
    ? [dragonPosition[0] + lookDirection[0] * 5.5, dragonPosition[1] + 1.0 + lookDirection[1] * 5.5, dragonPosition[2] + lookDirection[2] * 5.5]
    : [camera[0] + lookDirection[0], camera[1] + lookDirection[1], camera[2] + lookDirection[2]];
  const aspect = canvas.width / Math.max(1, canvas.height);
  const speedFov = Math.min(0.12, Math.min(1, Math.abs(dragonSpeed) / 36) * 0.12);
  const matrix = multiply(perspective(Math.PI / 3 + speedFov, aspect, .1, 500), lookAt(camera, target));
  gl!.uniformMatrix4fv(vpLocation, false, new Float32Array(matrix));
  gl!.uniform3f(cameraLocation, camera[0], camera[1], camera[2]);
  const sunPhase = time * 0.000025;
  gl!.uniform3f(sunLocation, -0.45 + Math.sin(sunPhase) * 0.12,
    0.78 + Math.cos(sunPhase) * 0.08, 0.35);
  gl!.uniform1f(timeLocation, time * 0.001);
  gl!.uniform3f(dragonPositionLocation, dragonPosition[0], dragonPosition[1], dragonPosition[2]);
  gl!.uniform1f(dragonYawLocation, dragonYaw);
  gl!.uniform1f(dragonPitchLocation, dragonPitch);
  gl!.uniform1f(dragonBankLocation, dragonBank);
  gl!.uniform1f(dragonSpeedLocation, dragonSpeed);
  gl!.viewport(0, 0, canvas.width, canvas.height);
  gl!.clearColor(.55, .73, .81, 1);
  gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
  gl!.drawElements(gl!.TRIANGLES, indices.length, gl!.UNSIGNED_INT, 0);
  gl!.disable(gl!.CULL_FACE);
  gl!.bindVertexArray(riverMesh.vao);
  gl!.uniform3f(tintLocation, .22, .58, .82);
  gl!.drawElements(gl!.TRIANGLES, riverMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(waterfallMesh.vao);
  gl!.uniform3f(tintLocation, .18, .55, .88);
  gl!.drawElements(gl!.TRIANGLES, waterfallMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(waterfallFoamMesh.vao);
  gl!.uniform3f(tintLocation, .72, .88, .94);
  gl!.drawElements(gl!.TRIANGLES, waterfallFoamMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(roadMesh.vao);
  gl!.uniform3f(tintLocation, .43, .39, .31);
  gl!.drawElements(gl!.TRIANGLES, roadMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.uniform1f(flatLocation, 1);
  gl!.bindVertexArray(bridgeMesh.vao);
  gl!.uniform3f(tintLocation, .48, .46, .40);
  gl!.drawElements(gl!.TRIANGLES, bridgeMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(villagePathMesh.vao);
  gl!.uniform3f(tintLocation, .48, .39, .27);
  gl!.drawElements(gl!.TRIANGLES, villagePathMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(villageFieldMesh.vao);
  gl!.uniform3f(tintLocation, .32, .39, .16);
  gl!.drawElements(gl!.TRIANGLES, villageFieldMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(villageWallMesh.vao);
  gl!.uniform3f(tintLocation, .78, .66, .48);
  gl!.drawElements(gl!.TRIANGLES, villageWallMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(villageRoofMesh.vao);
  gl!.uniform3f(tintLocation, .36, .16, .10);
  gl!.drawElements(gl!.TRIANGLES, villageRoofMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(rockMesh.vao);
  gl!.uniform3f(tintLocation, .43, .42, .39);
  gl!.drawElements(gl!.TRIANGLES, rockMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(trunkMesh.vao);
  gl!.uniform3f(tintLocation, .27, .19, .12);
  gl!.drawElements(gl!.TRIANGLES, trunkMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(canopyMesh.vao);
  gl!.uniform3f(tintLocation, .085, .25, .12);
  gl!.drawElements(gl!.TRIANGLES, canopyMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.uniform1f(flatLocation, 1);
  gl!.uniform1f(dragonModeLocation, 1);
  gl!.uniform1f(dragonWingsLocation, 0);
  gl!.bindVertexArray(dragonBodyMesh.vao);
  gl!.uniform3f(tintLocation, .075, .31, .20);
  gl!.drawElements(gl!.TRIANGLES, dragonBodyMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(dragonWingMesh.vao);
  gl!.uniform1f(dragonWingsLocation, 1);
  gl!.uniform3f(tintLocation, .29, .075, .12);
  gl!.drawElements(gl!.TRIANGLES, dragonWingMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(dragonWingRibMesh.vao);
  gl!.uniform1f(dragonWingsLocation, 1);
  gl!.uniform3f(tintLocation, .10, .035, .065);
  gl!.drawElements(gl!.TRIANGLES, dragonWingRibMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(dragonDetailMesh.vao);
  gl!.uniform1f(dragonWingsLocation, 0);
  gl!.uniform3f(tintLocation, .035, .12, .085);
  gl!.drawElements(gl!.TRIANGLES, dragonDetailMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(dragonHornMesh.vao);
  gl!.uniform1f(dragonWingsLocation, 0);
  gl!.uniform3f(tintLocation, .78, .57, .20);
  gl!.drawElements(gl!.TRIANGLES, dragonHornMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.bindVertexArray(dragonEyeMesh.vao);
  gl!.uniform3f(tintLocation, .96, .48, .08);
  gl!.drawElements(gl!.TRIANGLES, dragonEyeMesh.count, gl!.UNSIGNED_INT, 0);
  gl!.uniform1f(dragonModeLocation, 0);
  gl!.uniform1f(flatLocation, 0);
  gl!.enable(gl!.CULL_FACE);
  gl!.bindVertexArray(vao);
  gl!.uniform3f(tintLocation, 1, 1, 1);
  requestAnimationFrame(frame);
}
function resize(): void {
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
}
window.addEventListener("resize", resize);
resize();
statusEl.textContent = `Dragon flight · WASD / joystick · R/F climb · boost · 3D mountains · pine forest (${forestData.count} trees) · rocky slopes · ${villageData.settlements} villages / ${villageData.houses} houses · terrace farms · footpaths · road bridge · waterfall · river · WebGL 2`;
requestAnimationFrame(frame);
