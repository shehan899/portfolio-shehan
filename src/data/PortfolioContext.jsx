import {useEffect,useState} from 'react'
import {PortfolioContext,PortfolioPreviewContext} from './portfolioContext.js'
import {initialContent,fetchPublished,cachePublished,previewKey} from '../services/portfolioContent.js'
export function PortfolioProvider({children}){
  const [initial]=useState(initialContent)
  const [data,setData]=useState(initial.data)
  useEffect(()=>{
    if(!initial.preview)return
    const timer=setTimeout(()=>{try{sessionStorage.removeItem(previewKey)}catch{/* unavailable */}const url=new URL(location.href);url.searchParams.delete('adminPreview');location.replace(url.href)},Math.max(0,initial.expiresAt-Date.now()))
    return ()=>clearTimeout(timer)
  },[initial.preview,initial.expiresAt])
  useEffect(()=>{
    if(initial.preview)return
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),5000)
    fetchPublished(controller.signal).then(next=>{
      if(next&&!controller.signal.aborted){cachePublished(next);setData(next)}
    }).catch(()=>{}).finally(()=>clearTimeout(timeout))
    return ()=>{clearTimeout(timeout);controller.abort()}
  },[initial.preview])
  useEffect(()=>{
    const quick=/\/quick(?:\/|$)/.test(location.pathname)
    const title=quick?data.personalInfo.brandName+' | Quick Portfolio':data.seo.title
    document.title=title+(initial.preview?' [Draft preview]':'')
    for(const [selector,value] of [
      ['meta[name="description"]',data.seo.description],['meta[name="title"]',title],
      ['meta[property="og:title"]',title],['meta[property="og:description"]',data.seo.description],
      ['meta[name="twitter:title"]',title],['meta[name="twitter:description"]',data.seo.description],
      ['meta[property="og:image"]',data.seo.image],['meta[name="twitter:image"]',data.seo.image]
    ])if(value)document.querySelector(selector)?.setAttribute('content',value)
    if(initial.preview){document.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,nofollow')}
  },[data.seo,data.personalInfo.brandName,initial.preview])
  return <PortfolioPreviewContext.Provider value={initial.preview}><PortfolioContext.Provider value={data}>{children}</PortfolioContext.Provider></PortfolioPreviewContext.Provider>
}
