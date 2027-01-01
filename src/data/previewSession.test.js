import test from 'node:test'
import assert from 'node:assert/strict'
import {createPreviewEnvelope,readPreviewEnvelope,PREVIEW_TTL_MS} from './previewSession.js'
test('draft preview expires and cannot be renewed by a stale envelope',()=>{
 const now=100000,data={name:'Draft'}
 const raw=JSON.stringify(createPreviewEnvelope(data,now))
 assert.deepEqual(readPreviewEnvelope(raw,now),{data,expiresAt:now+PREVIEW_TTL_MS})
 assert.equal(readPreviewEnvelope(raw,now+PREVIEW_TTL_MS),null)
 assert.equal(readPreviewEnvelope(raw,now-1),null)
})
test('malformed, legacy and overlong preview envelopes are ignored',()=>{
 for(const raw of ['bad','null','{"name":"legacy"}',JSON.stringify({version:2,expiresAt:1e12,data:{}}),JSON.stringify({version:2,expiresAt:120000,data:[]})])assert.equal(readPreviewEnvelope(raw,100000),null)
})
