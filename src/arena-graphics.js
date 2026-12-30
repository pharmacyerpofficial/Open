import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BLOOM_SETTINGS,createRadialTexture,accentColor } from './models/visual-style.js';
import { GRAPHICS_PRESETS, resolveGraphicsPreset } from './graphics-quality.js';
import { createAdaptiveBudget,createRefreshGate } from './render-budget.js';

// An original, linear floating-point equirectangular sky (HDRI): blue upper
// hemisphere, warm horizon/ground, and a small sun with values above 1.0.
// PMREM convolves this image for physically based diffuse/specular lighting.
export function createSkyHDR(THREE, width=256, height=128) {
  const pixels=new Uint16Array(width*height*4);
  const sun=new THREE.Vector3(-9,18,12).normalize();
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const phi=(x+.5)/width*2*Math.PI,theta=(y+.5)/height*Math.PI;
    const dy=-Math.cos(theta),radial=Math.sin(theta),dx=-Math.cos(phi)*radial,dz=Math.sin(phi)*radial;
    const up=Math.max(0,dy),sky=Math.sqrt(up),horizon=Math.exp(-Math.abs(dy)*7);
    const alignment=Math.max(0,dx*sun.x+dy*sun.y+dz*sun.z);
    const solar=dy>0?12*alignment**700+1.45*alignment**28:0;
    const rgb=dy>0?[.38+.10*sky+.46*horizon+solar,.57+.20*sky+.24*horizon+solar*.75,.94+.20*sky+.06*horizon+solar*.45]:[.19+.10*horizon,.24+.10*horizon,.13+.08*horizon];
    const i=(y*width+x)*4;for(let c=0;c<3;c++)pixels[i+c]=THREE.DataUtils.toHalfFloat(rgb[c]);pixels[i+3]=THREE.DataUtils.toHalfFloat(1);
  }
  const map=new THREE.DataTexture(pixels,width,height,THREE.RGBAFormat,THREE.HalfFloatType);
  map.mapping=THREE.EquirectangularReflectionMapping;map.colorSpace=THREE.LinearSRGBColorSpace;
  map.minFilter=map.magFilter=THREE.LinearFilter;map.needsUpdate=true;return map;
}

function createParticles(THREE,scene,texture) {
  const ambientCount=80,burstCount=64,total=ambientCount+burstCount;
  const pos=new Float32Array(total*3),colors=new Float32Array(total*3);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('color',new THREE.BufferAttribute(colors,3).setUsage(THREE.DynamicDrawUsage));
  const p=new THREE.Points(geo,new THREE.PointsMaterial({map:texture,vertexColors:true,size:.16,transparent:true,opacity:.83,depthWrite:false,blending:THREE.AdditiveBlending}));
  p.frustumCulled=false;scene.add(p);p.visible=false;
  const bursts=Array.from({length:burstCount},()=>({life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:1,g:1,b:1}));let cursor=0;
  const color=new THREE.Color();
  function burst(position,hex,amount=16){
    color.setHex(hex);
    for(let i=0;i<amount;i++){
      const a=i*2.399+Math.random()*.4,speed=.35+Math.random()*1.1,b=bursts[cursor++%burstCount];
      Object.assign(b,{life:.55+Math.random()*.45,x:position.x,y:position.y+.1,z:position.z,vx:Math.cos(a)*speed,vy:.6+Math.random()*1.1,vz:Math.sin(a)*speed,r:color.r,g:color.g,b:color.b});b.max=b.life;
    }
  }
  function update(time,dt,count){
    p.visible=count>0;if(!count)return;
    for(let i=0;i<ambientCount;i++){
      const k=i*3,phase=i*2.399,rad=8+(i%13)*.48;
      pos[k]=Math.cos(phase+time*.045)*rad;pos[k+1]=i<count?.08+(i%9)*.16+.26*Math.sin(time*.7+phase):-1000;pos[k+2]=Math.sin(phase+time*.045)*rad;
      const glow=.32+.22*Math.sin(time*1.9+phase);colors[k]=glow;colors[k+1]=glow*.84;colors[k+2]=glow*.38;
    }
    bursts.forEach((b,i)=>{const k=(ambientCount+i)*3;if(b.life<=0){pos[k+1]=-1000;return;}b.life-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vy-=dt*1.2;pos[k]=b.x;pos[k+1]=b.y;pos[k+2]=b.z;const a=Math.max(0,b.life/b.max);colors[k]=b.r*a;colors[k+1]=b.g*a;colors[k+2]=b.b*a;});
    geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;
  }
  return {burst,update,reset(){bursts.forEach(b=>{b.life=0;});}};
}

