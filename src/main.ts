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
out vec3 vNormal;
out vec3 vPosition;
void main() {
  vNormal = aNormal;
  vPosition = aPosition;
  gl_Position = uViewProjection * vec4(aPosition, 1.0);
}`;

const fragmentShader = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vPosition;
uniform vec3 uSun;
out vec4 outColor;
void main() {
  vec3 n = normalize(vNormal);
  float light = max(dot(n, normalize(uSun)), 0.0);
  float h = vPosition.y;
  vec3 grass = vec3(0.16, 0.31, 0.17);
  vec3 highGrass = vec3(0.30, 0.34, 0.23);
  vec3 rock = vec3(0.39, 0.39, 0.36);
  vec3 snow = vec3(0.82, 0.86, 0.84);
  vec3 color = mix(grass, highGrass, smoothstep(5.0, 15.0, h));
  color = mix(color, rock, smoothstep(19.0, 28.0, h));
  color = mix(color, snow, smoothstep(34.0, 42.0, h));
  color *= 0.42 + light * 0.72;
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
window.addEventListener("keydown", e => keys.add(e.key.toLowerCase()));
window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));
let dragging = false, lastX = 0, lastY = 0;
canvas.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener("pointerup", () => dragging = false);
canvas.addEventListener("pointercancel", () => dragging = false);
canvas.addEventListener("pointermove", e => {
  if (!dragging) return;
  yaw -= (e.clientX - lastX) * .004;
  pitch = Math.max(-1.15, Math.min(.35, pitch - (e.clientY - lastY) * .003));
  lastX = e.clientX; lastY = e.clientY;
});
const touchButtons = document.querySelectorAll<HTMLButtonElement>("[data-move]");
touchButtons.forEach(button => {
  const key = button.dataset.move!;
  button.addEventListener("pointerdown", e => { e.preventDefault(); keys.add(key); button.setPointerCapture(e.pointerId); });
  const release = () => keys.delete(key);
  button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release); button.addEventListener("lostpointercapture", release);
});
const vpLocation = gl.getUniformLocation(program, "uViewProjection");
const sunLocation = gl.getUniformLocation(program, "uSun");
gl.uniform3f(sunLocation, -.45, .8, .35);
let previous = 0;
function frame(time: number): void {
  const dt = Math.min((time - previous) / 1000, .04); previous = time;
  const forward = Number(keys.has("w") || keys.has("arrowup") || keys.has("forward")) - Number(keys.has("s") || keys.has("arrowdown") || keys.has("back"));
  const side = Number(keys.has("d") || keys.has("arrowright") || keys.has("right")) - Number(keys.has("a") || keys.has("arrowleft") || keys.has("left"));
  camera[0] += (Math.sin(yaw) * forward + Math.cos(yaw) * side) * dt * 18;
  camera[2] += (-Math.cos(yaw) * forward + Math.sin(yaw) * side) * dt * 18;
  camera[1] += (Number(keys.has(" ")) - Number(keys.has("shift"))) * dt * 12;
  const target: Vec3 = [camera[0] + Math.sin(yaw) * Math.cos(pitch), camera[1] + Math.sin(pitch), camera[2] - Math.cos(yaw) * Math.cos(pitch)];
  const aspect = canvas.width / Math.max(1, canvas.height);
  const matrix = multiply(perspective(Math.PI / 3, aspect, .1, 500), lookAt(camera, target));
  gl!.uniformMatrix4fv(vpLocation, false, new Float32Array(matrix));
  gl!.viewport(0, 0, canvas.width, canvas.height);
  gl!.clearColor(.55, .73, .81, 1);
  gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
  gl!.drawElements(gl!.TRIANGLES, indices.length, gl!.UNSIGNED_INT, 0);
  requestAnimationFrame(frame);
}
function resize(): void {
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
}
window.addEventListener("resize", resize);
resize();
statusEl.textContent = "3D terrain loaded · WebGL 2";
requestAnimationFrame(frame);
