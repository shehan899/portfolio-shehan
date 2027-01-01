import {createContext,useContext} from 'react'
import {defaultContent} from './contentModel.js'
export const PortfolioContext=createContext(defaultContent)
export const PortfolioPreviewContext=createContext(false)
export function usePortfolioPreview(){return useContext(PortfolioPreviewContext)}
export function usePortfolio(){return useContext(PortfolioContext)}
