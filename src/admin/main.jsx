import React from 'react'
import {createRoot} from 'react-dom/client'
import Admin from './Admin.jsx'
import './admin.css'
const root=createRoot(document.getElementById('root'))
// Defense in depth for static hosting: never render credential fields in an embedded frame.
if(window.top!==window.self){
  root.render(<main className="ad-login"><div className="ad-login-box"><h1>Open admin directly.</h1><p>For your security, the admin panel cannot be used inside an embedded frame.</p><a className="ad-primary" href="./" target="_blank" rel="noopener noreferrer">Open admin in its own tab</a></div></main>)
}else root.render(<Admin/>)
