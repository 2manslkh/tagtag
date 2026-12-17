// Filename, beat in seconds (zero for stills), lettering, source sheet, cell.
const posts=[
  ["01-retirement",2.2,["me after doing","one productive thing"],0,2],
  ["02-flowers",0,["you deserve","flowers too"],1,0],
  ["04-battery",3.55,["my social battery"],0,0],
  ["05-growing",0,["growing at","my own pace"],1,1],
  ["07-food",1.45,["“i brought you food”"],4,0],
  ["08-seat",0,["i saved you a seat"],1,2],
  ["10-together",2.1,["trying to get","my life together"],4,2],
  ["11-medal",0,["some days, showing up","is enough"],11,2],
  ["13-message",1.35,["you opened","my message"],4,4],
  ["14-disco",1.85,["my brain the second","i try to sleep"],5,0],
  ["15-coffee",2.2,["waiting for my coffee","to kick in"],0,4],
  ["16-rain",2.55,["i can’t stop the rain…"],5,2],
  ["17-laundry",3,["i folded one shirt"],5,4],
  ["18-bubble",3.5,["a tiny breathing break"],11,4],
  ["19-home",2.65,["“text me when","you get home”"],6,2],
  ["20-weekend",1.7,["me leaving work"],6,4],
  ["21-orbit",3.5,["you’re in my orbit"],7,0],
  ["22-snack",3.35,["just one bite"],7,2],
  ["23-wind",2.25,["still going."],7,4],
  ["24-brain",3.65,["opening one more tab"],8,0],
  ["25-moon",3.4,["the moon followed","me home again"],8,2],
  ["26-cancelled",1.8,["when plans get cancelled"],8,4],
  ["27-bean",3.45,["look how far","you’ve come"],9,0],
  ["28-sun",2.45,["a little light for you"],9,2],
  ["29-dance",1.15,["this song found","my last 2% of energy"],9,4],
  ["30-loading",3,["today’s motivation"],10,0],
  ["31-snow",2.15,["making a friend"],10,2],
  ["32-countdown",2.9,["we made it."],10,4],
  ["33-toast",0,["a toast to the little wins"],1,4],
  ["34-map",0,["my favourite place","is next to you"],1,5],
  ["35-soft",0,["it’s okay to land softly"],2,0],
  ["36-receipt",0,["things i did today"],11,0],
  ["37-charger",0,["you recharge me"],2,2],
  ["38-blanket",0,["permission to hibernate"],2,3],
  ["39-tote",0,["emotional baggage"],2,4],
  ["40-party",0,["proud of you for doing","the scary thing"],2,5],
  ["41-books",0,["you can turn the page","when you’re ready"],3,0],
  ["42-cocoa",0,["i made yours extra warm"],11,1],
  ["43-sticker",0,["a gold star for surviving","that group chat"],3,2],
  ["44-pause",0,["rest is part of the trip"],3,3],
  ["45-jar",0,["little moments","i’m keeping"],3,4],
  ["46-tomorrow",0,["see you next year"],3,5]
]

const sheets=[]
const canvas=document.querySelector('canvas')
const c=canvas.getContext('2d')
const lines={
  1:'retired.',4:'please allow 3–5 business days',7:'on my way!',10:'almost.',13:'it was a hug.',
  14:'doors open at 2:03 am',15:'oh. there it is.',16:'but i can walk you home.',17:'the chair has more.',
  18:'breathe out…',19:'home safe.',20:'see you monday!',21:'even from here.',22:'i left you some.',
  23:'one tiny step counts.',24:'which one is playing music?',25:'she waited for me.',26:'oh noooo',
  27:'remember that little seed?',28:'there you are.',29:'encore?',30:'still loading…',31:'hi, friend.',
  32:'i’m glad you’re here.'
}
function lettering(str,y,size,r=0){
 c.save()
 c.translate(540,y)
 c.rotate(r)
 c.font=size+'px Ink'
 c.textAlign='center'
 c.lineJoin='round'
 c.strokeStyle=c.fillStyle='#191715'
 c.lineWidth=size*.028
 c.strokeText(str,0,0,930)
 c.fillText(str,0,0,930)
 c.restore()
}

// Use whole illustrated poses as animation cels. Never reconstruct individual limbs.
function cel(sheet,index,y){
 const image=sheets[sheet]
 const row=Math.floor(index/2)
 const split=sheet===4&&row===2?462:sheet===3&&row===1?476:512
 const left=index%2?split:0
 const width=index%2?1024-split:split
 const scale=820/Math.max(width,512)
 c.drawImage(image,left,row*512,width,512,540-width*scale/2,y-256*scale,width*scale,512*scale)
}
function accents(id,t,after){
 const rain=id===16 || (id===28&&!after)
 const flakes=id===31
 const sleepy=[1,4,25,30].includes(id)&&after
 const quiet=[18,21,27,28].includes(id)
 for(let j=0;j<10;j++){
  const u=(t*(rain?5:quiet?1:2)/7+j*.313)%1
  const x=(j%2?1:-1)*(426+44*Math.sin(j+u*6.28))
  const y=(rain||flakes?u:1-u)*670-335
  c.save()
  c.translate(540+x,992+y)
  c.globalAlpha=Math.sin(Math.PI*u)**2
  c.fillStyle=rain||flakes?'#81bffe':['#ffc528','#ff92a5','#85bee5'][j%3]
  if(sleepy){
   c.font='44px Ink'
   c.fillStyle='#24201e'
   c.fillText('z',0,0)
  }else if(quiet||flakes||!after){
   c.beginPath()
   c.arc(0,0,quiet?8:6,0,Math.PI*2)
   c.fill()
  }else{
   c.rotate(rain?.18:u*8+j)
   c.fillRect(-5,-17,10,34)
  }
  c.restore()
 }
}
function draw(index,t){
 const [name,beat,title,sheet,start]=posts[index]
 const id=parseInt(name,10)
 const after=beat && t>=beat && t<6.7
 const second=title.length===2
 canvas.height=beat?1920:1350
 c.fillStyle='white'
 c.fillRect(0,0,1080,canvas.height)
 c.imageSmoothingQuality='high'
 const offset=beat?290:0
 lettering(title[0],offset+(second?163:211),second?81:86,-.027)
 if(second)lettering(title[1],offset+264,84,.014)
 if(id===22&&!after)cel(11,3,offset+704)
 else cel(sheet,start+Number(after),offset+704)
 if(beat){
  accents(id,t,after)
  const text=after?lines[id]:id===18?'breathe in…':id===32?String(3-Math.floor(t/.97)):''
  if(text){
   const dt=after?t-beat:0
   const n=Math.ceil(text.length*Math.min(1,dt/.49))
   lettering(after?text.slice(0,n):text,1498,60,-.015)
  }
 }
 lettering('@tagtag__co',beat?1572:1260,31,-.018)
 return canvas.toDataURL().split(',')[1]
}
