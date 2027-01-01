import {gradientSpec,gradientStops,GOLD_SCRIPT_PALETTE} from './gradientPalette.js'
import {RIBBON_OUTLINES,RIBBON_PALETTE} from './ribbonArtwork.js'
// Outlines derived from the existing bundled Instrument and Space Grotesk fonts.
export const TYPE_GLYPHS={"elegant":["M43.03 357.3V334.42Q78.33 305.33 102.02 283.43Q125.72 261.53 139.94 244.54Q154.16 227.54 160.2 213.32Q166.25 199.1 166.25 185.38Q166.25 165.11 154.16 153.67Q142.06 142.23 120.82 142.23Q98.92 142.23 85.52 154.65Q72.12 167.07 69.17 190.28H41.06Q44.33 158.25 65.74 138.47Q87.15 118.7 122.78 118.7Q155.79 118.7 175.4 136.35Q195.01 154.0 195.01 184.72Q195.01 201.39 188.64 218.06Q182.27 234.73 167.72 253.04Q153.18 271.34 129.48 293.4Q105.78 315.46 70.81 343.25L64.6 333.77H198.94V357.3Z","M360.0 360.57Q332.22 360.57 311.46 345.05Q290.71 329.52 279.1 301.9Q267.5 274.28 267.5 238.65Q267.5 203.03 278.94 176.06Q290.38 149.1 311.3 133.9Q332.22 118.7 360.0 118.7Q387.78 118.7 408.54 133.9Q429.29 149.1 440.9 176.06Q452.5 203.03 452.5 238.65Q452.5 274.61 440.9 302.06Q429.29 329.52 408.54 345.05Q387.78 360.57 360.0 360.57ZM360.0 337.04Q379.94 337.04 393.99 325.11Q408.05 313.18 415.57 291.11Q423.08 269.05 423.08 238.33Q423.08 207.93 415.73 186.36Q408.37 164.78 394.32 153.51Q380.27 142.23 360.0 142.23Q339.73 142.23 325.68 153.67Q311.63 165.11 304.27 186.52Q296.92 207.93 296.92 238.33Q296.92 269.05 304.43 291.28Q311.95 313.5 326.01 325.27Q340.06 337.04 360.0 337.04Z","M523.03 357.3V334.42Q558.33 305.33 582.02 283.43Q605.72 261.53 619.94 244.54Q634.16 227.54 640.2 213.32Q646.25 199.1 646.25 185.38Q646.25 165.11 634.16 153.67Q622.06 142.23 600.82 142.23Q578.92 142.23 565.52 154.65Q552.12 167.07 549.17 190.28H521.06Q524.33 158.25 545.74 138.47Q567.15 118.7 602.78 118.7Q635.79 118.7 655.4 136.35Q675.01 154.0 675.01 184.72Q675.01 201.39 668.64 218.06Q662.27 234.73 647.72 253.04Q633.18 271.34 609.48 293.4Q585.78 315.46 550.81 343.25L544.6 333.77H678.94V357.3Z","M806.33 357.3Q810.91 301.74 832.32 247.32Q853.73 192.89 896.55 136.02L898.18 145.5H760.57V121.97H919.43V141.58Q893.28 179.82 876.12 215.45Q858.96 251.07 849.48 285.88Q840.0 320.69 837.39 357.3Z"],"minimal":["M30.22 367.5V342.47Q30.22 315.26 40.01 299.49Q49.81 283.71 67.4 274.27Q85.0 264.84 108.94 257.59L127.07 251.78Q144.85 246.34 158.45 238.54Q172.05 230.75 179.67 218.41Q187.29 206.08 187.29 187.22V185.76Q187.29 159.28 168.97 144.05Q150.65 128.81 122.36 128.81Q92.25 128.81 73.02 144.96Q53.8 161.1 53.8 194.11V198.82H32.03V194.11Q32.03 166.54 43.64 147.5Q55.25 128.45 75.75 118.48Q96.24 108.5 122.36 108.5Q148.48 108.5 168.25 118.11Q188.01 127.73 198.9 144.96Q209.78 162.19 209.78 185.04V188.3Q209.78 212.97 200.17 228.75Q190.55 244.53 173.14 254.5Q155.73 264.48 132.15 272.1L114.01 277.54Q94.43 283.71 80.82 290.42Q67.22 297.13 59.97 308.19Q52.71 319.25 52.71 338.84V347.19H207.6V367.5Z","M360.0 372.58Q317.2 372.58 292.35 346.64Q267.5 320.71 267.5 269.56V211.52Q267.5 160.37 292.35 134.44Q317.2 108.5 360.0 108.5Q402.8 108.5 427.65 134.44Q452.5 160.37 452.5 211.52V269.56Q452.5 320.71 427.65 346.64Q402.8 372.58 360.0 372.58ZM360.0 352.26Q394.82 352.26 412.42 330.68Q430.01 309.1 430.01 271.01V210.07Q430.01 171.98 412.42 150.4Q394.82 128.81 360.0 128.81Q325.18 128.81 307.58 150.4Q289.99 171.98 289.99 210.07V271.01Q289.99 309.1 307.58 330.68Q325.18 352.26 360.0 352.26Z","M510.22 367.5V342.47Q510.22 315.26 520.01 299.49Q529.81 283.71 547.4 274.27Q565.0 264.84 588.94 257.59L607.07 251.78Q624.85 246.34 638.45 238.54Q652.05 230.75 659.67 218.41Q667.29 206.08 667.29 187.22V185.76Q667.29 159.28 648.97 144.05Q630.65 128.81 602.36 128.81Q572.25 128.81 553.02 144.96Q533.8 161.1 533.8 194.11V198.82H512.03V194.11Q512.03 166.54 523.64 147.5Q535.25 128.45 555.75 118.48Q576.24 108.5 602.36 108.5Q628.48 108.5 648.25 118.11Q668.01 127.73 678.9 144.96Q689.78 162.19 689.78 185.04V188.3Q689.78 212.97 680.17 228.75Q670.55 244.53 653.14 254.5Q635.73 264.48 612.15 272.1L594.01 277.54Q574.43 283.71 560.82 290.42Q547.22 297.13 539.97 308.19Q532.71 319.25 532.71 338.84V347.19H687.6V367.5Z","M794.84 367.5V358.79Q794.84 346.46 797.01 338.3Q799.19 330.14 805.36 318.53L906.56 137.16V133.89H749.5V113.58H930.5V140.06L824.58 330.14Q820.59 337.39 818.96 343.38Q817.33 349.36 817.33 358.79V367.5Z"]}

