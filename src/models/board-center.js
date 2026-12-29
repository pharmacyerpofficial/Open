export function buildBoardCenter(args){
const {THREE,scene,IS_MOBILE,detailTextures,mat,box,sphere,posCell,TRACK,SAFE,STARTS,COLORS,STAR_COLORS,BASES,LANES,gold,darkstone}=args;
// Center finish platform and four colored wedges.
box(2.9,.3,2.9,darkstone,0,.12,0);box(2.65,.18,2.65,gold,0,.34,0);
const centerColors=COLORS.map(c=>mat(c));const wedges=[[-.67,-.67],[.67,-.67],[.67,.67],[-.67,.67]];
wedges.forEach(([x,z],i)=>box(1.28,.12,1.28,centerColors[i],x,.49,z));
const homeText=sphere(.22,mat(0xfff3c8),0,.65,0);homeText.scale.set(1,.18,1);
}
