import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import {PortfolioProvider} from '../data/PortfolioContext.jsx'
import QuickPortfolio from './QuickPortfolio.jsx'
import './quick.css'
createRoot(document.getElementById('root')).render(<StrictMode><PortfolioProvider><QuickPortfolio/></PortfolioProvider></StrictMode>)
