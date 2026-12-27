import "@babylonjs/loaders/glTF";
import {
  ArcRotateCamera, Color3, Color4, DirectionalLight, Engine, HemisphericLight,
  MeshBuilder, PBRMaterial, Scene, ShadowGenerator, StandardMaterial, Vector3,
  SceneLoader, TransformNode, Quaternion, ActionManager, ExecuteCodeAction, PointerEventTypes
} from "@babylonjs/core";

const canvas = document.querySelector("#renderCanvas");
const status = document.querySelector("#status");
const mobile = matchMedia("(pointer: coarse), (max-width: 800px)").matches;
const engine = new Engine(canvas, !mobile, {
  preserveDrawingBuffer: false,
  stencil: true,
  antialias: !mobile,
  powerPreference: "high-performance"
}, true);
engine.setHardwareScalingLevel(mobile ? 1.25 : 1);

const scene = new Scene(engine);
scene.clearColor = new Color4(0.075, 0.13, 0.105, 1);
scene.environmentIntensity = 0.75;
scene.imageProcessingConfiguration.toneMappingEnabled = true;
scene.imageProcessingConfiguration.exposure = 1.15;
scene.imageProcessingConfiguration.contrast = 1.12;

const camera = new ArcRotateCamera("kingdom-camera", -Math.PI / 4, 1.02, 25, new Vector3(0, 0, 0), scene);
camera.lowerRadiusLimit = 14;
camera.upperRadiusLimit = 43;
camera.wheelPrecision = 45;
camera.pinchPrecision = 85;
camera.panningSensibility = 75;
camera.attachControl(canvas, true);
camera.inertia = 0.82;
camera.angularSensibilityX = 850;
camera.angularSensibilityY = 850;

const hemi = new HemisphericLight("sky-fill", new Vector3(0, 1, 0), scene);
hemi.intensity = 0.82;
hemi.groundColor = new Color3(0.23, 0.29, 0.2);
const sun = new DirectionalLight("warm-sun", new Vector3(-0.55, -1, 0.65), scene);
sun.position = new Vector3(-12, 22, -10);
sun.intensity = 2.0;
const shadows = new ShadowGenerator(mobile ? 1024 : 2048, sun);
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = mobile ? 12 : 24;
shadows.bias = 0.0005;
shadows.normalBias = 0.025;

function material(name, hex, roughness = 0.82, metallic = 0) {
  const m = new PBRMaterial(name, scene);
  m.albedoColor = Color3.FromHexString(hex);
  m.roughness = roughness;
  m.metallic = metallic;
  return m;
}
const mats = {
  earth: material("deep-earth", "#493d30"),
  rim: material("sandstone-rim", "#92784f", 0.72),
  grass: material("rich-grass", "#57934a"),
  grassLight: material("sunlit-grass", "#82b85b"),
  tile: material("ivory-path-stone", "#eee7d4", 0.65),
  stone: material("border-stone", "#77796c"),
  gold: material("royal-gold", "#e8bd64", 0.32, 0.45),
  white: material("warm-white", "#fff3d8", 0.42),
  red: material("red-kingdom", "#d94b50", 0.48, 0.08),
  green: material("green-kingdom", "#31a963", 0.48, 0.08),
  yellow: material("yellow-kingdom", "#e8bb3d", 0.48, 0.08),
  blue: material("blue-kingdom", "#4388d1", 0.48, 0.08)
};
const playerMats = [mats.red, mats.green, mats.yellow, mats.blue];
const colors = ["#d94b50", "#31a963", "#e8bb3d", "#4388d1"];

