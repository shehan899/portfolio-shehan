import test from 'node:test'
import assert from 'node:assert/strict'
import {defaultContent,validateContent,safeLink,contentSchema,defaultValue,internationalNumber} from './contentModel.js'
const copy=()=>JSON.parse(JSON.stringify(defaultContent))
test('legacy content gains only the missing WhatsApp field without mutating the record',()=>{
  const legacy=copy()
  legacy.personalInfo.phone='+44 20 7946 0123'
  legacy.projectsData[0].title='Previously saved project'
  delete legacy.personalInfo.whatsapp
  const expected=structuredClone(legacy)
  expected.personalInfo.whatsapp='+94785615213'
  assert.deepEqual(validateContent(legacy,{stored:true}),{data:expected,errors:[]})
  assert.equal(Object.hasOwn(legacy.personalInfo,'whatsapp'),false)
  assert.equal(defaultContent.personalInfo.whatsapp,'+94785615213')
  delete legacy.personalInfo.phone
  assert.equal(internationalNumber(validateContent(legacy).data.personalInfo.phone),'+94785615213')
})
test('legacy free-form phone is retained for editing without creating an invalid link',()=>{
  const c=copy()
  c.personalInfo.phone='office extension 123'
  assert.deepEqual(validateContent(c,{stored:true}),{data:c,errors:[]})
  assert.equal(internationalNumber(c.personalInfo.phone),null)
  assert.match(validateContent(c).errors[0],/phone/)
})
for(const key of ['phone','whatsapp']){
test(key+' normalizes independently and clearing survives a round trip',()=>{
  for(const value of ['+44 (20) 7946-0123','00442079460123','442079460123','','  ']){
    const c=copy()
    c.personalInfo[key]=value
    const result=validateContent(c)
    assert.deepEqual(result.errors,[])
    assert.equal(result.data.personalInfo[key],value.trim()?'+442079460123':'')
    assert.equal(result.data.personalInfo[key==='phone'?'whatsapp':'phone'],'+94785615213')
    assert.deepEqual(validateContent(result.data),result)
  }
})
test('reject invalid '+key+' destinations and query parameters',()=>{
  for(const value of ['0785615213','+0123456789','+123','+1234567890123456','+94abc','+94785615213?text=hi','https://wa.me/94785615213','+94(785615213','+94785615213;123']){
    const c=copy()
    c.personalInfo[key]=value
    assert.match(validateContent(c).errors[0],new RegExp(key,'i'))
  }
})
}
test('existing portfolio content conforms without changing the four existing projects',()=>{assert.equal(validateContent(defaultContent).errors.length,0);assert.equal(defaultContent.projectsData.length,4)})
test('future project and certificate records can be created',()=>{const c=copy();const p=defaultValue(contentSchema.fields.projectsData.item);Object.assign(p,{id:'demo-id',title:'Demo',category:'New category'});c.projectsData.push(p);let cert=defaultValue(contentSchema.fields.educationAndCertifications.fields.certifications.item);cert.title='Demo course';c.educationAndCertifications.certifications.push(cert);assert.deepEqual(validateContent(c).errors,[])})
test('reject duplicate IDs and unsafe links',()=>{const c=copy();c.projectsData[1].id=c.projectsData[0].id;c.personalInfo.socialLinks.github='javascript:alert(1)';assert.ok(validateContent(c).errors.length>=2)})
test('accept current local media and future HTTPS public media',()=>{assert.ok(safeLink('./orbit/shehan.webp',true));assert.ok(safeLink('https://example.supabase.co/storage/v1/object/public/portfolio-media/uploads/a.jpg',true));assert.equal(safeLink('javascript:alert(1)',true),false);assert.equal(safeLink('./../secret',true),false)})
test('reject malformed content rather than crash public site',()=>{const c=copy();c.projectsData=null;c.skillsData.frontendSkills=undefined;assert.ok(validateContent(c).errors.length>=2)})
test('allow new skills beyond the original constellation page size',()=>{const c=copy();c.skillsData.frontendSkills.push('New skill');assert.deepEqual(validateContent(c).errors,[])})
test('rejects unsafe URI schemes, credentials, control characters and encoded traversal',()=>{
 for(const url of ['javascript:alert(1)','data:text/html,test','http://example.com/a','https://user:pass@example.com/a','https://example.com/\nfoo','./%2E%2E/admin/index.html','./%252e%252e/admin/index.html','./orbit/%2Ftest','./orbit/%ZZ','./orbit/%00.png'])assert.equal(safeLink(url,true),false,url)
 assert.equal(safeLink('./orbit/hello%20world.webp',true),true)
 assert.equal(safeLink('https://example.com/project',false),true)
})
test('rejects mailto delimiters and malformed owner email while preserving legitimate addresses',()=>{
 for(const email of ['person?subject=changed@example.com','person%0a@example.com','person@example.com?bcc=x@example.com','person\n@example.com','a..b@example.com']){
  const data=structuredClone(defaultContent);data.personalInfo.email=email
  assert.ok(validateContent(data).errors.some(e=>e.includes('valid public email')),email)
 }
 const data=structuredClone(defaultContent);data.personalInfo.email='name+tag@example.com'
 assert.equal(validateContent(data).errors.length,0)
})

