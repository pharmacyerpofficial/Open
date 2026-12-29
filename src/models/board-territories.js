export function buildBoardTerritories(args){
const {THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone}=args;
// Home territories and lanes
const basesGroup=[],kingdomGlow=[];
BASES.forEach((arr,p)=>{const cx=p===0||p===3?-4.5:4.5,cz=p===0||p===1?-4.5:4.5;const glowMat=new THREE.MeshBasicMaterial({color:COLORS[p],transparent:true,opacity:.12,side:THREE.DoubleSide});const glowRing=new THREE.Mesh(new THREE.TorusGeometry(3.34,.028,6,96),glowMat);glowRing.rotation.x=Math.PI/2;glowRing.position.set(cx,.455,cz);scene.add(glowRing);kingdomGlow[p]={mesh:glowRing,material:glowMat};box(5.7,.28,5.7,mat(COLORS[p]),cx,.08,cz);box(4.9,.12,4.9,mat(0xe9dfc8,.88),cx,.28,cz);box(4.72,.035,4.72,mat(0xf7f0df,.78),cx,.355,cz);
 // Keep the home pads flush with the board: no miniature castle walls or perimeter rails.
 arr.forEach(([x,y])=>{const v=posCell(x,y);const ring=new THREE.Mesh(new THREE.TorusGeometry(.31,.045,8,24),mat(COLORS[p]));ring.rotation.x=-Math.PI/2;ring.position.set(v.x,.39,v.z);ring.castShadow=true;scene.add(ring);});
});
return {basesGroup,kingdomGlow};
}
