import { cloneSculptedModel } from './sculpted-assets.js';
// Original storybook island geometry. Everything decorative lives outside
// the 15×15 playable grid; the board coordinates and token heights stay exact.
export const ISLAND_HALF = 10.25;
export const PLAYFIELD_HALF = 7.5;
const CORNER = 2.25;
const hash = (n) => { const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x); };
export function roundedSquare(x,z,half=ISLAND_HALF,corner=CORNER){
  const inner=half-corner,dx=Math.max(0,Math.abs(x)-inner),dz=Math.max(0,Math.abs(z)-inner);
  const len=Math.hypot(dx,dz);
  if(len<=corner)return [x,z];
  return [Math.sign(x)*(inner+dx/len*corner),Math.sign(z)*(inner+dz/len*corner)];
}
export function bakeShade(THREE,geometry,contrast=.38){
  const n=geometry.getAttribute('normal'),p=geometry.getAttribute('position'),color=new Float32Array(n.count*3);
  for(let i=0;i<n.count;i++){
    const key=Math.max(0,n.getX(i)*-.43+n.getY(i)*.80+n.getZ(i)*.42);
    const rim=Math.max(0,n.getX(i)*.8-n.getZ(i)*.6);
    const base=1-contrast+contrast*key+.045*rim;
    color[i*3]=base;color[i*3+1]=base*.99;color[i*3+2]=Math.min(1,base+.025*(1-key));
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(color,3));return geometry;
}
function addMesh(THREE,parent,geo,material,x=0,y=0,z=0){
  const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
// Island upper face has a small number of grid vertices for baked grass tones.
// UVs cover the island exactly so the PBR maps tile at a controlled scale.
export function createIslandSurface(THREE){
  const g=new THREE.PlaneGeometry(ISLAND_HALF*2,ISLAND_HALF*2,32,32);
  g.rotateX(-Math.PI/2);const pos=g.attributes.position,colors=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
    const [x,z]=roundedSquare(pos.getX(i),pos.getZ(i));pos.setXYZ(i,x,0,z);
    const t=.88+.065*Math.sin(x*.7+z*.55)+.055*Math.cos(z*.8-x*.42)+.035*hash(i);
    colors[i*3]=Math.min(1,t+0.025);colors[i*3+1]=Math.min(1,t+.04);colors[i*3+2]=Math.max(.73,t-.04);
  }
  g.setAttribute('color',new THREE.BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function outline(segments=64){
  const points=[];
  for(let i=0;i<segments;i++){
    const a=i/segments*2*Math.PI,x=Math.cos(a),z=Math.sin(a),m=Math.max(Math.abs(x),Math.abs(z));
    points.push(roundedSquare(x/m*ISLAND_HALF,z/m*ISLAND_HALF));
  }
  return points;
}
// Layered, chipped sandstone cliff with a leafy turf lip, carved as one
// indexed mesh. Hand-painted vertex colors work even on Android safe mode.
export function createCliffGeometry(THREE){
  const rim=outline(),rows=[
    {scale:1,y:-.34,color:0x5a8039},
    {scale:1.005,y:-.55,color:0x47632e},
    {scale:.995,y:-.72,color:0x97734b},
    {scale:.965,y:-1.02,color:0xb88a59},
    {scale:.94,y:-1.28,color:0x775b48},
    {scale:.91,y:-1.7,color:0x665449},
    {scale:.87,y:-1.86,color:0x3c4540}
  ],vertices=[],col=[],uv=[],indices=[],c=new THREE.Color();
  for(let r=0;r<rows.length;r++)for(let i=0;i<=rim.length;i++){
    const j=i%rim.length,row=rows[r],p=rim[j],variation=r<2?0:(hash(j)*.5-.25);
    vertices.push(p[0]*row.scale+variation,row.y+(r>1?variation*.4:0),p[1]*row.scale+variation);
    c.setHex(row.color).multiplyScalar(.72+.21*hash(j*3+r)+.12*Math.sin(j*.6));
    col.push(c.r,c.g,c.b);uv.push(i/rim.length,r/(rows.length-1));
    if(r<rows.length-1&&i<rim.length){const a=r*(rim.length+1)+i,b=a+rim.length+1;indices.push(a,a+1,b,a+1,b+1,b);}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function crestTexture(THREE){
  const size=64,px=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4,u=(x+.5)/size,v=(y+.5)/size,edge=Math.min(u,1-u,v,1-v);
    const fold=.8+.16*Math.cos(u*Math.PI*5)+.035*Math.sin(v*26);
    const diamond=Math.abs(u-.5)*1.05+Math.abs(v-.48)<.22;
    const border=edge<.045||Math.abs(edge-.09)<.012;
    const t=diamond||border?1:fold*.71;
    px[i]=Math.round(255*t);px[i+1]=Math.round(250*t);px[i+2]=Math.round(228*t);px[i+3]=255;
  }
  const tex=new THREE.DataTexture(px,size,size);tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;return tex;
}
function bannerGeometry(THREE){
  const g=new THREE.PlaneGeometry(.57,.9,8,10);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,.05*Math.sin(x*13+y*2)*(.6-y));if(y<-.30)p.setY(i,y+.12*Math.abs(x)/.285);}
  g.computeVertexNormals();return bakeShade(THREE,g,.17);
}
function batch(THREE,parent,geo,material,transforms){
  const inst=new THREE.InstancedMesh(geo,material,transforms.length),o=new THREE.Object3D();
  transforms.forEach((v,i)=>{o.position.set(...v.pos);o.rotation.set(...(v.rot??[0,0,0]));o.scale.set(...(v.scale??[1,1,1]));o.updateMatrix();inst.setMatrixAt(i,o.matrix);if(v.color!==undefined)inst.setColorAt(i,new THREE.Color(v.color));});
  inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;inst.computeBoundingSphere();parent.add(inst);return inst;
}
// Stone structures, banners, flowers, grass and hand-placed shoreline
// accents use repeated geometry and only a handful of instanced draws.
export function buildKingdomDressing({THREE,scene,COLORS,sculptedAssets,detailTextures}){
  const root=new THREE.Group();root.name='kingdom-dressing';scene.add(root);
  const geo={
    plinth:bakeShade(THREE,new THREE.CylinderGeometry(.56,.72,.21,10)),
    tower:bakeShade(THREE,new THREE.CylinderGeometry(.43,.57,1.0,12)),
    cornice:bakeShade(THREE,new THREE.CylinderGeometry(.57,.49,.14,12)),
    stone:bakeShade(THREE,new THREE.BoxGeometry(.23,.25,.21)),
    roof:bakeShade(THREE,new THREE.ConeGeometry(.56,.68,12)),
    orb:bakeShade(THREE,new THREE.SphereGeometry(.085,10,7)),
    pole:bakeShade(THREE,new THREE.CylinderGeometry(.021,.027,.64,7)),
    window:bakeShade(THREE,new THREE.BoxGeometry(.16,.28,.045)),
    rock:bakeShade(THREE,new THREE.DodecahedronGeometry(1,0)),
    flower:bakeShade(THREE,new THREE.IcosahedronGeometry(.075,0)),
    blade:bakeShade(THREE,new THREE.ConeGeometry(.045,.22,4)),
    flag:bannerGeometry(THREE)
  };
  const unlit=(color,map)=>new THREE.MeshBasicMaterial({color,vertexColors:true,...(map?{map}:{}),side:THREE.DoubleSide});
  const pale=unlit(0xd3b993),roofMat=unlit(0xffffff),wood=unlit(0x845733),metal=unlit(0xffd781),black=unlit(0x473c43),rockMat=unlit(0xffffff),plant=unlit(0xffffff),cloth=unlit(0xffffff,crestTexture(THREE));
  const buckets={plinth:[],tower:[],cornice:[],stone:[],roof:[],orb:[],pole:[],window:[],rock:[],flower:[],blade:[],flag:[]};
  for(let k=0;k<4;k++){
    const sx=k===0||k===3?-1:1,sz=k<2?-1:1,col=COLORS[k],x=sx*8.48,z=sz*8.48;
    const inward=Math.atan2(-sx,-sz);
    if(sculptedAssets?.keep){
      const keep=cloneSculptedModel({THREE,template:sculptedAssets.keep,color:col,detailTextures});
      keep.name='sculpted-keep-'+k;keep.position.set(sx*8.63,-.42,sz*8.63);keep.rotation.y=inward;keep.scale.setScalar(1.0);root.add(keep);
    }else{
    buckets.plinth.push({pos:[x,-.22,z]});buckets.tower.push({pos:[x,.37,z]});
    buckets.cornice.push({pos:[x,.92,z]},{pos:[x,.1,z]});
    // Visible masonry cap and colored conical roof, not a solid obstructing wall.
    for(let a=0;a<6;a++){const t=a*Math.PI/3;buckets.stone.push({pos:[x+Math.sin(t)*.43,1.03,z+Math.cos(t)*.43],rot:[0,t,0]});}
    buckets.roof.push({pos:[x,1.22,z],color:col});
    buckets.orb.push({pos:[x,1.61,z]});
    // Two little arched-looking windows oriented toward the arena.
    for(const a of [inward,inward+Math.PI*.5])buckets.window.push({pos:[x+Math.sin(a)*.45,.49,z+Math.cos(a)*.45],rot:[0,a,0]});
    const fx=x-sx*.83,fz=z-sz*.36;
    buckets.pole.push({pos:[fx,.39,fz],scale:[1,2.1,1]});buckets.orb.push({pos:[fx,1.09,fz],scale:[.75,.75,.75]});
    buckets.flag.push({pos:[fx,.59,fz+sz*.03],rot:[0,inward,0],color:col});
    }
    // Worn sandstone blocks and flowers surround each stronghold.
    for(let i=0;i<11;i++){
      const a=i*2.399,r=.74+hash(k*30+i)*.72,rx=x+Math.cos(a)*r,rz=z+Math.sin(a)*r;
      if(Math.abs(rx)<7.68&&Math.abs(rz)<7.68||Math.abs(rx)>9.65||Math.abs(rz)>9.65)continue;
      const h=.11+.16*hash(i+k*14);
      buckets.rock.push({pos:[rx,-.37+h*.3,rz],rot:[.3,a,.2],scale:[h*1.8,h,h*1.4],color:i%3?0xa9a19a:0x777c67});
    }
  }
  // Small grass tufts and wildflower patches are outside all movement tiles.
  for(let i=0;i<220;i++){
    const a=i*2.399,r=8.0+hash(i*4)*1.9,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(Math.abs(x)<7.65&&Math.abs(z)<7.65||Math.abs(z-8.35)<.85&&Math.abs(x)<5.5)continue;
    const s=.6+hash(i*7)*.9;
    buckets.blade.push({pos:[x,-.28,z],rot:[.12,a,.26],scale:[s,s,s],color:i%3===0?0xd1b75a:i%3===1?0x719d43:0x487f38});
    if(i%6===0)buckets.flower.push({pos:[x,-.16,z],scale:[s,s,s],color:[0xf7d078,0xf7f2d6,0xdd8da1][i%3]});
  }
  const mats={plinth:pale,tower:pale,cornice:pale,stone:pale,roof:roofMat,orb:metal,pole:wood,window:black,rock:rockMat,flower:plant,blade:plant,flag:cloth};
  for(const key of Object.keys(buckets))if(buckets[key].length)batch(THREE,root,geo[key],mats[key],buckets[key]);
  return root;
}
