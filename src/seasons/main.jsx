import {createRoot} from 'react-dom/client'
import SeasonStudio from './SeasonStudio.jsx'
import '../admin/admin.css'
import './studio.css'
const root=createRoot(document.getElementById('root'))
if(window.top!==window.self)root.render(<main className="ad-login"><div className="ad-login-box"><h1>Open Seasonal FX directly.</h1><p>For your security, the owner dashboard cannot open inside an embedded frame.</p><a className="ad-primary" href="./" target="_blank" rel="noopener noreferrer">Open dashboard</a></div></main>)
else root.render(<SeasonStudio/>)
