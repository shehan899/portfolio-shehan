import {useEffect,useState} from 'react'
import vibrant from '../assets/seasonal/year-2027-vibrant.webp'
import gold from '../assets/seasonal/year-2027.webp'
import {recolorArtwork} from '../data/artworkPalette.js'
import {TYPE_VARIANTS,typographyArtwork} from '../data/yearTypography.js'
const cache=new Map()
export function useArtworkSource(cfg,enabled=true){
 const {artVariant,palettePrimary,paletteSecondary,paletteTrim}=cfg
 const key=enabled&&artVariant==='custom'?[palettePrimary,paletteSecondary,paletteTrim].join('|'):''
 const [rendered,setRendered]=useState(null)
 useEffect(()=>{
  if(!key)return
  if(cache.has(key))return
  let cancelled=false
  const img=new Image()
  img.onload=()=>{
   if(cancelled)return
   try{
    const canvas=document.createElement('canvas')
    canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    if(!ctx)return
    ctx.drawImage(img,0,0)
    const data=ctx.getImageData(0,0,canvas.width,canvas.height)
    recolorArtwork(data.data,key.split('|'))
    ctx.putImageData(data,0,0)
    const src=canvas.toDataURL('image/png')
    if(cache.size>=6)cache.delete(cache.keys().next().value)
    cache.set(key,src)
    setRendered({key,src})
   }catch{/* The original asset remains available if recolouring is unsupported. */}
  }
  img.src=vibrant
  return()=>{cancelled=true;img.onload=null}
 },[key])
 if(enabled&&TYPE_VARIANTS.includes(artVariant))return typographyArtwork(cfg)
 return (key&&(cache.get(key)||(rendered?.key===key&&rendered.src)))||(artVariant==='gold'?gold:vibrant)
}
