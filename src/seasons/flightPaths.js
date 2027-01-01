// Responsive 2D motion paths: artwork has dimensional shading, while the
// flight trajectory runs cheaply on the compositor with an SVG light trail.
export function flightPath(route,w,h,position='middle',sprite=200){
 const off=sprite+40, cx=w*.53
 const cy=h*(position==='top'?.29:position==='bottom'?.67:.44)
 const r=Math.min(w,h)*.24
 const entry=`M ${-off} ${cy+r*.3}`,exit=`C ${w*.75} ${cy+r*.5} ${w*.92} ${cy-r*.3} ${w+off} ${cy-r*.7}`
 if(route==='reveal')return `M ${cx} ${cy} L ${cx+1} ${cy}`
 if(route==='reverse')return `M ${w+off} ${cy} C ${w*.75} ${cy-r*.2} ${w*.25} ${cy+r*.2} ${-off} ${cy}`
 if(route==='float')return `M ${w*.16} ${cy+r*.13} C ${w*.21} ${cy-r*.4} ${w*.25} ${cy-r*.3} ${w*.27} ${cy} S ${w*.31} ${cy+r*.3} ${w*.22} ${cy+r*.13}`
 if(route==='wave')return `${entry} C ${w*.12} ${cy-r*.9} ${w*.28} ${cy+r*.9} ${w*.45} ${cy} S ${w*.82} ${cy-r*.65} ${w+off} ${cy}`
 // Ghost crosses the display in a smooth, shallow floating motion,
 // rather than turning back on itself to draw a symbol.
 if(route==='drift'){
  const a=Math.min(h*.065,w*.075,48)
  return `M ${-off} ${cy+a*.4} C ${w*.04} ${cy-a*1.4} ${w*.17} ${cy-a*1.4} ${w*.28} ${cy}
 C ${w*.39} ${cy+a*1.5} ${w*.47} ${cy+a*1.5} ${w*.58} ${cy}
 C ${w*.69} ${cy-a*1.5} ${w*.77} ${cy-a*1.5} ${w*.88} ${cy}
 C ${w*.99} ${cy+a*1.2} ${w+off*.5} ${cy+a*.8} ${w+off} ${cy+a*.25}`
 }
 if(route==='orbit')return `${entry} C ${w*.12} ${cy-r} ${cx-r} ${cy-r} ${cx} ${cy-r}
 C ${cx+r*1.35} ${cy-r} ${cx+r*1.35} ${cy+r} ${cx} ${cy+r}
 C ${cx-r*1.35} ${cy+r} ${cx-r*1.35} ${cy-r} ${cx} ${cy-r} ${exit}`
 if(route==='heart'){
  const y=cy+r*.86
  return `${entry} C ${w*.12} ${cy-r*.25} ${cx-r*.55} ${y} ${cx} ${y}
 C ${cx-r*1.55} ${cy-r*.05} ${cx-r*1.03} ${cy-r*1.08} ${cx-r*.48} ${cy-r*.74}
 C ${cx-r*.21} ${cy-r*.75} ${cx-r*.05} ${cy-r*.48} ${cx} ${cy-r*.22}
 C ${cx+r*.05} ${cy-r*.48} ${cx+r*.21} ${cy-r*.75} ${cx+r*.48} ${cy-r*.74}
 C ${cx+r*1.03} ${cy-r*1.08} ${cx+r*1.55} ${cy-r*.05} ${cx} ${y} ${exit}`
 }
 return `${entry} C ${w*.2} ${cy-r*.35} ${w*.72} ${cy+r*.1} ${w+off} ${cy-r*.3}`
}