// Original flowing calligraphic numerals, drawn as closed vector contours.
// The offset edge treatment below gives the continuous strokes a subtle metallic depth.
const scriptTwo='M26 183 C31 138 64 93 116 81 C162 70 206 93 211 136 C218 184 171 235 120 283 L62 342 C102 337 150 349 179 339 C195 334 203 324 213 307 L220 310 C209 344 206 378 180 381 L26 381 Q8 381 14 364 C64 308 111 254 150 203 C177 169 188 134 166 111 C145 89 103 101 80 131 C64 152 63 172 72 188 C53 191 37 193 26 183 Z'
const scriptZero='M364 79 C422 68 456 101 454 159 C450 239 409 354 343 380 C285 403 251 369 254 314 C259 223 303 94 364 79 Z M373 101 C342 101 314 159 294 230 C274 300 276 351 302 362 C334 377 371 324 403 248 C433 173 438 118 414 103 C404 96 388 95 373 101 Z'
const scriptSeven='M753 113 C773 84 802 83 840 89 L922 99 Q943 101 950 83 L957 88 C949 124 925 157 901 186 C861 235 833 294 827 343 Q823 366 831 380 L785 380 Q775 363 781 341 C803 252 865 184 910 127 C878 131 836 119 797 119 Q770 119 757 139 L746 133 Z'
const scriptPaths=[scriptTwo,scriptZero,scriptTwo,scriptSeven]
TYPE_GLYPHS.script=scriptPaths
TYPE_GLYPHS.ribbon=RIBBON_OUTLINES

