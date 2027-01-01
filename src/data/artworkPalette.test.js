import test from 'node:test'
import assert from 'node:assert/strict'
import {ART_PALETTES,recolorArtwork} from './artworkPalette.js'
import {makeSeason,PRESETS,normalizeSeasons} from './seasonalModel.js'
import {resolveEffect} from './effectModel.js'

test('recolouring chrome regions preserves alpha, neutral highlights and shadows',()=>{
 const pixels=new Uint8ClampedArray([0,120,255,255,255,0,170,200,255,170,0,127,245,245,245,255,0,0,0,255,7,8,9,0])
 const original=Array.from(pixels)
 recolorArtwork(pixels,['#FF0000','#00FF00','#0000FF'])
 assert.ok(pixels[0]>pixels[2]);assert.ok(pixels[5]>pixels[4]);assert.ok(pixels[10]>pixels[8])
 assert.deepEqual([pixels[3],pixels[7],pixels[11]],[255,200,127])
 assert.deepEqual(Array.from(pixels.slice(12)),original.slice(12))
})
test('custom palette survives normalization without changing fireworks; invalid colours rejected',()=>{
 const s=makeSeason(PRESETS[0],Date.now(),'palette')
 const before=resolveEffect(s,'fireworks')
 for(const {colors} of ART_PALETTES){
  s.effectSettings.year2027={...resolveEffect(s,'year2027'),artVariant:'custom',palettePrimary:colors[0],paletteSecondary:colors[1],paletteTrim:colors[2]}
  const result=normalizeSeasons([s]);assert.deepEqual(result.errors,[])
  assert.equal(result.data[0].effectSettings.year2027.paletteSecondary,colors[1])
  assert.deepEqual(resolveEffect(result.data[0],'fireworks'),before)
 }
 s.effectSettings.year2027.paletteTrim='url(bad)'
 assert.ok(normalizeSeasons([s]).errors.length)
})

test('refined typography defaults have smaller scale and validated customizable colours',async()=>{
 const {typographyArtwork,TYPE_VARIANTS}=await import('./yearTypography.js')
 const s=makeSeason(PRESETS[0],Date.now(),'typography')
 const cfg=resolveEffect(s,'year2027')
 assert.equal(cfg.artVariant,'ribbon')
 assert.equal(cfg.size,260)
 for(const artVariant of TYPE_VARIANTS){
  const data=typographyArtwork({...cfg,artVariant,palettePrimary:'#ABCDEF'})
  const svg=decodeURIComponent(data.split(',').slice(1).join(','))
  assert.equal((svg.match(/<path /g)||[]).length,['script','ribbon'].includes(artVariant)?8:4)
  assert.ok(svg.includes('#ABCDEF'))
  assert.ok(!decodeURIComponent(typographyArtwork({...cfg,paletteTrim:'"><script>'})).includes('<script>'))
  assert.equal(normalizeSeasons([{...s,effectSettings:{year2027:{...cfg,artVariant}}}]).errors.length,0)
 }
})
