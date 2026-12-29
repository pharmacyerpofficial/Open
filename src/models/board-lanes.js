export function buildBoardLanes(args){
const {THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,roundedTile,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone}=args;
LANES.forEach((lane,p)=>lane.forEach(([x,y],i)=>{const v=posCell(x,y);box(.98,.13,.98,mat(0x596b50),v.x,.10,v.z);roundedTile(.88,.16,.11,mat(COLORS[p],.5,.08),v.x,.22,v.z);box(.66,.035,.66,mat(i===5?0xffe7a0:0xf5f1e5),v.x,.34,v.z);if(i===0){const ring=new THREE.Mesh(new THREE.TorusGeometry(.37,.035,8,24),gold);ring.rotation.x=-Math.PI/2;ring.position.set(v.x,.36,v.z);scene.add(ring)}}));
}
