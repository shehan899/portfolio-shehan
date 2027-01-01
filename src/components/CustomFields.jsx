import {ArrowUpRight} from 'lucide-react'
import {safeLink} from '../data/contentModel.js'

export function CustomFields({fields}){
  if(!fields?.length)return null
  return <dl className="portfolio-custom-fields">{fields.map((field,i)=><div key={i}>
    <dt>{field.label}</dt><dd>{field.type==='link'&&safeLink(field.value)&&field.value!=='#'?<a href={field.value} target="_blank" rel="noopener noreferrer" aria-label={'Open '+field.label}>Open link <ArrowUpRight size={13} aria-hidden="true"/></a>:field.value}</dd>
  </div>)}</dl>
}

export function CustomSocialLinks({fields}){
  return fields?.filter(f=>f.type==='link'&&f.value!=='#'&&safeLink(f.value)).map((f,i)=><a className="portfolio-custom-social" key={i} href={f.value} target="_blank" rel="noopener noreferrer">{f.label} <ArrowUpRight size={14} aria-hidden="true"/></a>)
}
