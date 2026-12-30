export function buildBoardTerritories(args){
 const {THREE,scene,IS_MOBILE,detailTextures,mat,box,posCell,COLORS,BASES,gold}=args;
 const basesGroup=[],kingdomGlow=[];
 const pavers=mat(0xe4d5af,.85);pavers.map=detailTextures.stone[0];pavers.normalMap=detailTextures.stone[1];pavers.roughnessMap=detailTextures.stone[2];pavers.aoMap=detailTextures.stone[3];
 const paverGeo=new THREE.BoxGeometry(.91,.022,.91);const dummy=new THREE.Object3D();
 const grid=new THREE.InstancedMesh(paverGeo,pavers,4*25),innerRim=mat(0xc7a76b,.65,.16);
 let n=0;
 BASES.forEach((arr,p)=>{
   const cx=p===0||p===3?-4.5:4.5,cz=p<2?-4.5:4.5;
   const glowMat=new THREE.MeshBasicMaterial({color:COLORS[p],transparent:true,opacity:.12,side:THREE.DoubleSide});
   const glowRing=new THREE.Mesh(new THREE.TorusGeometry(3.34,.028,6,96),glowMat);glowRing.rotation.x=Math.PI/2;glowRing.position.set(cx,.455,cz);scene.add(glowRing);kingdomGlow[p]={mesh:glowRing,material:glowMat};
   box(5.7,.28,5.7,mat(0x635747,.84),cx,.08,cz);
   box(5.58,.10,5.58,mat(COLORS[p],.65,.12),cx,.235,cz);
   box(5.04,.12,5.04,mat(0xb29b74,.8),cx,.28,cz);
   box(4.80,.035,4.80,mat(0xc3b08b,.78),cx,.355,cz);
   for(let z=0;z<5;z++)for(let x=0;x<5;x++){dummy.position.set(cx+(x-2)*.94,.385,cz+(z-2)*.94);dummy.updateMatrix();grid.setMatrixAt(n,dummy.matrix);grid.setColorAt(n++,new THREE.Color([0xffffff,0xf3ead4,0xece0c2,0xfff5e0][(x*7+z*3+p)%4]));}
   // Fine gilded rim and colored corner insets. They are flush with the courtyard.
   for(const side of [-1,1]){box(5.14,.037,.065,innerRim,cx,.359,cz+side*2.50);box(.065,.037,5.14,innerRim,cx+side*2.50,.359,cz);}
   for(const sx of [-1,1])for(const sz of [-1,1]){const stud=new THREE.Mesh(new THREE.OctahedronGeometry(.077),gold);stud.position.set(cx+sx*2.52,.4,cz+sz*2.52);stud.scale.y=.45;scene.add(stud);}
   arr.forEach(([x,y])=>{const v=posCell(x,y);
     const socket=new THREE.Mesh(new THREE.CircleGeometry(.34,32),mat(0xb8a477,.8));socket.rotation.x=-Math.PI/2;socket.position.set(v.x,.402,v.z);scene.add(socket);
     const ring=new THREE.Mesh(new THREE.TorusGeometry(.31,.036,8,24),mat(COLORS[p],.42,.15));ring.rotation.x=-Math.PI/2;ring.position.set(v.x,.414,v.z);scene.add(ring);
   });
 });
 grid.instanceMatrix.needsUpdate=true;grid.instanceColor.needsUpdate=true;grid.computeBoundingSphere();grid.receiveShadow=!IS_MOBILE;scene.add(grid);return {basesGroup,kingdomGlow};
}
