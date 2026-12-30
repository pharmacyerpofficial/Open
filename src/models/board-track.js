export function buildBoardTrack(args){
const {THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone}=args;
// Track cells
const trackMeshes=[];
TRACK.forEach(([gx,gy],i)=>{const p=posCell(gx,gy);const m=mat(SAFE.has(i)?0xf1d9a2:0xf0e2c1,.64);m.map=detailTextures.stone[0];m.normalMap=detailTextures.stone[1];m.roughnessMap=detailTextures.stone[2];m.aoMap=detailTextures.stone[3];box(.98,.12,.98,mat(0x8b7652),p.x,.08,p.z);const tile=roundedTile(.88,.14,.11,m,p.x,.17,p.z);trackMeshes.push(tile);if(STARTS.includes(i)){const c=COLORS[STARTS.indexOf(i)];box(.69,.045,.69,mat(c,.38,.12),p.x,.275,p.z);const marker=new THREE.Mesh(new THREE.TorusGeometry(.34,.035,10,32),gold);marker.rotation.x=-Math.PI/2;marker.position.set(p.x,.31,p.z);scene.add(marker)}if(STAR_COLORS.has(i)){const shape=new THREE.Shape();for(let k=0;k<10;k++){const a=Math.PI/2+k*Math.PI/5,r=k%2===0?.19:.085,x=Math.cos(a)*r,z=Math.sin(a)*r;if(k===0)shape.moveTo(x,z);else shape.lineTo(x,z)}shape.closePath();const star=new THREE.Mesh(new THREE.ShapeGeometry(shape),mat(STAR_COLORS.get(i),.48));star.rotation.x=-Math.PI/2;star.position.set(p.x,.285,p.z);star.castShadow=true;scene.add(star)}});
return trackMeshes;
}