// Low-cost emissive sprites share one draw call. Their positions follow
// actual animated crew/pedestals, but don't require a post-process bloom pass.
function createBakedGlows(THREE,scene,texture){
 const pos=new Float32Array(32*3),cols=new Float32Array(32*3),geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
 geo.setAttribute('color',new THREE.BufferAttribute(cols,3).setUsage(THREE.DynamicDrawUsage));
 const points=new THREE.Points(geo,new THREE.PointsMaterial({map:texture,vertexColors:true,size:.30,transparent:true,opacity:.37,depthWrite:false,blending:THREE.AdditiveBlending}));
 points.frustumCulled=false;points.visible=false;scene.add(points);
 const v=new THREE.Vector3(),c=new THREE.Color();
 function write(n,position,scale){const k=n*3;pos[k]=position.x;pos[k+1]=position.y;pos[k+2]=position.z;cols[k]=c.r*scale;cols[k+1]=c.g*scale;cols[k+2]=c.b*scale;}
 return {update(tokens,enabled,time){points.visible=enabled;if(!enabled)return;let n=0;for(const g of tokens){
   if(!g?.visible||!g.userData.troop)continue;c.setHex(accentColor(g.userData.troop));v.copy(g.position);v.y+=.10;write(n++,v,.85);
   const part=g.userData.parts?.crystal||g.userData.parts?.burner||g.userData.parts?.operator||g.userData.parts?.body;
   if(part&&n<32){part.getWorldPosition(v);v.y+=.08;write(n++,v,.7+.15*Math.sin(time*2+g.userData.tokenIndex));}
  }
  geo.setDrawRange(0,n);geo.attributes.position.needsUpdate=true;geo.attributes.color.needsUpdate=true;
 }};
}
function createWaterPattern(THREE){
 const size=64,pixels=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/size*Math.PI*2,v=y/size*Math.PI*2,k=(y*size+x)*4;
   const ripple=.5+.5*Math.sin(u*3+v*2+Math.sin(u*5)*.6),glint=Math.max(0,Math.sin(v*4+Math.sin(u*2)*2))**12;
   pixels[k]=Math.round(154+ripple*25+glint*38);pixels[k+1]=Math.round(205+ripple*18+glint*24);pixels[k+2]=Math.round(218+ripple*16+glint*20);pixels[k+3]=255;}
 const t=new THREE.DataTexture(pixels,size,size);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,1);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}

function createContactShadows(THREE,scene,texture){
  const shadows=new THREE.InstancedMesh(new THREE.PlaneGeometry(.94,.94),new THREE.MeshBasicMaterial({color:0x18251a,map:texture,transparent:true,opacity:.37,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),16);
  shadows.count=0;shadows.frustumCulled=false;shadows.renderOrder=1;scene.add(shadows);
  const dummy=new THREE.Object3D();dummy.rotation.x=-Math.PI/2;
  return {update(tokens,enabled){shadows.visible=enabled;if(!enabled)return;let n=0;for(const token of tokens){if(!token?.visible)continue;dummy.position.set(token.position.x,.423,token.position.z);dummy.updateMatrix();shadows.setMatrixAt(n++,dummy.matrix);}shadows.count=n;shadows.instanceMatrix.needsUpdate=true;}};
}

// One bounded planar capture for the decorative reflecting pool; it never
// intersects a playable tile. A cheap opaque water material covers other modes.
function createPool(THREE,scene,mobile,onRefresh) {
  const base=new THREE.Mesh(new THREE.BoxGeometry(10.8,.19,1.55),new THREE.MeshStandardMaterial({color:0x5f7568,roughness:.83}));
  base.position.set(0,-.31,8.35);scene.add(base);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(10.25,1.11),new THREE.MeshBasicMaterial({color:0x6aaab0,map:createWaterPattern(THREE)}));
  water.rotation.x=-Math.PI/2;water.position.set(0,-.205,8.35);scene.add(water);
  let mirror=null,frame=0,interval=1,force=true;const gate=createRefreshGate();
  return {
    beginFrame(f,every,viewChanged){frame=f;interval=every;force=viewChanged;},invalidate(){gate.reset();},
    get mirror(){return mirror;},
    setEnabled(enabled){
      if(enabled&&!mirror){
        const size=mobile?128:256;
        mirror=new Reflector(new THREE.PlaneGeometry(10.25,1.11),{color:0x779ca7,clipBias:.003,textureWidth:size,textureHeight:size,multisample:0});
        mirror.rotation.copy(water.rotation);mirror.position.copy(water.position);
        const capture=mirror.onBeforeRender.bind(mirror);
        mirror.onBeforeRender=(...args)=>{if(gate.shouldRefresh(frame,interval,force)){capture(...args);onRefresh();}};
        scene.add(mirror);
      }
      base.visible=water.visible=!enabled;if(mirror){mirror.visible=enabled;base.visible=true;}gate.reset();
    },
    setVisible(visible){base.visible=visible;water.visible=visible&&!mirror?.visible;}
  };
}

