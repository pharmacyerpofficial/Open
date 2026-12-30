// Static light atlas. Project the actual triangle silhouettes of the board's
// handmade props onto the terrain once, then soften them with a separable
// blur. No shadow render target, shadow-map updates or AO pass in Baked HD.
export const BAKE_EXTENT=24;
export const BAKE_FLOOR=-.42;
const PROJ_X=.5,PROJ_Z=-2/3;
function triangle(mask,size,x0,y0,x1,y1,x2,y2){
  const area=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);if(Math.abs(area)<.0001)return;
  const minX=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxX=Math.min(size-1,Math.ceil(Math.max(x0,x1,x2)));
  const minY=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxY=Math.min(size-1,Math.ceil(Math.max(y0,y1,y2)));
  if(minX>maxX||minY>maxY)return;
  const sign=area>0?1:-1;
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
    const xx=x+.5,yy=y+.5;
    if(sign*((x1-x0)*(yy-y0)-(y1-y0)*(xx-x0))>=-.01&&
       sign*((x2-x1)*(yy-y1)-(y2-y1)*(xx-x1))>=-.01&&
       sign*((x0-x2)*(yy-y2)-(y0-y2)*(xx-x2))>=-.01)mask[y*size+x]=255;
  }
}
function blur(source,size,radius){
  const mid=new Uint8Array(source.length),out=new Uint8Array(source.length),span=radius*2+1;
  for(let y=0;y<size;y++){
    let sum=0;for(let k=-radius;k<=radius;k++)sum+=source[y*size+Math.max(0,Math.min(size-1,k))];
    for(let x=0;x<size;x++){mid[y*size+x]=Math.round(sum/span);sum+=source[y*size+Math.min(size-1,x+radius+1)]-source[y*size+Math.max(0,x-radius)];}
  }
  for(let x=0;x<size;x++){
    let sum=0;for(let k=-radius;k<=radius;k++)sum+=mid[Math.max(0,Math.min(size-1,k))*size+x];
    for(let y=0;y<size;y++){out[y*size+x]=Math.round(sum/span);sum+=mid[Math.min(size-1,y+radius+1)*size+x]-mid[Math.max(0,y-radius)*size+x];}
  }
  return out;
}
export function bakeStaticLightAtlas({THREE,casters=[],board=[],size=384,extent=BAKE_EXTENT,floor=BAKE_FLOOR}){
  const direct=new Uint8Array(size*size),ambient=new Uint8Array(size*size),foundation=new Uint8Array(size*size);
  const instance=new THREE.Matrix4(),world=new THREE.Matrix4(),factor=size/extent,half=extent/2;
  let triangles=0,instances=0;
  function projectGeometry(geometry,matrix,isBoard){
    const p=geometry.attributes.position;if(!p)return;
    const e=matrix.elements,n=p.count,projected=new Float32Array(n*2),flat=new Float32Array(n*2);
    for(let i=0;i<n;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const wx=e[0]*x+e[4]*y+e[8]*z+e[12],wy=e[1]*x+e[5]*y+e[9]*z+e[13],wz=e[2]*x+e[6]*y+e[10]*z+e[14],h=Math.max(0,wy-floor);
      flat[2*i]=(wx+half)*factor;flat[2*i+1]=(wz+half)*factor;
      projected[2*i]=(wx+h*PROJ_X+half)*factor;projected[2*i+1]=(wz+h*PROJ_Z+half)*factor;
    }
    const index=geometry.index,limit=index?index.count:n;
    for(let i=0;i+2<limit;i+=3){
      const a=2*(index?index.getX(i):i),b=2*(index?index.getX(i+1):i+1),c=2*(index?index.getX(i+2):i+2);
      triangle(isBoard?foundation:ambient,size,flat[a],flat[a+1],flat[b],flat[b+1],flat[c],flat[c+1]);
      if(!isBoard)triangle(direct,size,projected[a],projected[a+1],projected[b],projected[b+1],projected[c],projected[c+1]);
      triangles++;
    }
    instances++;
  }
  function collect(roots,isBoard){
    for(const root of roots){if(!root)continue;root.updateWorldMatrix(true,true);
      root.traverse(o=>{
        if(!o.isMesh||!o.visible||!o.geometry?.attributes.position||o.material?.transparent)return;
        if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,instance);world.multiplyMatrices(o.matrixWorld,instance);projectGeometry(o.geometry,world,isBoard);}}
        else projectGeometry(o.geometry,o.matrixWorld,isBoard);
      });
    }
  }
  collect(casters,false);collect(board,true);
  const soft=blur(blur(direct,size,3),size,2),ao=blur(ambient,size,4),foot=blur(foundation,size,4);
  const pixels=new Uint8Array(size*size*4);
  for(let i=0;i<size*size;i++){pixels[4*i]=soft[i];pixels[4*i+1]=ao[i];pixels[4*i+2]=foot[i];pixels[4*i+3]=255;}
  return {pixels,size,extent,triangles,instances};
}
export function createBakedLighting(THREE){
  const size=384,blank=new Uint8Array(size*size*4);for(let i=3;i<blank.length;i+=4)blank[i]=255;
  const atlas=new THREE.DataTexture(blank,size,size);atlas.minFilter=atlas.magFilter=THREE.LinearFilter;atlas.needsUpdate=true;
  const originals=new Map(),variants=new WeakMap();
  const stats={bakes:0,triangles:0,instances:0,ms:0};
  let key=null;
  function bake(casters,board){
    const signature=[...casters,...board].filter(Boolean).map(o=>o.uuid).join('|');
    if(signature===key)return;
    const t=performance.now();const result=bakeStaticLightAtlas({THREE,casters,board,size});atlas.image.data=result.pixels;atlas.needsUpdate=true;
    key=signature;Object.assign(stats,{bakes:stats.bakes+1,triangles:result.triangles,instances:result.instances,ms:Math.round(performance.now()-t)});
  }
  function receiverMaterial(source){
    if(variants.has(source))return variants.get(source);
    const m=new THREE.MeshBasicMaterial({color:source.color??0xffffff,map:source.map??null,vertexColors:!!source.vertexColors,side:source.side,
      depthTest:source.depthTest,depthWrite:source.depthWrite,fog:source.fog,alphaTest:source.alphaTest});
    m.customProgramCacheKey=()=> 'baked-island-static-v1';
    m.onBeforeCompile=shader=>{
      shader.uniforms.bakedAtlas={value:atlas};shader.uniforms.bakeExtent={value:BAKE_EXTENT};
      shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 bakedWorld; varying float bakedFacing;')
        .replace('#include <project_vertex>',`
          vec4 bakeP=vec4(transformed,1.0);vec3 bakeN=normal;
          #ifdef USE_INSTANCING
          bakeP=instanceMatrix*bakeP;bakeN=mat3(instanceMatrix)*bakeN;
          #endif
          bakedWorld=(modelMatrix*bakeP).xyz;
          bakedFacing=.73+.27*max(0.0,dot(normalize(mat3(modelMatrix)*bakeN),normalize(vec3(-.44,.79,.43))));
          #include <project_vertex>`);
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D bakedAtlas; uniform float bakeExtent; varying vec3 bakedWorld; varying float bakedFacing;')
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 flatUV=bakedWorld.xz/bakeExtent+.5;
          vec2 shadowUV=(bakedWorld.xz+max(0.0,bakedWorld.y+.42)*vec2(.5,-.6666667))/bakeExtent+.5;
          vec3 shadows=texture2D(bakedAtlas,shadowUV).rgb;
          vec3 contacts=texture2D(bakedAtlas,flatUV).rgb;
          float amount=clamp(.55*shadows.r+.17*contacts.g+(bakedWorld.y < -.27 ? .20*contacts.b : 0.0),0.0,.77);
          vec3 sunlight=mix(vec3(1.0,1.01,.98),vec3(.54,.65,.77),amount);
          diffuseColor.rgb*=bakedFacing*sunlight;`);
    };
    variants.set(source,m);return m;
  }
  function disable(){for(const [o,material] of originals)o.material=material;originals.clear();}
  function apply(casters,board,receivers){
    bake(casters,board);
    for(const root of receivers){if(!root)continue;root.traverse(o=>{
      if(!o.isMesh||originals.has(o)||Array.isArray(o.material)||o.material?.transparent)return;
      originals.set(o,o.material);o.material=receiverMaterial(o.material);
    });}
  }
  return {apply,disable,prepare:bake,stats};
}
