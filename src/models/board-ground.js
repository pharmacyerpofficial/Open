import { createIslandSurface, createCliffGeometry, buildKingdomDressing, ISLAND_HALF } from './kingdom-landscape.js';
export function buildBoardGround(args){
 const {THREE,scene,IS_MOBILE,detailTextures}=args;
 const groundMaterial=new THREE.MeshBasicMaterial({color:0x77a94b,vertexColors:true,side:THREE.DoubleSide,fog:false});
 const arenaFloor=new THREE.Mesh(createIslandSurface(THREE),groundMaterial);arenaFloor.position.y=-.42;arenaFloor.receiveShadow=false;arenaFloor.renderOrder=-4;scene.add(arenaFloor);
 const cliff=new THREE.Mesh(createCliffGeometry(THREE),new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:THREE.DoubleSide}));scene.add(cliff);
 // Hand-painted teal lake with softly varied color and broad shoal glow. The
 // separate cinematic pool remains a real planar reflection.
 const lakeGeo=new THREE.PlaneGeometry(180,180,42,42);lakeGeo.rotateX(-Math.PI/2);
 const p=lakeGeo.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
 const deep=new THREE.Color(0x1b5262),shallow=new THREE.Color(0x53b9ad);
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),distance=Math.max(Math.abs(x),Math.abs(z)),shore=Math.exp(-Math.max(0,distance-ISLAND_HALF)*.13);
   c.copy(deep).lerp(shallow,shore*.83).multiplyScalar(.91+.055*Math.sin(x*.43+z*.65)+.035*Math.cos(z*.55-x*.22));
   col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;
 }
 lakeGeo.setAttribute('color',new THREE.BufferAttribute(col,3));
 const lake=new THREE.Mesh(lakeGeo,new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true,fog:false,side:THREE.DoubleSide}));lake.position.y=-1.88;lake.renderOrder=-6;scene.add(lake);
 // Short shoreline streaks, one batched draw; no costly shader on the safe preset.
 const streakGeo=new THREE.PlaneGeometry(1,.03);streakGeo.rotateX(-Math.PI/2);
 const streaks=new THREE.InstancedMesh(streakGeo,new THREE.MeshBasicMaterial({color:0x8edcc8,transparent:true,opacity:.28,depthWrite:false}),IS_MOBILE?80:130);
 const dummy=new THREE.Object3D();
 for(let i=0;i<streaks.count;i++){const a=i*2.399,r=15+(i%14)*1.9;dummy.position.set(Math.cos(a)*r,-1.86,Math.sin(a)*r);dummy.rotation.set(0,.10*Math.sin(i),0);dummy.scale.set(.7+(i%5)*.45,1,1);dummy.updateMatrix();streaks.setMatrixAt(i,dummy.matrix);}
 streaks.instanceMatrix.needsUpdate=true;streaks.computeBoundingSphere();scene.add(streaks);
 const dressing=buildKingdomDressing(args);
 // Existing callers inspect this instance collection; flowers and tufts are
 // now integrated in the decorative dressing instead of random board flecks.
 const grassInstances=dressing.children.find(o=>o.isInstancedMesh&&o.count>50)||null;
 return {arenaFloor,grassInstances,dressing,lake,cliff};
}
