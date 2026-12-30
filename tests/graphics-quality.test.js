import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GRAPHICS_PRESETS, resolveGraphicsPreset } from '../src/graphics-quality.js';
import { createSkyHDR } from '../src/arena-graphics.js';
test('mobile defaults to safe performance mode; desktop defaults to balanced',()=>{
  assert.equal(resolveGraphicsPreset(null,true),'performance');
  assert.equal(resolveGraphicsPreset('invalid',false),'balanced');
});
test('cinematic is opt in and falls back when float render targets are unavailable',()=>{
  assert.equal(resolveGraphicsPreset('cinematic',true,true),'cinematic');
  assert.equal(resolveGraphicsPreset('cinematic',true,false),'balanced');
  assert.equal(resolveGraphicsPreset('performance',false,false),'performance');
  assert.equal(GRAPHICS_PRESETS.performance.particles,0);
  assert.equal(GRAPHICS_PRESETS.balanced.ao,false);
  assert.equal(GRAPHICS_PRESETS.cinematic.reflection,true);
});
test('procedural HDR sky contains linear radiance above 1 and no invalid values',()=>{
  const map=createSkyHDR(THREE);
  assert.equal(map.type,THREE.HalfFloatType);
  assert.equal(map.mapping,THREE.EquirectangularReflectionMapping);
  assert.equal(map.colorSpace,THREE.LinearSRGBColorSpace);
  let peak=0,min=Infinity;
  for(const channel of map.image.data){const v=THREE.DataUtils.fromHalfFloat(channel);assert.ok(Number.isFinite(v));peak=Math.max(peak,v);min=Math.min(min,v);}
  assert.ok(peak>4);assert.ok(min>=0);map.dispose();
});

import { createMaterialSystem } from '../src/models/materials.js';
test('procedural maps contain actual opaque pixels, correct color space, and detailed values',()=>{
  const previous=globalThis.window;globalThis.window={};
  try{
    const {groundMaps,detailTextures,fabricTextures}=createMaterialSystem({THREE,renderer:{capabilities:{getMaxAnisotropy:()=>4}},IS_MOBILE:true});
    for(const maps of [[groundMaps.colorMap,groundMaps.normalMap,groundMaps.roughnessMap,groundMaps.aoMap],...Object.values(detailTextures),fabricTextures]){
      assert.equal(maps[0].colorSpace,THREE.SRGBColorSpace);
      for(const map of maps.slice(1))assert.equal(map.colorSpace,THREE.NoColorSpace);
      for(const map of maps){assert.ok(map.isDataTexture);const data=map.image.data,reds=new Set();for(let i=0;i<data.length;i+=4){reds.add(data[i]);assert.equal(data[i+3],255);}assert.ok(reds.size>1,'texture must contain surface detail');}
    }
  }finally{globalThis.window=previous;}
});