test('legacy published and draft data accept missing custom fields without altering existing values',()=>{
 const c=copy()
 function removeCustom(obj){
  if(obj&&typeof obj==='object'){
   delete obj.customFields
   for(const item of Object.values(obj))removeCustom(item)
  }
 }
 removeCustom(c)
 assert.deepEqual(validateContent(c,{stored:true}),{data:defaultContent,errors:[]})
 assert.deepEqual(validateContent(c),validateContent(defaultContent))
})
test('custom details and social links survive save, preview and reorder while fixed fields remain',()=>{
 const c=copy()
 const field={label:'Languages',type:'text',value:'Sinhala\nEnglish'}
 const link={label:'Behance',type:'link',value:'https://www.behance.net/example'}
 const targets=[c.personalInfo,c.personalInfo.currentEmployment,c.aboutData,c.aboutData.pillars[0],c.skillsData,c.skillsData.designTools[0],c.skillsData.uxSkills[0],c.projectsData[0],c.experienceData[0],c.educationAndCertifications,c.educationAndCertifications.education[0],c.educationAndCertifications.certifications[0],c.educationAndCertifications.achievements[0]].filter(Boolean)
 for(const target of targets)target.customFields=[field,link]
 c.personalInfo.socialLinks.customFields=[link]
 assert.deepEqual(validateContent(c).errors,[])
 const saved=validateContent(c).data
 assert.deepEqual(validateContent(JSON.parse(JSON.stringify(saved)),{stored:true}),{data:saved,errors:[]})
 c.personalInfo.customFields.reverse()
 assert.deepEqual(validateContent(c).data.personalInfo.customFields,[link,field])
 c.personalInfo.customFields=[]
 assert.deepEqual(validateContent(c).data.personalInfo.customFields,[])
 assert.equal(saved.personalInfo.name,defaultContent.personalInfo.name)
 assert.equal(saved.personalInfo.profileImage,defaultContent.personalInfo.profileImage)
 assert.equal(Object.hasOwn(saved.seo,'customFields'),false)
})
test('custom fields reject malformed, duplicate, empty, oversize and unsafe link values',()=>{
 for(const fields of [null,[{label:'',type:'text',value:'x'}],[{label:'x',type:'text',value:''}],[{label:'x',type:'html',value:'<script>'}],[{label:'x',type:'link',value:'javascript:alert(1)'}],[{label:'x',type:'link',value:'#'}],[{label:'x',type:'text',value:'x'.repeat(2001)}],[{label:'x',type:'text',value:'x'},{label:' X ',type:'text',value:'y'}],Array.from({length:21},(_,i)=>({label:'Field '+i,type:'text',value:'x'}))]){
  const c=copy();c.personalInfo.customFields=fields
  assert.ok(validateContent(c).errors.length)
 }
 const c=copy();c.personalInfo.socialLinks.customFields=[{label:'Text',type:'text',value:'invalid'}]
 assert.ok(validateContent(c).errors.length)
})
test('custom text remains literal and unknown internal properties are discarded',()=>{
 const c=copy()
 c.personalInfo.customFields=[{label:'Field',type:'text',value:'<img src=x onerror=alert(1)>',extra:'ignored'}]
 assert.deepEqual(validateContent(c).data.personalInfo.customFields,[{label:'Field',type:'text',value:'<img src=x onerror=alert(1)>'}])
})
