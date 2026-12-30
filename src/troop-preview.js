import { createTacticalTroopFactory } from './models/tactical-troops.js';
import { updateTacticalPose } from './animations/tactical.js';
import { createFrameClock } from './render-pacing.js';
import { TROOP_BY_ID } from './tactical-rules.js';
import { createSkyHDR } from './arena-graphics.js';
import { createShowcaseStage } from './showcase-stage.js';
import { BLOOM_SETTINGS } from './models/visual-style.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

// One small renderer, created only if the collection is opened. Stop rendering
// off-screen; reuse the same six preview models instead of six WebGL contexts.
export function createTroopPreview({THREE,container,label,fallback,detailTextures,fabricTextures,sculptedAssets}){
  let renderer=null,scene,camera,make,stage,composer=null,fxaa=null,frame=null,visible=false,current=null,selected='horse',failed=false,lit=false,spinStart=null;
  const models=new Map(),clock=createFrameClock(24);
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
  function resize(){
    if(!renderer)return;const bounds=container.getBoundingClientRect();if(bounds.width<1||bounds.height<1)return;
    const width=Math.min(420,Math.round(bounds.width)),height=Math.max(1,Math.round(bounds.height*width/bounds.width));
    renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();
    if(composer){composer.setSize(width,height);fxaa.uniforms.resolution.value.set(1/(width*renderer.getPixelRatio()),1/(height*renderer.getPixelRatio()));}
  }
  function init(){
    if(renderer||failed)return;
    try{
      renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,powerPreference:'low-power',stencil:false});renderer.setPixelRatio(1.7);
      renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
      renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stop();failed=true;fallback.hidden=false;});container.append(renderer.domElement);
      scene=new THREE.Scene();scene.background=new THREE.Color(0x14263b);camera=new THREE.PerspectiveCamera(36,1,.1,20);
      make=createTacticalTroopFactory({THREE,scene,IS_MOBILE:true,COLORS:[0x4fa9ae],detailTextures,fabricTextures,sculptedAssets});
      scene.add(new THREE.HemisphereLight(0xc5e2ff,0x48484c,1.72));
      const key=new THREE.DirectionalLight(0xffddb1,2.6);key.position.set(-3,4,3);scene.add(key);
      const rim=new THREE.DirectionalLight(0x8cb9ff,2.6);rim.position.set(3,2,-4);scene.add(rim);
      stage=createShowcaseStage(THREE,scene);
      if(renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')){
        try{
          const sky=createSkyHDR(THREE),pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromEquirectangular(sky).texture;scene.environmentIntensity=.42;sky.dispose();pmrem.dispose();lit=true;
          renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;key.castShadow=true;key.shadow.mapSize.set(512,512);
          key.shadow.camera.left=key.shadow.camera.bottom=-1.6;key.shadow.camera.right=key.shadow.camera.top=1.6;key.shadow.camera.near=.1;key.shadow.camera.far=12;key.shadow.normalBias=.02;
          composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
          composer.addPass(new UnrealBloomPass(new THREE.Vector2(1,1),BLOOM_SETTINGS.strength,BLOOM_SETTINGS.radius,BLOOM_SETTINGS.threshold));
          composer.addPass(new OutputPass());fxaa=new ShaderPass(FXAAShader);composer.addPass(fxaa);
        }catch(error){console.warn('Showcase advanced effects unavailable:',error.message);composer?.dispose();composer=null;}
      }
      if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(container);resize();fallback.hidden=true;
    }catch{failed=true;fallback.hidden=false;renderer?.dispose();renderer=null;}
  }
  function fitCurrent(){
    if(!current||!camera)return;current.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(current);bounds.union(new THREE.Box3().setFromObject(stage.stage));
    const sphere=bounds.getBoundingSphere(new THREE.Sphere());
    if(!Number.isFinite(sphere.radius)||sphere.radius<=0)return;
    const distance=sphere.radius/Math.sin(THREE.MathUtils.degToRad(camera.fov/2))*.86;
    camera.position.copy(new THREE.Vector3(1.65,1.1,3.7).normalize().multiplyScalar(distance).add(sphere.center));camera.lookAt(sphere.center);
  }
  function select(id){
    if(!Object.hasOwn(TROOP_BY_ID,id))return;selected=id;label.textContent=TROOP_BY_ID[id].name;
    if(!visible)return;init();if(!renderer||failed)return;
    if(current)current.visible=false;if(!models.has(id))models.set(id,make(0,0,id));
    current=models.get(id);make.applyQuality(current,lit);current.position.y=stage.height;current.rotation.y=0;stage.setClass(id);
    current.visible=true;spinStart=null;resize();fitCurrent();
  }
  function animate(now){
    if(!visible||failed)return;frame=requestAnimationFrame(animate);
    if(document.hidden){clock.reset();return;}const delta=clock.tick(now);if(delta===null||!renderer||!current)return;
    spinStart??=now;const time=reduced?0:(now-spinStart)*.001,yaw=time*.38;
    try{
      current.rotation.y=yaw;
      updateTacticalPose({THREE,warrior:current,time,delta:reduced?0:delta,walking:false,phase:time*4,idle:time*2});
      stage.update(time,yaw);
      if(composer)composer.render(delta);else renderer.render(scene,camera);
    }catch(error){
      if(composer){console.warn('Showcase bloom disabled after render failure:',error.message);composer.dispose();composer=null;}
      else{failed=true;fallback.hidden=false;stop();}
    }
  }
  function stop(){visible=false;clock.reset();if(frame!==null){cancelAnimationFrame(frame);frame=null;}}
  return {select,start(){if(visible)return;visible=true;select(selected);if(!failed)frame=requestAnimationFrame(animate);},stop};
}
