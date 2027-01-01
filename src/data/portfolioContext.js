import {createContext,useContext} from 'react'
import {defaultContent} from './contentModel.js'
export const PortfolioContext=createContext(defaultContent)
export function usePortfolio(){return useContext(PortfolioContext)}
