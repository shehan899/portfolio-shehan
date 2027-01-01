import {supabase} from '../admin/adminService.js'
import {fetchSeasonSettings} from '../services/seasonSettings.js'
import {normalizeSeasons} from '../data/seasonalModel.js'
export const loadSeasonData=fetchSeasonSettings
export async function applySeasonData(seasons,expectedRevision){
 const checked=normalizeSeasons(seasons)
 if(checked.errors.length)throw new Error(checked.errors[0])
 const result=await supabase.rpc('save_season_settings',{p_settings:checked.data,p_expected:expectedRevision})
 if(result.error)throw new Error(result.error.code==='40001'?'Season settings changed in another tab. Reload before saving.':'Season settings could not be saved. Check database setup and owner access.')
 const verified=await loadSeasonData()
 if(verified.revision!==result.data)throw new Error('Another update occurred after saving. Reload and check current settings.')
 return verified
}
