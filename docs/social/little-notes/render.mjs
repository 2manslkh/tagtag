import {createRequire} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const chrome=createRequire(new URL('../../video/package.json',import.meta.url))('puppeteer-core')
const browser=await chrome.launch({executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-gpu']})
try{
 const page=await browser.newPage()
 const font=readFileSync('../../../Assets/Resources/Tagtag/Fonts/ShadowsIntoLight.ttf').toString('base64')
 await page.setContent('<style>@font-face{font-family:Ink;src:url(data:font/ttf;base64,'+font+')}</style><canvas width="1080"></canvas>')
 await page.evaluate(()=>document.fonts.load('40px Ink').then(f=>{if(!f.length)throw Error('font')}))
 await page.addScriptTag({path:'art.js'})
 const sheets=Array.from({length:12},(_,i)=>i)
 for(const n of sheets){
  const bytes=readFileSync("originals/"+n+".png").toString("base64")
  await page.evaluate(async (n,b)=>{const im=new Image();im.src="data:image/png;base64,"+b;await im.decode();sheets[n]=im},n,bytes)
 }
 const frame=async(id,t)=>Buffer.from(await page.evaluate((i,s)=>draw(i,s),id,t),'base64')
 for(const [id,name,cover] of await page.evaluate(()=>posts.map(([name,time],i)=>[i,name,time]))){
  if(process.argv[2]&&!process.argv.slice(2).some(key=>name.includes(key)))continue
  console.log(name)
  writeFileSync(name+(cover?'-cover':'')+'.png',await frame(id,cover ? (name.startsWith("04-") ? .45 : cover+.62) : 0))
 }
}finally{await browser.close()}
