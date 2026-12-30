const {chromium}=require('C:/Users/littl/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader']});
try{
const p=await b.newPage({viewport:{width:1440,height:900},ignoreHTTPSErrors:true});
p.on('pageerror',e=>console.log('error',e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,150))});p.on('requestfailed',r=>console.log(r.url().slice(0,120),r.failure()));
await p.goto('http://127.0.0.1:8162/#cow');await p.waitForSelector('#loading',{state:'detached',timeout:20000});await p.waitForTimeout(3500);
console.log(await p.evaluate(()=>['fps','tris','calls'].map(id=>document.getElementById(id).textContent)));
await p.screenshot({path:'check.png'});
}finally{await b.close()}})()
