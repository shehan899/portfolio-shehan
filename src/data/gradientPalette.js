// Shared, bounded palette geometry for vector and raster artwork.
export const GRADIENT_MODES=['auto','solid','linear','radial']
export const GOLD_SCRIPT_PALETTE=['#FFF4A5','#FFD052','#B96C18']
export function gradientSpec(cfg){
 const mode=GRADIENT_MODES.includes(cfg.gradientMode)?cfg.gradientMode:'auto'
 const angle=Number.isFinite(cfg.gradientAngle)?Math.max(0,Math.min(360,cfg.gradientAngle)):115
 const middle=Number.isFinite(cfg.gradientMiddle)?Math.max(10,Math.min(90,cfg.gradientMiddle)):55
 const defaults=cfg.artVariant==='ribbon'?['#61C5FF','#F62FAE','#FFD95E']:cfg.artVariant==='script'?GOLD_SCRIPT_PALETTE:['#FFF6DD','#BCEAFF','#F6C77C']
 const colors=['palettePrimary','paletteSecondary','paletteTrim'].map((k,i)=>typeof cfg[k]==='string'&&/^#[0-9a-f]{6}$/i.test(cfg[k])?cfg[k]:defaults[i])
 // CSS-like angle: 90 degrees travels left to right.
 const a=angle*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a),span=(Math.abs(dx)+Math.abs(dy))/2||.5
 return {mode,angle,middle,colors,dx,dy,span}
}
export function gradientPosition(x,y,spec){
 if(spec.mode==='radial')return Math.min(1,Math.hypot(x-.5,y-.5)*Math.SQRT2)
 if(spec.mode==='solid')return 0
 return Math.min(1,Math.max(0,.5+((x-.5)*spec.dx+(y-.5)*spec.dy)/(2*spec.span)))
}
export function gradientStops(spec){
 const [first,second,third]=spec.colors
 return [[0,first],[spec.middle/100,second],[1,third]]
}
export function cssGradient(cfg){
 const spec=gradientSpec(cfg)
 return spec.mode==='solid'?spec.colors[0]:spec.mode==='radial'?'radial-gradient(circle,'+gradientStops(spec).map(([t,c])=>c+' '+t*100+'%').join(',')+')':'linear-gradient('+spec.angle+'deg,'+gradientStops(spec).map(([t,c])=>c+' '+t*100+'%').join(',')+')'
}
