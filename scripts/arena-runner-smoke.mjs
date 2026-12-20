import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const base=process.env.BASE_URL??'http://127.0.0.1:4173';
const source={
  cpp:'#include <iostream>\nint main(){int n; long long sum=0,x; std::cin>>n; while(n-- && std::cin>>x)sum+=x; std::cout<<sum<<"\\n";}',
  c:'#include <stdio.h>\nint main(void){int n; long long sum=0,x; if(scanf("%d",&n)!=1)return 1; while(n-- && scanf("%lld",&x)==1)sum+=x; printf("%lld\\n",sum); return 0;}',
};
const browser=await chromium.launch({channel:'chrome'});
const url=base+'/arena/problems/array-sum';
try{
  for(const language of ['cpp','c']){
    const context=await browser.newContext();
    await context.addInitScript(({language,code})=>{
      if(!localStorage.getItem('place-ai:draft:array-sum'))localStorage.setItem('place-ai:draft:array-sum',JSON.stringify({[language]:code}));
    },{language,code:source[language]});
    const page=await context.newPage();
    const runs=[];
    page.on('request',req=>{
      if(req.method()==='POST'&&req.url().endsWith('/api/submissions'))runs.push(req.postDataJSON());
    });
    await page.goto(url);
    await page.getByRole('button',{name:'Laptop view',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('.runner-status')?.dataset.ready==='true',{},{timeout:30000});
    const run=page.getByRole('button',{name:'Run in Docker',exact:true});
    const verdict=page.getByRole('region',{name:'Verdict'});
    const actual=()=>verdict.locator('pre').first().innerText();
    await page.getByRole('combobox',{name:'Language',exact:true}).selectOption(language);
    async function execute(label,success,pattern){
      const start=performance.now();
      await run.click();
      await verdict.locator('.verdict-tag').filter({hasText:success}).waitFor({timeout:72000});
      assert.match(await actual(),pattern,label);
      console.log(language,label,Math.round(performance.now()-start)+' ms',JSON.stringify(await actual()));
    }
    await execute('cold sample','Run complete',/^15\s*$/);
    await verdict.getByText('Matches this example.').waitFor();
    await execute('warm sample','Run complete',/^15\s*$/);
    if(language==='cpp'){
      const edit=async code=>{
        const monaco=page.locator('.monaco-editor').first();
        await monaco.locator('.view-lines').click();
        await page.keyboard.press(process.platform==='darwin'?'Meta+A':'Control+A');
        await page.keyboard.insertText(code);
      };
      await page.getByRole('button',{name:'Custom input',exact:true}).click();
      await page.getByRole('textbox',{name:'Custom input',exact:true}).fill('3\n10 -2 7');
      await execute('custom source input','Run complete',/^15\s*$/);
      assert.equal(await verdict.getByText('Expected output',{exact:true}).count(),0);
      await page.getByRole('button',{name:'Sample',exact:true}).click();
      await edit('#include <cstdio>\nint main(){puts("7");}');
      await execute('incorrect sample','Run complete',/^7\s*$/);
      await verdict.getByText(/Different from the example/).waitFor();
      await edit('int main(){ syntax error }');
      await execute('compile error','Compile Error',/error:/i);
      await edit('int main(){return 17;}');
      await execute('runtime failure','Runtime Error',/code 17/);
      await edit('int main(){volatile int a=0;while(true){a=1;}}');
      await execute('timeout','Time Limit Exceeded',/time limit/i);
      await page.reload();
      await page.getByRole('button',{name:'Laptop view',exact:true}).click();
      await page.waitForFunction(()=>window.monaco?.editor?.getModels().at(-1)?.getValue().includes('while(true)'));
      await execute('saved draft after reload','Time Limit Exceeded',/2000 ms time limit/i);
    }
    assert.ok(runs.length >= 2,'Run should post custom input to the Docker judge');
    assert.ok(runs.every(item=>item.slug==='array-sum'&&item.language===language&&typeof item.customInput==='string'));
    if(language==='cpp')assert.ok(runs.some(item=>item.customInput==='3\n10 -2 7'));
    console.log(language,'server-side Docker runs',runs.length);
    await context.close();
  }
}finally{await browser.close();}
