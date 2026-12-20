import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const base=process.env.PLACE_URL??'http://127.0.0.1:4173'
const b=await chromium.launch({channel:process.env.PLACE_BROWSER_CHANNEL??'chrome'})
try{
 const page=await b.newPage({viewport:{width:1360,height:860},reducedMotion:'reduce'})
 page.setDefaultTimeout(8000)
 const sent=[]
 page.on('request',req=>{if(req.method()==='POST'&&new URL(req.url()).pathname==='/api/editor-integrity/paste')sent.push(req.postDataJSON())})
 await page.goto(base+'/arena/problems/array-sum')
 await page.getByRole('heading',{name:'Examples',exact:true}).waitFor()
 await page.getByRole('button',{name:'Laptop view',exact:true}).click()
 const codeInput=page.locator('.monaco-editor textarea.inputarea')
 await codeInput.waitFor()
 const model=language=>page.evaluate(key=>window.monaco.editor.getModels().find(m=>m.getLanguageId()==='place-'+key)?.getValue(),language)
 const dispatch=(text)=>codeInput.evaluate((el,value)=>{
   const data=new DataTransfer()
   data.setData('text/plain',value)
   const event=new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true})
   el.dispatchEvent(event)
   return event.defaultPrevented
 },text)
 const examples={
   cpp:'int main(){\n int score=17;\n return score;\n}',
   c:'#include <stdio.h>\nint main(void){puts("hi");return 0;}',
   python:'n=int(input())\nanswer=n+1\nprint(answer)'
 }
 for(const [language,program] of Object.entries(examples)){
   await page.getByLabel('Language',{exact:true}).selectOption(language)
   await page.waitForFunction(key=>window.monaco?.editor.getModels().some(m=>m.getLanguageId()==='place-'+key),language)
   const before=await model(language)
   assert.equal(await dispatch(program),true)
   await page.getByRole('alert').filter({hasText:'Full-program paste blocked.'}).waitFor()
   assert.equal(await model(language),before)
   await page.getByRole('button',{name:'Dismiss paste warning'}).click()
   const snippet=language==='python'?'print(total)':'int total = 17;'
   // The outer capture handler intentionally lets the native editor handle a snippet.
   await codeInput.evaluate((el,value)=>{
     const data=new DataTransfer();data.setData('text/plain',value)
     const allowed=new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true})
     el.dispatchEvent(allowed)
   },snippet)
   assert.equal(await page.getByText('Full-program paste blocked.',{exact:false}).count(),0)
   console.log(language,'program blocked, snippet allowed, existing draft preserved')
 }
 assert.ok(sent.length>0)
 assert.deepEqual(Object.keys(sent[0]).sort(),['characters','language','lines','signal','version'])
 await page.getByLabel('Language',{exact:true}).selectOption('cpp')
 const before=await model('cpp')
 const handled=await page.evaluate(program=>{
   const model=window.monaco.editor.getModels().find(m=>m.getLanguageId()==='place-cpp');
   const editor=window.monaco.editor.getEditors?.().find(e=>e.getModel()===model);
   if(!editor)return false;
   editor.setSelection(model.getFullModelRange());
   editor.trigger('keyboard','paste',{text:program,pasteOnNewLine:false});
   return true;
 },examples.cpp)
 if(handled){
   await page.getByText('Full-program paste blocked.',{exact:false}).waitFor()
   assert.equal(await model('cpp'),before)
   console.log('Monaco internal paste restored the prior draft')
 }
 const textbox=page.getByRole('textbox',{name:'Custom input'})
 if(await textbox.isVisible()){
   const wasPrevented=await textbox.evaluate((el,program)=>{
     const clipboardData=new DataTransfer();clipboardData.setData('text/plain',program)
     const e=new ClipboardEvent('paste',{clipboardData,bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented
   },examples.cpp)
   assert.equal(wasPrevented,false)
 }
 console.log('Paste guard browser flow passed without uploading pasted source.')
}finally{ await b.close() }
