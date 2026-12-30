import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CLASS_ACCENTS,BLOOM_SETTINGS,surfaceFinish,applySurfaceFinish,bakeAssetHeightGradient,createClassAccentMaterial } from '../src/models/visual-style.js';
import { createShowcaseStage } from '../src/showcase-stage.js';
import { GRAPHICS_PRESETS } from '../src/graphics-quality.js';
test('physical surface families distinguish bare metal, painted armor, cloth and skin',()=>{
 const s=surfaceFinish('Steel_dark'),p=surfaceFinish('TEAM_armor'),c=surfaceFinish('Leather'),o=surfaceFinish('Skin');
 assert.equal(s.metalness,.7);assert.ok(s.roughness<.4);
 assert.ok(p.roughness>.6&&p.metalness<.4);
 assert.ok(c.roughness>.85&&c.metalness===0);assert.ok(o.roughness>.6&&o.metalness===0);
 const material=new THREE.MeshPhysicalMaterial({clearcoat:1,metalness:1});applySurfaceFinish(material,'Skin');assert.equal(material.clearcoat,0);assert.equal(material.metalness,0);
});
test('six distinct signature glows and bounded opt-in cinematic bloom',()=>{
 assert.equal(Object.keys(CLASS_ACCENTS).length,6);assert.equal(new Set(Object.values(CLASS_ACCENTS)).size,6);
 for(const id of Object.keys(CLASS_ACCENTS)){const m=createClassAccentMaterial(THREE,id);assert.equal(m.emissive.getHex(),CLASS_ACCENTS[id]);assert.ok(m.emissiveIntensity>1);}
 assert.ok(BLOOM_SETTINGS.strength>=.3&&BLOOM_SETTINGS.strength<=.4);
 assert.equal(GRAPHICS_PRESETS.performance.bloom,false);assert.equal(GRAPHICS_PRESETS.balanced.bloom,false);assert.equal(GRAPHICS_PRESETS.cinematic.bloom,true);
});
test('shared height gradient is baked once and stays darker near the feet',()=>{
 const root=new THREE.Group(),geom=new THREE.BoxGeometry(1,2,1);
 const values=new Float32Array(geom.attributes.position.count*3).fill(1);geom.setAttribute('color',new THREE.BufferAttribute(values,3));
 root.add(new THREE.Mesh(geom,new THREE.MeshStandardMaterial()));bakeAssetHeightGradient(THREE,root);
 let min=1,max=0;for(let i=0;i<geom.attributes.color.count;i++){min=Math.min(min,geom.attributes.color.getX(i));max=Math.max(max,geom.attributes.color.getX(i));}
 assert.ok(min<.9&&max>.98);const baked=Array.from(values);bakeAssetHeightGradient(THREE,root);assert.deepEqual(Array.from(values),baked);
});
test('one reusable showcase stage updates rune colors and dust without replacing meshes',()=>{
 const scene=new THREE.Scene(),stage=createShowcaseStage(THREE,scene);
 const count=stage.stage.children.length;stage.setClass('dragon');stage.update(1,.38);
 assert.equal(stage.stage.children.length,count);assert.equal(stage.stage.rotation.y,.38);assert.ok(stage.height>0);
});