export const TYPE_VARIANTS=['ribbon','script','elegant','minimal']
export const TYPE_PALETTES=[
 {name:'Celebration ribbon',colors:RIBBON_PALETTE},
 {name:'Signature gold',colors:GOLD_SCRIPT_PALETTE},
 {name:'Champagne & ice',colors:['#FFF6DD','#BCEAFF','#F6C77C']},
 {name:'Moonlit silver',colors:['#F6F9FF','#C4DDF5','#BCCBD9']},
 {name:'Rose champagne',colors:['#FFF1E4','#F6BDD0','#EABC8D']},
 {name:'Aurora pearl',colors:['#F3FFFC','#A8E8DC','#A9C6FF']},
 {name:'Classic ivory',colors:['#FFFFF4','#F4E8CC','#E3BF77']},
 {name:'Midnight blue',colors:['#EDF9FF','#89BCF6','#BBD7FB']},
]
export function typographyArtwork(cfg){
 const variant=TYPE_VARIANTS.includes(cfg.artVariant)?cfg.artVariant:'elegant'
 const spec=gradientSpec(cfg),[primary,,trim]=spec.colors
 const ribbon=variant==='ribbon',script=variant==='script'||ribbon
 const digits=TYPE_GLYPHS[variant].map((d,i)=>'<path d="'+d+'"'+(variant==='script'&&i===2?' transform="translate(480 0)"':'')+'/>').join('')
 const stops=gradientStops(spec).map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join('')
 const extent=spec.span
 const x1=.5-spec.dx*extent,y1=.5-spec.dy*extent,x2=.5+spec.dx*extent,y2=.5+spec.dy*extent
 const gradient=spec.mode==='radial'?'<radialGradient id="metal" gradientUnits="userSpaceOnUse" cx="480" cy="239.5" r="538">'+stops+'</radialGradient>':
  '<linearGradient id="metal" gradientUnits="userSpaceOnUse" x1="'+(x1*960).toFixed(2)+'" y1="'+(y1*479).toFixed(2)+'" x2="'+(x2*960).toFixed(2)+'" y2="'+(y2*479).toFixed(2)+'">'+stops+'</linearGradient>'
 const fill=spec.mode==='solid'?primary:'url(#metal)'
 const edge=script?'<g transform="translate(2.5 7)" fill="'+(ribbon?fill:trim)+'" stroke="#221006" stroke-opacity=".42" stroke-width="1.2" fill-rule="'+(ribbon?'nonzero':'evenodd')+'">'+digits+'</g>':''
 const bevel=script?'<filter id="bevel" x="-8%" y="-8%" width="116%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="2.3" result="soft"/><feSpecularLighting in="soft" surfaceScale="5" specularConstant=".85" specularExponent="24" lighting-color="#fff4dd" result="light"><feDistantLight azimuth="225" elevation="48"/></feSpecularLighting><feComposite in="light" in2="SourceAlpha" operator="in" result="lit"/><feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k1="0" k2="1" k3=".58" k4="0"/></filter>':''
 const top='<g '+(script?'filter="url(#bevel)" ':'')+'fill="'+fill+'" stroke="'+(ribbon?fill:script?primary:trim)+'" stroke-opacity="'+(script?.60:.50)+'" stroke-width="'+(ribbon?.8:script?1.8:.8)+'" stroke-linejoin="round" fill-rule="'+(ribbon?'nonzero':'evenodd')+'">'+digits+'</g>'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="960" height="479" viewBox="0 0 960 479"><defs>'+gradient+bevel+'</defs>'+edge+top+'</svg>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