function box(name, w, h, d, x, y, z, mat, parent = scene) {
  const mesh = MeshBuilder.CreateBox(name, { width: w, height: h, depth: d }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  mesh.receiveShadows = true;
  if (parent !== scene) mesh.parent = parent;
  return mesh;
}
function sphere(name, diameter, x, y, z, mat, parent = scene) {
  const mesh = MeshBuilder.CreateSphere(name, { diameter, segments: mobile ? 12 : 20 }, scene);
  mesh.position.set(x, y, z);
  mesh.material = mat;
  if (parent !== scene) mesh.parent = parent;
  return mesh;
}
function cell(x, z) { return new Vector3(x - 7, 0, z - 7); }

// Floating island: stacked earth, sandstone and grass layers.
const earth = box("island-earth", 18.2, 0.9, 18.2, 0, -0.58, 0, mats.earth);
const rim = box("island-sandstone", 18.05, 0.22, 18.05, 0, -0.08, 0, mats.rim);
const lawn = box("island-grass", 17.9, 0.16, 17.9, 0, 0.08, 0, mats.grass);
[earth, rim, lawn].forEach(m => shadows.addShadowCaster(m));
for (let i = -8; i <= 8; i++) {
  box("outer-stone-n", 0.94, 0.24, 0.35, i, 0.18, -8.45, mats.stone);
  box("outer-stone-s", 0.94, 0.24, 0.35, i, 0.18, 8.45, mats.stone);
  box("outer-stone-w", 0.35, 0.24, 0.94, -8.45, 0.18, i, mats.stone);
  box("outer-stone-e", 0.35, 0.24, 0.94, 8.45, 0.18, i, mats.stone);
}

// Ludo's 52-square outer route, aligned to the four home lanes.
const TRACK = [[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const starts = [9, 48, 35, 22];
const safe = new Set([1,9,14,22,27,35,40,48]);
TRACK.forEach(([gx, gz], i) => {
  const p = cell(gx, gz);
  box("track-shadow", 0.99, 0.16, 0.99, p.x, 0.28, p.z, mats.stone);
  box("track-tile", 0.88, 0.16, 0.88, p.x, 0.39, p.z, mats.tile);
  if (starts.includes(i)) {
    const startMat = playerMats[starts.indexOf(i)];
    box("colored-start", 0.68, 0.045, 0.68, p.x, 0.49, p.z, startMat);
  } else if (safe.has(i)) {
    const marker = sphere("safe-marker", 0.19, p.x, 0.5, p.z, mats.gold);
    marker.scaling.y = 0.18;
  }
});

// Four home compounds, pads, and colored finishing lanes.
const bases = [
  { cx: -4.5, cz: -4.5, color: 0 },
  { cx: 4.5, cz: -4.5, color: 1 },
  { cx: 4.5, cz: 4.5, color: 2 },
  { cx: -4.5, cz: 4.5, color: 3 }
];
const pads = [[-1,-1],[1,-1],[-1,1],[1,1]];
bases.forEach(({ cx, cz, color }) => {
  box("home-platform", 5.6, 0.28, 5.6, cx, 0.22, cz, playerMats[color]);
  box("home-floor", 4.9, 0.12, 4.9, cx, 0.42, cz, mats.white);
  pads.forEach(([dx, dz]) => {
    const pad = MeshBuilder.CreateCylinder("token-pad", { diameter: 0.95, height: 0.1, tessellation: 32 }, scene);
    pad.position.set(cx + dx * 1.05, 0.55, cz + dz * 1.05);
    pad.material = playerMats[color];
    shadows.addShadowCaster(pad);
  });
});
const lanes = [
  [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
  [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
  [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],
  [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]]
];
lanes.forEach((lane, p) => lane.forEach(([x, z], i) => {
  const at = cell(x, z);
  box("home-lane-base", 0.98, 0.15, 0.98, at.x, 0.3, at.z, mats.stone);
  box("home-lane-color", 0.86, 0.19, 0.86, at.x, 0.43, at.z, playerMats[p]);
  if (i === 5) box("finish-glow", 0.58, 0.035, 0.58, at.x, 0.55, at.z, mats.gold);
}));

// Center finish platform with four colored quarters.
box("finish-foundation", 2.9, 0.3, 2.9, 0, 0.28, 0, mats.stone);
box("finish-gold-ring", 2.65, 0.1, 2.65, 0, 0.48, 0, mats.gold);
const centerOffsets = [[-0.65,-0.65],[0.65,-0.65],[0.65,0.65],[-0.65,0.65]];
centerOffsets.forEach(([x,z], i) => box("finish-quadrant", 1.25, 0.1, 1.25, x, 0.58, z, playerMats[i]));

// Create simple lightweight token groups using mesh parenting.
const tokenRoots = [];
function createTokenGroup(player, index, x, z) {
  const root = new TransformNode("warrior-root-" + player + "-" + index, scene);
  root.position.set(x, 0.62, z);
  const body = MeshBuilder.CreateCapsule("warrior-body", { height: 1.05, radius: 0.29, tessellation: 16 }, scene);
  body.position.y = 0.68;
  body.material = material("warrior-skin-" + player, ["#d49a6b","#bd895e","#d8a06c","#c68c60"][player], 0.86);
  body.parent = root;
  const head = sphere("warrior-head", 0.48, 0, 1.42, 0, body.material, root);
  const hairMat = material("warrior-hair-" + player, "#513323", 0.94);
  const hair = sphere("warrior-hair", 0.5, 0, 1.57, -0.035, hairMat, root);
  hair.scaling.y = 0.52;
  const belt = MeshBuilder.CreateTorus("warrior-belt", { diameter: 0.53, thickness: 0.065, tessellation: 16 }, scene);
  belt.position.y = 0.43;
  belt.material = mats.gold;
  belt.parent = root;
  const sword = MeshBuilder.CreateBox("warrior-sword", { width: 0.09, height: 0.82, depth: 0.045 }, scene);
  sword.position.set(0.43, 0.78, 0.05);
  sword.rotation.z = -0.22;
  sword.material = mats.white;
  sword.parent = root;
  const guard = MeshBuilder.CreateBox("sword-guard", { width: 0.34, height: 0.08, depth: 0.1 }, scene);
  guard.position.set(0.43, 0.44, 0.05);
  guard.material = mats.gold;
  guard.parent = root;
  root.metadata = { player, index, body, sword, placeholder: true };
  [body, head, hair, belt, sword, guard].forEach(mesh => shadows.addShadowCaster(mesh));
  tokenRoots.push(root);
  return root;
}
bases.forEach(({cx,cz,color}) => pads.forEach(([dx,dz], i) => {
  createTokenGroup(color, i, cx + dx * 1.05, cz + dz * 1.05);
}));

// Import one licensed, rigged GLB and instantiate it for every token.
async function loadWarriorAsset() {
  try {
    const container = await SceneLoader.LoadAssetContainerAsync("/assets/", "warrior.glb", scene);
    tokenRoots.forEach((placeholder, i) => {
      const instance = container.instantiateModelsToScene(name => name + "-token-" + i, true);
      const player = Math.floor(i / 4);
      const padIndex = i % 4;
      const base = bases[player];
      const [dx, dz] = pads[padIndex];
      const root = instance.rootNodes[0];
      tokenRoots[i] = root;
      root.position = new Vector3(base.cx + dx * 1.05, 0.62, base.cz + dz * 1.05);
      root.scaling = new Vector3(0.72, 0.72, 0.72);
      placeholder.setEnabled(false);
      instance.animationGroups.forEach(group => group.start(true));
      instance.rootNodes.forEach(node => {
        if (node.getChildMeshes) node.getChildMeshes().forEach(mesh => shadows.addShadowCaster(mesh));
      });
      if (gameStarted) setTokenPickability();
    });
    status.textContent = "Babylon.js ready · 16 rigged GLB warriors instantiated · tap the die to roll";
  } catch {
    status.textContent = "Babylon.js ready · placeholder warriors active · tap the die to roll";
  }
}
loadWarriorAsset();


/* Interactive Babylon dice: free 3D tumble, physical settling and measured top face. */
const diceRoot = new TransformNode("dice-root", scene);
const diceBody = MeshBuilder.CreateBox("game-die", { size: 1.05, bevel: true, bevelSegments: 3, bevelSize: 0.075 }, scene);
diceBody.parent = diceRoot;
const diceMat = new PBRMaterial("ivory-dice", scene);
diceMat.albedoColor = new Color3(0.96, 0.93, 0.84);
diceMat.roughness = 0.28;
diceMat.metallic = 0.04;
diceBody.material = diceMat;
const pipMat = new StandardMaterial("dice-ink", scene);
pipMat.diffuseColor = new Color3(0.12, 0.16, 0.14);
pipMat.emissiveColor = new Color3(0.025, 0.03, 0.025);
const faceDefs = [
  {n:1, normal:new Vector3(0,1,0), axis:"y", sign:1},
  {n:6, normal:new Vector3(0,-1,0), axis:"y", sign:-1},
  {n:2, normal:new Vector3(1,0,0), axis:"x", sign:1},
  {n:5, normal:new Vector3(-1,0,0), axis:"x", sign:-1},
  {n:3, normal:new Vector3(0,0,1), axis:"z", sign:1},
  {n:4, normal:new Vector3(0,0,-1), axis:"z", sign:-1}
];
const pipLayouts = {
  1:[[0,0]], 2:[[-.22,-.22],[.22,.22]],
  3:[[-.22,-.22],[0,0],[.22,.22]],
  4:[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]],
  5:[[-.22,-.22],[.22,-.22],[0,0],[-.22,.22],[.22,.22]],
  6:[[-.22,-.25],[.22,-.25],[-.22,0],[.22,0],[-.22,.25],[.22,.25]]
};
faceDefs.forEach(f=>{
  const normal=f.normal;
  const face=MeshBuilder.CreatePlane("die-face-"+f.n,{size:.78},scene);
  face.parent=diceRoot;
  face.position.copy(normal.scale(.531));
  if(f.axis==="x") face.rotation.y=f.sign*Math.PI/2;
  if(f.axis==="z" && f.sign===-1) face.rotation.y=Math.PI;
  if(f.axis==="y") face.rotation.x=f.sign===1?-Math.PI/2:Math.PI/2;
  pipLayouts[f.n].forEach(([x,y])=>{
    const pip=MeshBuilder.CreateSphere("die-pip",{diameter:.115,segments:12},scene);
    pip.parent=face; pip.position.set(x,y,-.008); pip.material=pipMat;
  });
});
diceRoot.position.set(0,1.25,0);
diceRoot.scaling.setAll(1.02);
let diceBusy=false, diceValue=null, diceVelocity=new Vector3(), diceSpin=new Vector3();
function measuredTopFace(){
  let best=faceDefs[0], score=-Infinity;
  faceDefs.forEach(f=>{const d=Vector3.Dot(Vector3.TransformNormal(f.normal, diceRoot.getWorldMatrix()).normalize(),Vector3.Up());if(d>score){score=d;best=f;}});
  return best.n;
}
function rollBabylonDie(){
  if(diceBusy)return;
  diceBusy=true; diceValue=null;
  status.textContent="Dice rolling · tap the die again after it settles";
  diceRoot.position.set((Math.random()-.5)*2.2,2.6,(Math.random()-.5)*2.2);
  diceRoot.rotationQuaternion = null;
  diceRoot.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);
  diceVelocity.set((Math.random()-.5)*3.0,2.8+Math.random()*1.5,(Math.random()-.5)*3.0);
  diceSpin.set((Math.random()-.5)*18,(Math.random()-.5)*20,(Math.random()-.5)*18);
  let last=performance.now(), elapsed=0, settle=0;
  const step=()=>{
    const now=performance.now(), dt=Math.min((now-last)/1000,.032); last=now; elapsed+=dt;
    diceVelocity.y-=9.8*dt;
    diceRoot.position.addInPlace(diceVelocity.scale(dt));
    const speed=diceSpin.length();
    if(speed>.001){const q=Quaternion.RotationAxis(diceSpin.scale(1/speed),speed*dt);diceRoot.rotationQuaternion= diceRoot.rotationQuaternion ? q.multiply(diceRoot.rotationQuaternion) : Quaternion.FromEulerAngles(diceRoot.rotation.x,diceRoot.rotation.y,diceRoot.rotation.z);diceRoot.rotation.setAll(0);}
    const floor=.78;
    if(diceRoot.position.y<floor){diceRoot.position.y=floor;if(diceVelocity.y<0){diceVelocity.y=-diceVelocity.y*.27;diceVelocity.x*=.76;diceVelocity.z*=.76;diceSpin.scaleInPlace(.72);}}
    diceVelocity.x*=Math.exp(-1.3*dt);diceVelocity.z*=Math.exp(-1.3*dt);diceSpin.scaleInPlace(Math.exp(-1.55*dt));
    const still=diceVelocity.length()<.12&&diceSpin.length()<.42&&diceRoot.position.y<=floor+.015;
    settle=still?settle+dt:0;
    if((settle>.28&&elapsed>.7)||elapsed>7){
      const top=faceDefs.reduce((a,b)=>Vector3.Dot(Vector3.TransformNormal(b.normal,diceRoot.computeWorldMatrix(true)).normalize(),Vector3.Up())>Vector3.Dot(Vector3.TransformNormal(a.normal,diceRoot.getWorldMatrix()).normalize(),Vector3.Up())?b:a,faceDefs[0]);
      diceValue=top.n; diceBusy=false;
      status.textContent="Dice result: "+diceValue+" · result measured from the upper face";
      return;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
diceBody.actionManager = new ActionManager(scene);
diceBody.actionManager.registerAction(new ExecuteCodeAction(
  ActionManager.OnPickTrigger, rollBabylonDie
));


/* Local Ludo rules and token interaction */
const TRACK_STARTS = [9,48,35,22];
const GAME_TRACK = TRACK.map(([x,z])=>cell(x,z));
const GAME_LANES = [
  [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
  [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
  [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]],
  [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]]
].map(lane=>lane.map(([x,z])=>cell(x,z)));
const SAFE_SQUARES = new Set([1,9,14,22,27,35,40,48]);
const playerNames = ["Red","Green","Yellow","Blue"];
let activePlayers = [0,1,2,3], currentPlayer = 0, turnRoll = null;
let gameStarted = false, moveBusy = false;
const progress = Array.from({length:4},()=>[-1,-1,-1,-1]);
function homeSpot(color,index){
  const [dx,dz]=pads[index];
  return new Vector3(bases[color].cx+dx*1.05,0.62,bases[color].cz+dz*1.05);
}
function positionFor(color,value,index){
  if(value<0)return homeSpot(color,index);
  if(value>=52)return new Vector3(GAME_LANES[color][Math.min(5,value-52)].x,0.62,GAME_LANES[color][Math.min(5,value-52)].z);
  const route=(TRACK_STARTS[color]+value)%52;
  return new Vector3(GAME_TRACK[route].x,0.62,GAME_TRACK[route].z);
}
function tokenFor(color,index){return tokenRoots[color*4+index];}
function syncTokenPositions(){
  for(let c=0;c<4;c++)for(let t=0;t<4;t++){
    const root=tokenFor(c,t);if(root)root.position.copy(positionFor(c,progress[c][t],t));
  }
}
function legalTokenIndices(color,roll){
  return [0,1,2,3].filter(t=>{
    const v=progress[color][t];
    if(v===57)return false;
    if(v===-1)return roll===6;
    if(v+roll>57)return false;
    for(let step=v+1;step<=Math.min(v+roll,51);step++){
      const global=(TRACK_STARTS[color]+step)%52;
      const blockade=activePlayers.some(other=>other!==color&&progress[other].filter((ov)=>ov>=0&&ov<52&&(TRACK_STARTS[other]+ov)%52===global).length>=2);
      if(blockade)return false;
    }
    return true;
  });
}
function say(message){status.textContent=message;}
function setTokenPickability(){
  tokenRoots.forEach((root,i)=>{
    if(!root)return;
    const color=Math.floor(i/4), index=i%4;
    root.getChildMeshes?.(false).forEach(mesh=>{
      mesh.metadata={...(mesh.metadata||{}),gameColor:color,gameToken:index};
      const canMoveNow=gameStarted&&!moveBusy&&turnRoll!==null&&color===activePlayers[currentPlayer]&&legalTokenIndices(color,turnRoll).includes(index);
      mesh.renderOutline=canMoveNow;
      mesh.outlineColor=Color3.FromHexString(colors[color]);
      mesh.outlineWidth=0.035;
      if(!mesh.actionManager)mesh.actionManager=new ActionManager(scene);
      mesh.actionManager.actions.length=0;
      if(canMoveNow){
        mesh.actionManager.registerAction(new ExecuteCodeAction(ActionManager.OnPickTrigger,()=>moveToken(color,index)));
      }
    });
  });
}
function nextPlayer(extra){
  if(!extra)currentPlayer=(currentPlayer+1)%activePlayers.length;
  turnRoll=null;setTokenPickability();
  say(playerNames[activePlayers[currentPlayer]]+"'s turn · tap the die to roll");
}
function animateToken(root,points){
  return new Promise(resolve=>{
    let segment=0,started=0,from=root.position.clone();
    const frame=now=>{
      if(!started)started=now;
      const target=points[segment],duration=145, t=Math.min(1,(now-started)/duration);
      const eased=t*t*(3-2*t);
      root.position=Vector3.Lerp(from,target,eased);
      root.position.y+=Math.sin(t*Math.PI)*.18;
      if(t>=1){segment++;if(segment>=points.length){resolve();return;}from=target.clone();started=now;}
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
async function moveToken(color,index){
  if(moveBusy||turnRoll===null||color!==activePlayers[currentPlayer]||!legalTokenIndices(color,turnRoll).includes(index))return;
  moveBusy=true;const roll=turnRoll,from=progress[color][index],to=from<0?0:from+roll;
  turnRoll=null;setTokenPickability();
  const root=tokenFor(color,index), points=[];
  if(from<0)points.push(positionFor(color,0,index));
  else for(let v=from+1;v<=to;v++)points.push(positionFor(color,v,index));
  await animateToken(root,points);
  progress[color][index]=to;
  let captured=false;
  if(to<52){
    const global=(TRACK_STARTS[color]+to)%52;
    if(!SAFE_SQUARES.has(global)){
      for(const other of activePlayers){
        if(other===color)continue;
        for(let t=0;t<4;t++){
          const ov=progress[other][t];
          if(ov>=0&&ov<52&&(TRACK_STARTS[other]+ov)%52===global){
            progress[other][t]=-1;
            const enemy=tokenFor(other,t);
            if(enemy)enemy.position.copy(homeSpot(other,t));
            captured=true;
          }
        }
      }
    }
  }
  const won=progress[color].every(v=>v===57);
  moveBusy=false;
  if(won){say(playerNames[color]+" wins the kingdom!");gameStarted=false;return;}
  const extra=roll===6||captured||to===57;
  nextPlayer(extra);
  if(captured)say(playerNames[color]+" captured a warrior! "+(extra?"Roll again.":"Next player's turn."));
  else if(extra)say(playerNames[color]+" earned another roll!");
}
function rollTurn(){
  if(!gameStarted||diceBusy||moveBusy||turnRoll!==null)return;
  rollBabylonDie();
  const wait=()=>{
    if(diceBusy){requestAnimationFrame(wait);return;}
    if(diceValue===null)return;
    const color=activePlayers[currentPlayer], moves=legalTokenIndices(color,diceValue);
    turnRoll=diceValue;
    if(!moves.length){
      say(playerNames[color]+" rolled "+diceValue+" · no legal move");
      setTimeout(()=>{if(turnRoll!==null)nextPlayer(diceValue===6);},1100);
    }else{
      say(playerNames[color]+" rolled "+diceValue+" · tap a glowing warrior to move");
      setTokenPickability();
    }
  };
  requestAnimationFrame(wait);
}
diceBody.actionManager.actions.length=0;
diceBody.actionManager.registerAction(new ExecuteCodeAction(ActionManager.OnPickTrigger,rollTurn));
document.querySelectorAll("[data-player-count]").forEach(button=>button.addEventListener("click",()=>{
  const count=Number(button.dataset.playerCount);
  activePlayers=count===2?[0,2]:count===3?[0,1,2]:[0,1,2,3];
  document.querySelectorAll("[data-player-count]").forEach(b=>b.classList.toggle("selected",b===button));
}));
document.querySelector("#startGame").addEventListener("click",()=>{
  progress.forEach(row=>row.fill(-1));currentPlayer=0;turnRoll=null;moveBusy=false;gameStarted=true;
  syncTokenPositions();document.querySelector("#startPanel").classList.add("closed");
  say(playerNames[activePlayers[0]]+" starts · tap the die to roll");setTokenPickability();
});
scene.onPointerObservable.add(info=>{
  if(info.type!==PointerEventTypes.POINTERPICK||!info.pickInfo?.hit)return;
  const mesh=info.pickInfo.pickedMesh, meta=mesh?.metadata;
  if(meta?.gameColor!==undefined)moveToken(meta.gameColor,meta.gameToken);
});

engine.runRenderLoop(() => scene.render());
window.addEventListener("resize", () => engine.resize());
scene.onDisposeObservable.add(() => engine.stopRenderLoop());
status.textContent = "Red starts · tap the die to begin";