const gradingShader={
  uniforms:{tDiffuse:{value:null}},
  vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv;
  void main(){vec3 c=max(texture2D(tDiffuse,vUv).rgb,vec3(0.));float l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(l),c,1.09);float hi=smoothstep(.18,1.2,l);c*=mix(vec3(.96,1.015,1.06),vec3(1.07,1.015,.93),hi);
    float edge=smoothstep(.42,.90,length((vUv-.5)*vec2(1.,.9)));c*=1.-edge*.12;
    gl_FragColor=vec4(max(c,vec3(0.)),1.);}`
};

export function createArenaGraphics({THREE,renderer,scene,camera,mobile,lights,storage}) {
  const supportsHDR=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  let saved;try{saved=storage?.getItem('ludo.graphics.v1');}catch{}
  let quality=resolveGraphicsPreset(saved,mobile,supportsHDR),environment=null,composer=null,ao=null,fxaa=null,bloom=null;
  const budget=createAdaptiveBudget({mobile}),aoGate=createRefreshGate(),shadowGate=createRefreshGate();
  let currentFrame=0,viewChanged=true,lastView=null,baseRatio=1,profile=budget.profile;
  const radial=createRadialTexture(THREE),particles=createParticles(THREE,scene,radial),contact=createContactShadows(THREE,scene,radial),bakedGlows=createBakedGlows(THREE,scene,radial);
  const pool=createPool(THREE,scene,mobile,()=>{stats.reflectionRefreshes++;});
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stats={quality,requested:quality,supportsHDR,hdr:false,reflection:false,ssao:false,grading:false,bloom:false,contactShadows:true,baked:false,frames:0,adaptiveTier:0,pixelRatio:1,frameMs:0,renderCalls:0,triangles:0,aoRefreshes:0,shadowRefreshes:0,reflectionRefreshes:0};
  const originalLights=lights.map(l=>l.intensity);let width=1,height=1;
  function ensureHDR(){
    if(environment||!supportsHDR)return;
    const source=createSkyHDR(THREE),generator=new THREE.PMREMGenerator(renderer);
    try{environment=generator.fromEquirectangular(source);}finally{generator.dispose();source.dispose();}
  }
  function ensureComposer(){
    if(composer)return;
    composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
    ao=new SSAOPass(scene,camera,1,1,mobile?8:16);ao.kernelRadius=6;ao.minDistance=.004;ao.maxDistance=.12;
    const resizeAO=ao.setSize.bind(ao);ao.setSize=(w,h)=>resizeAO(Math.max(1,Math.round(w*profile.aoScale)),Math.max(1,Math.round(h*profile.aoScale)));
    // The normal/depth pass never needs another expensive shadow-map render.
    const normalPass=ao.renderOverride.bind(ao);
    ao.renderOverride=(r,...args)=>{const auto=r.shadowMap.autoUpdate,need=r.shadowMap.needsUpdate;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;try{return normalPass(r,...args);}finally{r.shadowMap.autoUpdate=auto;r.shadowMap.needsUpdate=need;}};
    // Do not re-render reflections or translucent effects into the AO normals pass.
    const override=ao.overrideVisibility.bind(ao);
    ao.overrideVisibility=()=>{override();scene.traverse(o=>{if(o.isReflector||(o.isMesh&&(Array.isArray(o.material)?o.material.every(m=>m.transparent):o.material?.transparent)))o.visible=false;});};
    // Reuse the previous blurred AO map between refreshes while the camera
    // remains still. Blend it onto this frame rather than re-drawing the board.
    const renderAO=ao.render.bind(ao);
    ao.render=(r,write,read,...args)=>{
      if(aoGate.shouldRefresh(currentFrame,profile.normalEvery,viewChanged)){
        renderAO(r,write,read,...args);stats.aoRefreshes++;
      }else{
        ao.copyMaterial.uniforms.tDiffuse.value=ao.blurRenderTarget.texture;
        ao.copyMaterial.blending=THREE.CustomBlending;
        ao.renderPass(r,ao.copyMaterial,read);
      }
    };
    composer.addPass(ao);
    bloom=new UnrealBloomPass(new THREE.Vector2(1,1),BLOOM_SETTINGS.strength,BLOOM_SETTINGS.radius,BLOOM_SETTINGS.threshold);
    const resizeBloom=bloom.setSize.bind(bloom);bloom.setSize=(w,h)=>resizeBloom(Math.max(1,Math.round(w*profile.bloomScale)),Math.max(1,Math.round(h*profile.bloomScale)));
    composer.addPass(bloom);composer.addPass(new ShaderPass(gradingShader));composer.addPass(new OutputPass());fxaa=new ShaderPass(FXAAShader);composer.addPass(fxaa);
  }
  function resize(w,h){width=w;height=h;aoGate.reset();pool.invalidate();lastView=null;if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h);fxaa?.uniforms.resolution.value.set(1/(w*renderer.getPixelRatio()),1/(h*renderer.getPixelRatio()));}}
  function setRenderScale(){
    const ratio=quality==='cinematic'||quality==='baked'?Math.max(.60,baseRatio*profile.scale):baseRatio;
    renderer.setPixelRatio(ratio);renderer.setSize(width,height,false);resize(width,height);
    Object.assign(stats,{adaptiveTier:budget.tier,pixelRatio:renderer.getPixelRatio(),aoSamples:mobile?8:16,aoScale:profile.aoScale});
  }
  function apply(requested){
    quality=resolveGraphicsPreset(requested,mobile,supportsHDR);let preset=GRAPHICS_PRESETS[quality];
    budget.reset();profile=budget.profile;aoGate.reset();shadowGate.reset();pool.invalidate();lastView=null;
    if(preset.hdr&&supportsHDR){try{ensureHDR();if(preset.ao)ensureComposer();}catch(error){console.warn('Advanced graphics setup unavailable; using safe quality',error);quality='performance';preset=GRAPHICS_PRESETS.performance;}}
    const hdr=!!(preset.hdr&&environment);
    scene.environment=hdr?environment.texture:null;scene.environmentIntensity=hdr?.43:1;
    lights.forEach((l,i)=>{l.intensity=originalLights[i]*(hdr?(quality==='cinematic'?.60:.70):1);});
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
    renderer.shadowMap.enabled=quality==='cinematic'||(!mobile&&quality==='balanced');
    renderer.shadowMap.autoUpdate=!(mobile&&quality==='cinematic');renderer.shadowMap.needsUpdate=true;
    baseRatio=Math.min(globalThis.devicePixelRatio||1,quality==='cinematic'&&mobile?1.10:preset.pixelRatio);setRenderScale();
    pool.setEnabled(preset.reflection);pool.setVisible(quality!=='performance');
    Object.assign(stats,{quality,requested,supportsHDR,hdr,reflection:preset.reflection,ssao:preset.ao,grading:preset.grade,bloom:preset.bloom,baked:!!preset.baked});
    try{storage?.setItem('ludo.graphics.v1',quality);}catch{}
    return quality;
  }
  return {get quality(){return quality;},stats,apply,resize,reset(){particles.reset();budget.reset();profile=budget.profile;aoGate.reset();shadowGate.reset();pool.invalidate();lastView=null;if(quality==='cinematic'||quality==='baked')setRenderScale();},
    burst(position,color,count){if(quality!=='performance'&&!reduced)particles.burst(position,color,count);},
    render(time,delta,tokens){
      const preset=GRAPHICS_PRESETS[quality];currentFrame=stats.frames+1;
      if(quality==='cinematic'||quality==='baked'){
        if(budget.tick(time*1000)){profile=budget.profile;setRenderScale();}
        stats.frameMs=Math.round(budget.meanMs);
      }
      if(quality==='cinematic'){
        camera.updateMatrixWorld();
        const mw=camera.matrixWorld.elements,pr=camera.projectionMatrix.elements;
        viewChanged=!lastView||mw.some((v,i)=>Math.abs(v-lastView[i])>.001)||pr.some((v,i)=>Math.abs(v-lastView[i+16])>.001);
        if(!lastView)lastView=new Float64Array(32);
        lastView.set(mw,0);lastView.set(pr,16);
        pool.beginFrame(currentFrame,profile.reflectEvery,viewChanged);
        if(shadowGate.shouldRefresh(currentFrame,profile.shadowEvery,viewChanged)){renderer.shadowMap.needsUpdate=true;stats.shadowRefreshes++;}
      }
      particles.update(time,delta,reduced?0:preset.particles);contact.update(tokens,true);bakedGlows.update(tokens,!!preset.baked,time);
      // Count all render passes, not just the final full-screen triangle.
      const auto=renderer.info.autoReset;renderer.info.autoReset=false;renderer.info.reset();
      try{if(preset.ao&&composer)composer.render(delta);else renderer.render(scene,camera);stats.frames++;stats.renderCalls=renderer.info.render.calls;stats.triangles=renderer.info.render.triangles;}
      finally{renderer.info.autoReset=auto;}
    }};
}
