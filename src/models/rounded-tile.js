// Identical board tiles must share geometry so the existing static instancing
// pass can combine them. Transforms and materials remain per tile.
export function createRoundedTileFactory({THREE, IS_MOBILE, scene}) {
  const geometries = new Map();
  return function roundedTile(size,height,radius,material,x,y,z,parent=scene) {
    const key = [size,height,radius].join(':');
    if (!geometries.has(key)) {
      const h = size / 2, rr = Math.min(radius, h * .45), shape = new THREE.Shape();
      shape.moveTo(-h+rr,-h);shape.lineTo(h-rr,-h);shape.quadraticCurveTo(h,-h,h,-h+rr);
      shape.lineTo(h,h-rr);shape.quadraticCurveTo(h,h,h-rr,h);shape.lineTo(-h+rr,h);
      shape.quadraticCurveTo(-h,h,-h,h-rr);shape.lineTo(-h,-h+rr);shape.quadraticCurveTo(-h,-h,-h+rr,-h);
      const geo = new THREE.ExtrudeGeometry(shape,{depth:height,steps:1,bevelEnabled:true,bevelSegments:IS_MOBILE?1:2,bevelSize:.025,bevelThickness:.025,curveSegments:IS_MOBILE?3:5});
      geo.translate(0,0,-height/2);
      geometries.set(key,geo);
    }
    const tile = new THREE.Mesh(geometries.get(key),material);
    tile.rotation.x=-Math.PI/2;tile.position.set(x,y,z);tile.castShadow=true;tile.receiveShadow=true;parent.add(tile);
    return tile;
  };
}
