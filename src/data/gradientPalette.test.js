import test from 'node:test'
import assert from 'node:assert/strict'
import {gradientSpec,gradientPosition,cssGradient} from './gradientPalette.js'
import {recolorGradient} from './artworkPalette.js'
import {makeSeason,PRESETS,normalizeSeasons} from './seasonalModel.js'
import {resolveEffect,normalizeEffectSettings} from './effectModel.js'
import {typographyArtwork} from './yearTypography.js'
test('arbitrary three-colour gradient supports direction, centre stop and radial geometry',()=>{
 const cfg={artVariant:'script',gradientMode:'linear',gradientAngle:90,gradientMiddle:33,palettePrimary:'#FF0000',paletteSecondary:'#00FF00',paletteTrim:'#0000FF'}
 const spec=gradientSpec(cfg);assert.equal(gradientPosition(0,.5,spec),0);assert.equal(gradientPosition(1,.5,spec),1)
 assert.ok(cssGradient(cfg).includes('#00FF00 33%'))
 assert.equal(gradientPosition(.5,.5,gradientSpec({...cfg,gradientMode:'radial'})),0)
 const svg=decodeURIComponent(typographyArtwork(cfg));assert.ok(svg.includes('linearGradient'));assert.ok(svg.includes('#FF0000'))
 assert.ok(decodeURIComponent(typographyArtwork({...cfg,gradientMode:'radial'})).includes('radialGradient'))
 const pixel=new Uint8ClampedArray([0,120,255,255,0,120,255,120,0,120,255,255])
 recolorGradient(pixel,3,1,cfg);assert.ok(pixel[0]>pixel[2]);assert.equal(pixel[7],120);assert.ok(pixel[10]>pixel[8])
})
test('gradient controls are backwards-compatible, validated, and stored independently',()=>{
 const s=makeSeason(PRESETS[0],Date.now(),'script')
 assert.equal(resolveEffect(s,'year2027').artVariant,'ribbon')
 s.effectSettings.year2027={...resolveEffect(s,'year2027'),gradientMode:'radial',gradientAngle:225,gradientMiddle:70}
 assert.deepEqual(normalizeSeasons([s]).errors,[])
 assert.equal(normalizeSeasons([s]).data[0].effectSettings.year2027.gradientMiddle,70)
 for(const patch of [{gradientMode:'url(javascript)'},{gradientAngle:900},{gradientMiddle:0},{palettePrimary:'red;display:none'}])assert.ok(normalizeEffectSettings({year2027:patch},s,s.effects).errors.length)
})
