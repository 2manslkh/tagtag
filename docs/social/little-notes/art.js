// Each composition is drawn at 2x. Local origin is Taggi's belly.
const posts=[
 ['01-retirement',3.6,'me after doing','one productive thing'],
 ['02-flowers',0,'you deserve','flowers too'],
 ['04-battery',1.1,'my social battery'],
 ['05-growing',0,'growing at','my own pace'],
 ['07-food',1.82,'“i brought you food”'],
 ['08-seat',0,'i saved you a seat'],
 ['10-together',2.14,'trying to get','my life together'],
 ['11-medal',0,'some days, showing up','is enough'],
 ['13-message',3.5,'you opened','my message'],
 ['14-disco',4.4,'my brain the second','i try to sleep']
]
const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
const K='#191715',W='#fff',Y='#ffda51',P='#ff9f9a',G='#a4d6aa',B='#b6dafa',L='#dbc8fa'
const {sin,cos,PI}=Math, tau=PI*2
function at(x,y,fn,r=0,s=1,h=s){
 c.save();c.translate(x,y);c.rotate(r);c.scale(s,h);fn();c.restore()
}
function paint(p,color,w){
 if(color){c.fillStyle=color;c.fill(p)}
 if(w){c.lineWidth=w;c.strokeStyle=K;c.stroke(p)}
}
function path(d,f=W,w=5){paint(new Path2D(d),f,w)}
function line(d,w=3){path(d,null,w)}
function oval(x,y,a,b=a,f=K,w=0,r=0){
 const p=new Path2D();p.ellipse(x,y,a,b,r,0,tau);paint(p,f,w)
}
function box(x,y,a,b,r,f=W,w=4){
 const p=new Path2D();p.roundRect(x,y,a,b,r);paint(p,f,w)
}
function label(str,x,y,size=40,r=0,bold=1.3){
 at(x,y,()=>{
 c.font=size+'px Ink';c.textAlign='center';c.fillStyle=c.strokeStyle=K;c.lineWidth=bold
 c.strokeText(str,0,0,478);c.fillText(str,0,0,478)
 },r)
}
function heart(x,y,s=1,r=0,f=Y){
 at(x,y,()=>path('M0 18 C-43 -8 -13 -30 0 -10 C13 -31 41 -10 0 18Z',f,3.4),r,s)
}
function star(x,y,s=1,r=0,f=Y){
 at(x,y,()=>path('M-7 -9 Q0 -35 8 -10 Q36 -10 15 5 Q23 31 0 16 Q-26 30 -15 4 Q-35 -12 -7 -9Z',f,3.3),r,s)
}
function shine(x,y,s=1){
 at(x,y,()=>path('M0 -16 Q1 -2 11 0 Q1 1 0 16 Q-2 1 -11 0 Q-1 -2 0 -16Z',Y,2.2),0,s)
}
function ground(w=107,y=124){
 oval(0,y,w,7,'#f3efea');line('M-'+w+' '+y+'q60 -2 '+(w*2)+' 0',2)
}
function face(sleep=false){
 at(-12,-81,()=>{
 if(sleep)line('M-21 -5q6 9 13 0 M7 -5q6 9 13 0',3.8)
 else {oval(-14,-4,4.3);oval(14,-4,4.3)}
 oval(0,7,3.6,4)
 },.19)
}
// Open shoulder seams let the arms turn without rigid joints.
function arm(x,y,r,len=75,fat=18){
 at(x,y,()=>path('M-17 0 Q-22 '+len+' 0 '+len+' Q22 '+len+' 17 0',W,5),r,fat/18,1)
}
function tag({sleep=false,wave=0,pose='sit',ear=0,stride=0,restArm=true}={}){
 if(pose==='run'){
  for(const side of [-1,1])at(0,39,()=>path('M-22 -8 Q-27 44 -23 90 C-23 114 36 108 41 90 Q46 74 16 73 L24 0'),side*stride)
 }
 path('M-64 -20 C-55 -47 -63 -80 -39 -108 C-20 -137 37 '+(-234+ear)+' 72 '+(-211+ear)+' Q98 '+(-197+ear)+' 25 -124 C75 -160 123 '+(-185+ear)+' 136 '+(-160+ear)+' C151 '+(-126+ear)+' 34 -90 41 -55 C45 -24 77 3 71 45 '+(pose==='stand'||pose==='wave'||pose==='flowers'?
 'Q69 61 83 86 C121 123 58 131 39 118 Q22 110 17 83 Q-3 73 -22 85 Q-31 124 -73 122 C-113 121 -108 99 -79 84 Q-70 57 -77 34':
 'C68 91 25 99 -35 88 Q-108 77 -64 -20')+'Z')
 face(sleep)
 if(pose==='sit'){
  oval(-66,79,30,50,W,5,-.58);oval(3,82,32,47,W,5,-.36)
  if(restArm)arm(48,-14,.38,71)
 }
 if(pose==='wave'||pose==='stand'||pose==='run'){
  arm(-58,-37,2.28+wave,91);arm(55,-27,pose==='wave'?-1.88:-1.04,77)
 }
}
function ease(a,b,t){let v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)}
function draw(i,t){
 const [,cover,title,second]=posts[i]
 canvas.height=cover?1920:1350
 c.scale(2,2);c.lineCap=c.lineJoin='round';c.fillStyle=W;c.fillRect(0,0,540,960)
 c.translate(270,cover?558:421)
 label(title,0,second?-311:-294,second?41:44,-.029)
 if(second)label(second,0,-264,43,.013)
 const a=t*tau/7
 scenes[i](t,a)
 label('@tagtag__co',0,cover?192:206,16,-.02,.5)
 return canvas.toDataURL().split(',')[1]
}
function flowers(){
 ground();at(18,7,()=>tag({pose:'flowers'}),0,.96)
 at(-81,4,()=>{
 path('M-68 -18 L65 -23 L18 88 L-10 91Z','#fff1cc',4)
 line('M-68 -18L13 51L65 -23 M-11 64L23 62')
 path('M-48 -24 Q-94 -29 -90 -65 Q-53 -58 -48 -24 M36 -20 Q45 -70 75 -66 Q75 -34 36 -20',G,3)
 for(const [x,y,s,f] of [[-28,-66,.91,Y],[20,-58,1,W],[-53,-29,.86,W],[41,-21,.87,Y],[-6,-21,1.12,Y]]){
 at(x,y,()=>{
 for(let j=0;j<7;j++)at(0,0,()=>oval(0,-16,10,14,f,2.5),j*tau/7)
 oval(0,0,10,10,f===Y?'#f6a43c':Y,2.6)
 },.1,s)}
 path('M4 62 C-46 28 -34 95 4 62 C45 25 44 93 4 62Z',P,3)
 line('M4 62l-15 26 M4 62l19 20')
 },-.27)
 oval(-112,21,21,15,W,4.8,.58);arm(64,-17,1.13,120)
 heart(-138,-138,.85,-.23);shine(161,-82);shine(143,-58,.5)
}
function growing(){
 ground();at(-28,0,()=>tag({restArm:false}))
 path('M-10 -142 Q-53 -172 -47 -222',null,4)
 path('M-45 -208 Q-99 -205 -101 -240 Q-53 -242 -45 -208 M-47 -219 Q-44 -258 -6 -250 Q-6 -224 -47 -219',G,3.8)
 at(139,-139,()=>{
 path('M-29 -8L-96 -51L-102 -37L-26 22 M29 -22C90 -69 90 40 28 16',B,4)
 box(-34,-33,69,66,12,B);heart(0,0,.65)
 },-.42)
 path('M17 -11Q26 -68 97 -128 C113 -148 134 -127 121 -103 Q59 -21 50 4',W,5)
 for(let j=0;j<5;j++)oval(55-24*j,-163-27*j+3*j*j,3.2,6,'#7cb6eb',0,-1+.35*j)
 shine(-130,-188,.8);shine(171,-165)
}
function seat(){
 for(let x of [-149,140])box(x,20,14,109,4)
 for(let y of [-63,-26,20])box(-179,y,358,33,7,'#fff1cf')
 at(-86,-20,()=>tag(),-.04,.62)
 oval(-72,39,19,29,W,3.4,-.4);oval(-124,37,18,30,W,3.4,-.6)
 heart(88,-10,.84,.14);star(79,-185,1.3,.17);shine(132,-144);shine(31,-212,.6)
 line('M-185 129l74 1 M123 130l55 -2 M162 127q3 -14 12 -16 M-172 129l-6 -9',2)
}
function medal(){
 ground();tag({sleep:true})
 path('M-51 -60L-11 22L27 -49L42 -39L4 38L-21 38L-64 -41Z',B,4)
 oval(-9,36,35,35,Y,4);oval(-9,36,27,27,'#ffea94',2)
 star(-9,34,.8);oval(-50,34,16,20,W,4.7,-.56);oval(28,37,16,21,W,4.7,.55)
 shine(-117,-63);shine(-142,-42,.56);shine(117,4)
}
function bed(sleep,phase){
 at(-76,14,()=>{
 box(-96,-58,171,105,32,'#fff7da')
 at(1,14,()=>tag({sleep}),-.38,.67)
 })
 box(-194,47,385,68,27,W)
 path('M-89 114 Q-101 -4 -52 -13 Q-5 -23 66 14 Q170 4 184 62 L184 116Z',B,4)
 for(let j=0;j<4;j++)star(-50+j*62,48+15*(j%2),.65,j-.5,W)
 box(-208,-43,22,178,11);box(180,16,22,120,11)
 if(sleep)for(let j=0;j<3;j++)label('z',-169+j*18,-86-j*24+4*sin(phase+j),21+j*5,.24)
}
function retirement(t,a){
 const p=ease(1.65,2.24,t)-ease(6.35,7,t)
 ground()
 if(p<1)at(0,124,()=>at(0,-124,()=>tag({pose:'stand',wave:.3*sin(5*a)})),0,1-p)
 if(p)at(0,124,()=>at(0,-124,()=>bed(true,a*3)),0,p)
 at(-97,-187,()=>{
 box(-41,-26,194,60,10,'#fff7db',3)
 box(-27,-11,29,29,5,W,3)
 label('one email',75,14,27)
 const v=ease(.63,.95,t)-ease(6.25,6.65,t)
 if(v)at(-12,4,()=>path('M-16 -3L-4 10L23 -23',null,6),0,v)
 },-.05)
}
function battery(t,a){
 const p=ease(1.85,3.6,t)-ease(5.86,6.94,t)
 ground(112+p*70)
 at(0,124,()=>at(0,-124,()=>tag({pose:'wave',ear:7*sin(8*a),wave:.55*sin(10*a)})),0,1+.68*p,1-.92*p)

 at(-126,-159,()=>{
 box(-53,-25,106,49,9);box(53,-9,7,17,3,K)
 for(let j=0;j<4;j++)if(j===0||j<4-t*.99||t>6+j*.23)box(-46+j*24,-18,19,35,4,j===0&&t>3&&t<6?P:G,0)
 },-.11)
}
function food(t,a){
 const p=ease(1,1.45,t)-ease(6.1,6.8,t)
 const x= t<1.45?0:t<5.6?((t-1.45)*180+370)%740-370:0
 if(!p)ground()
 if(p<1)at(0,0,()=>tag({sleep:t<.75}),0,1-p)
 if(p)at(x,7*sin(a*12),()=>{
 for(let j=0;j<4;j++)line('M-112 '+(j*32-93)+'h-'+(40+18*sin(13*a+j)),3)
 tag({pose:'run',stride:1.33*sin(7*a),wave:.48*cos(7*a),ear:17*sin(7*a)})
 heart(101,-117,.8+.18*sin(8*a))
 },.22,p)
 at(-131,-185+6*sin(3*a),()=>{
 path('M-42 3Q-36 54 0 52Q33 51 42 3Z',P,4)
 for(let j=-1;j<=1;j++)line('M'+j*17+' -31q-11 11 0 20t0 15')
 line('M3 2l30 -46 M15 3l29 -39',4)
 })
}
function together(t,a){
 ground();at(0,5,()=>tag({pose:'wave',wave:.36*sin(4*a),ear:6*sin(4*a)}),0,.88)
 for(let j=0;j<5;j++){
 const u=(t/7+j/5)%1
 const y=u<.68?-78-121*sin(PI*u/.68):u<.83?-78+188*((u-.68)/.15)**2:110-188*((u-.83)/.17)**2
 star(u<.68?-150*cos(PI*u/.68):150*cos(PI*(u-.68)/.32),y,.86,2*tau*u)
 }
 shine(-181,-128);shine(188,43)
}
function message(t,a){
 tag({pose:'wave',wave:.12*sin(a*5)})
 const p=ease(.9,1.45,t)-ease(6,6.7,t)
 at(0,56,()=>{
 box(-119,-56,238,132,6,'#fff5d1')
 path('M-118 -54L0 '+(34-181*p)+'L118 -54Z','#ffe79b',4)
 if(p)for(let j=0;j<13;j++){
 const u=(t*.45+j*.077)%1
 at(0,0,()=>heart((j%2?1:-1)*(85+80*sin(j))*sin(u*2)+25*sin(a*4+j),-52-240*u,(.48+.65*sin(u*PI)),.44*sin(j+a),[Y,P,L][j%3]),0,p)
 }
 path('M-119 -53L0 16L119 -53V74H-119Z','#fff7d7',4)
 line('M-117 73L-33 -4 M119 74L32 -2')
 heart(0,14,1.29,0,P)
 },.04*sin(3*a))
}
function disco(t,a){
 const p=ease(1.55,1.9,t)-ease(6.3,6.85,t)
 bed(t>.5&&t<6.6,a*3)
 if(p)at(36,-163,()=>{
 for(let j=0;j<10;j++)at(0,0,()=>path('M-6 -53L-16 -115L16 -115L6 -53Z',[B,Y,P,L][j%4],0),j*tau/10+a*2)
 oval(0,0,52,52,L,4)
 c.save();c.clip(new Path2D('M-51 0A51 51 0 1 1 51 0A51 51 0 1 1 -51 0'))
 for(let j=-3;j<=3;j++)for(let k=-4;k<=3;k++)box(k*18+(t*36)%18,j*17,18,17,1,[P,B,L,W,Y][(k+j+10)%5],1.5)
 c.restore()
 shine(-38,-32,1.3);shine(37,25)
 for(let j of [-1,1])at(130*j,12+10*sin(10*a),()=>{oval(0,0,10,7,K,0,-.3);line('M8 0V-34l17 8',5)},.3*j)
 },0,p*(.93+.06*sin(12*a)))
}
const scenes=[retirement,flowers,battery,growing,food,seat,together,medal,message,disco]
// Supporting cast and everyday objects
function add(name,cover,title,scene){
 posts.push([name,cover,...title.split('|')]);scenes.push(scene)
}
function cloud(x,y,f=W,s=1){
 at(x,y,()=>path('M-47 21 C-89 21 -81 -26 -49 -19 C-35 -58 18 -55 28 -22 Q58 -36 62 -9 C91 -1 80 25 53 22 Z',f,3.6),0,s)
}
function cup(x,y,s=1,r=0,f=Y){
 at(x,y,()=>{
 oval(39,-5,22,26,f,0);oval(39,-5,13,16,W,0);oval(39,-5,22,26,null,3);oval(39,-5,13,16,null,3)
 path('M-41 -35 Q-44 42 -13 42 L13 42 Q43 42 41 -35Z',f,4)
 oval(0,-35,41,8,'#996237',3);heart(0,2,.73,0,W)
 },r,s)
}
function buddy(x,y,s=.5,r=0,pose='sit',sleep=false,ear=0){
 at(x,y,()=>tag({pose,sleep,ear,wave:.01*ear}),r,s)
}
function note(x,y,s=1,f='#fff1b4'){
 at(x,y,()=>{path('M-58 -53L60 -58L56 32L29 56L-54 57Z',f,4)
 path('M56 32L29 56L29 31Z',W,3);heart(-4,-4,1.27,-.07,P)},-.09,s)
}
function moon(x,y,s=1){
 at(x,y,()=>path('M17 -64 C-85 -64 -76 76 22 60 Q63 52 70 9 Q-10 45 17 -64Z',Y,4),0,s)
}
function sprig(x,y,s=1,r=0){
 at(x,y,()=>{
 line('M0 0q-18 -45 2 -84',4)
 path('M-6 -49 Q-50 -40 -53 -85 Q-16 -84 -6 -49 M-4 -67Q-5 -111 45 -106 Q37 -68 -4 -67',G,3)
 },r,s)
}
function sun(x,y,s=1,r=0){
 at(x,y,()=>{oval(0,0,39,39,Y,3.6)
 for(let j=0;j<10;j++)at(0,0,()=>line('M0 -50v-12',4),j*tau/10+r)
 oval(-13,0,3);oval(13,0,3);line('M-5 6q5 7 10 0',2.5)},0,s)
}
function flower(x,y,s=1,r=0,f=W){
 at(x,y,()=>{for(let j=0;j<6;j++)at(0,0,()=>oval(0,-21,13,18,f,3),j*tau/6)
 oval(0,0,15,15,Y,3)},r,s)
}
function breeze(a){
 for(let j=0;j<4;j++)at(178*sin(a+j*1.5),-165+31*cos(2*a+j*3),()=>path('M0 0Q-27 -25 0 -37Q19 -22 0 0Z',G,2.7),2*a+j,.55)
}
add('15-coffee',3.2,'waiting for my coffee|to kick in',(t,a)=>{
 ground();const p=ease(2,2.35,t)-ease(4.85,5.3,t)
 at(0,-p*(58+37*sin(a*9)),()=>buddy(0,21,.8,.09*p*sin(12*a),p>.5?'wave':'sit',p<.5,10*sin(12*a)))
 cup(-124,95,.7);for(let j=0;j<2;j++)line('M'+(-132+j*18)+' 55q'+(14*sin(4*a+j))+' -10 0 -28',2)
 for(let j of [-1,1])shine(j*137,-76+17*sin(a*9),.15+p)
})
add('16-rain',3.4,'i can’t stop the rain…',(t,a)=>{
 ground(159);buddy(-76,47,.59,0,'sit',true)
 const x=285-204*(ease(.5,2.6,t)-ease(5.25,7,t))
 buddy(x,53,.55,-.2,'sit',false,7*sin(4*a))
 at(x-118,-70,()=>{
 line('M0 -85V41q0 24 19 11',4)
 path('M-136 0 Q-126 -79 0 -80 Q116 -81 136 0 Q97 -22 65 0 Q27 -19 0 0 Q-35 -22 -64 0 Q-99 -23 -136 0Z',Y,4)
 line('M-64 0Q-65 -46 0 -80Q64 -50 65 0',3)
 })
 cloud(-96,-217,B,1.15)
 for(let j=0;j<11;j++){
 const y=-190+((j*71+t*170)%238),u=-166+j*14
 if(y< -149||x-243>u)oval(u,y,2.4,7,'#79b2e0',0,.15)
 }
 if(x<130)heart(63,-142,1+.09*sin(5*a),.2,P)
})
add('17-laundry',3.6,'i folded one shirt',(t,a)=>{
 ground(181);buddy(94,45,.64,.15,'stand',false,6*sin(4*a))
 const n=1+Math.round(8*(ease(.8,3,t)-ease(5,6.9,t)))
 for(let j=0;j<n;j++)at(-71+6*sin(j),99-j*28,()=>{
 box(-79,-16,158,32,15,[P,Y,B,G][j%4]);line('M-60 1h36',2)
 },.05*sin(3*a+j))
 if(n>5)label('oh.',157,-117,33,-.12)
})
add('18-bubble',3.5,'a tiny breathing break',(t,a)=>{
 ground();buddy(0,34,.7,0,'sit',true,5*sin(a))
 const s=(1-cos(a))/2
 at(-25,-24,()=>{oval(0,0,91+88*s,91+88*s,'#c2e9ff55',3)
 oval(-49-44*s,-56-44*s,6,16,W,0,.7)})
 label(t<3.5?'in…':'out…',157,-147,31)
 shine(144,6,1.2-s);shine(-155,-176,.5+s)
})
add('19-home',3.2,'“text me when|you get home”',(t,a)=>{
 const v=ease(1,2.7,t)-ease(5.6,7,t)
 box(-107,-96,214,208,4,'#fff7e2')
 path('M-142 -88L0 -197L141 -88Z',P)
 box(-69,-72,138,184,5)
 buddy(0,47,.5,0,'wave',false,11*sin(6*a))
 at(-68,-71,()=>{box(0,0,136,180,3,B);oval(112,97,6)},0,1-.96*v,1)
 if(v)heart(-124,-140,v*(1+.12*sin(5*a)),-.33)
 ground(148,116)
})
add('20-weekend',1.26,'me leaving work',(t,a)=>{
 let x=(t/7*2+.1)%1*770-385
 ground(196)
 at(x,10-45*Math.abs(sin(a*6)),()=>{
 tag({pose:'run',stride:1.2*sin(a*6),ear:15*sin(a*12)})
 box(93,15,87,57,7,'#efc69b');line('M117 15V0h31v15 M95 35h83',4)
 },.12,.83)
 for(let j=0;j<3;j++)line('M'+(x-119)+' '+(12+j*23)+'h-62',3)
})
add('21-orbit',3.2,'you’re in my orbit',(t,a)=>{
 const x=166*cos(a),y=74*sin(a)-42
 oval(0,-42,166,74,null,1.8)
 const little=()=>{buddy(x,y,.28,.2*sin(a*4));heart(x-28,y-36,.54)}
 if(sin(a)<0)little()
 buddy(0,6,.88,-.12*sin(a), 'wave',false,8*sin(5*a))
 if(sin(a)>=0)little()
 star(-151,-173,.6,a);shine(132,96)
})
add('22-snack',3.3,'just one bite',(t,a)=>{
 ground();buddy(57,21,.8,.12,'sit',false,6*cos(5*a))
 at(-90,-42,()=>{
 oval(0,0,89,89,'#f2c487',5)
 for(let j=0;j<12;j++)oval(sin(j*2.4)*(j*5+10),cos(j*2.4)*(j*5+10),6,7,'#80583a')
 const n=Math.floor(5*(ease(.45,3.6,t)-ease(5.4,7,t)))
 for(let j=0;j<n;j++)oval(75-16*j,-58+11*j,46,46,W)
 for(let j=0;j<n;j++)oval(12*j,100+sin(j*9)*23,4,4,'#a86538')
 },.07*sin(a*6))
})
add('23-wind',2.14,'still going.',(t,a)=>{
 ground(149);at(0,15,()=>tag({pose:"run",stride:.86*sin(a*4),ear:19*sin(5*a)}),-.21,.83)
 breeze(a)
 for(let j=0;j<4;j++)line('M'+(480*((t*3/7+j/4)%1)-240)+' '+(j*68-157)+'q38 -6 63 0',2.5)
})
add('24-brain',1.92,'opening one more tab',(t,a)=>{
 buddy(-48,-17,.85,.1,'sit',false,5*sin(4*a))
 box(-164,96,285,16,7)
 for(let j=0;j<1+Math.round(9*(ease(.65,3.8,t)-ease(5.25,7,t)));j++){
 at(38+sin(j*4)*56,48-j*24,()=>{
 box(-79,-51,158,102,8,[W,'#fff6d1','#e3f1ff'][j%3]);line('M-78 -29H78')
 for(let k=0;k<3;k++)oval(-66+11*k,-40,3)
 label(['???','oops','snacks','help'][j%4],0,16,29)
 },.06*sin(j*5+a*4))
 }
})
add('25-moon',3,'the moon followed|me home again',(t,a)=>{
 const x=93*sin(a)
 buddy(x,51,.56,.1*sin(6*a),'stand',false,8*cos(6*a))
 moon(91*sin(a-.55),-149,.82);star(-136,-121,.54,a);shine(149,-160)
 ground(177)
})
add('26-cancelled',4,'when plans get cancelled',(t,a)=>{
 const v=ease(1.52,1.85,t)-ease(5.9,6.8,t)
 buddy(6,8-60*v*Math.abs(sin(6*a)),.83,.18*v*sin(a*6),v>.5?'wave':'sit',false,11*sin(a*6))
 if(v)for(let j=0;j<22;j++){
 const y=-216+((t*96+13*j)%336)
 oval(Math.sign(j%2-.5)*(112+j*3+12*sin(j+a*6)),y,4,9,[B,P,Y,G][j%4],0,j+a*6)
 }
 at(-142,-109,()=>{box(-32,-58,64,116,10);line('M-10 -49H10');label('sorry!',0,6,21);oval(0,46,4)},-.22)
 ground()
})
add('27-bean',3.4,'look how far|you’ve come',(t,a)=>{
 const s=.14+.86*(ease(.6,3.5,t)-ease(5.7,7,t))
 buddy(89,29,.73,-.28,'sit',false,7*sin(a*4))
 sprig(-90,24,s*1.62,.12*sin(3*a))
 flower(-90+25*s*sin(3*a),24-150*s,s,a,Y)
 path('M-148 18H-32L-50 114H-130Z','#ffb697',4)
 box(-157,10,134,25,6,'#ffcab4')
 heart(-90,70,.77,0,W);ground(164)
})
add('28-sun',3.4,'a little light for you',(t,a)=>{
 const v=ease(.5,3,t)-ease(4.78,7,t)
 sun(-58,-101-95*v,1.18,a)
 cloud(-84-v*42,-96,B,1.3);cloud(22+v*77,-104,W,1.1)
 buddy(0,64,.45,0,'sit',true,4*sin(3*a));ground(65)
 if(v){shine(-152,11,v);shine(109,45,v);shine(134,14,.5*v)}
})
add('29-dance',2.3,'this song found|my last 2% of energy',(t,a)=>{
 ground();buddy(0,8-28*Math.abs(sin(6*a)),.85,.31*sin(6*a),'wave',false,19*sin(a*6))
 for(let j=0;j<6;j++)at((j%2?1:-1)*(135+29*cos(j*4)),j*52-183+18*sin(a*4+j),()=>{
 oval(0,0,11,8,[K,P,Y][j%3],2,-.26);line('M9 0V-32l15 6',4)},.3*sin(j+a*6))
})
add('30-loading',4.8,'today’s motivation',(t,a)=>{
 ground();buddy(0,26,.78,0,'sit',true,6*sin(a*2))
 at(-121,-164,()=>{
 box(-64,-16,128,32,16)
 box(-58,-10,20+4*sin(a*3),20,10,Y,0);label('still loading…',0,-32,24)
 },-.09)
 for(let j=0;j<3;j++)oval(93+j*22,71+6*sin(a*5-j),5)
})
add('31-snow',3.6,'making a friend',(t,a)=>{
 ground(193);buddy(104,24,.76,-.12,'sit',false,6*sin(a*4))
 oval(-83,58,66,64,'#eff9ff',4)
 const p=ease(.54,2.18,t)-ease(5.46,7,t)
 at(-83,-50-480*(1-p),()=>{
 oval(0,0,49,48,'#eff9ff',4)
 oval(-4,-7,4);oval(24,-7,4);path('M7 0L43 9L8 12Z','#ffae51',2.6)
 box(-49,32,107,17,8,P)
 })
 for(let j=0;j<20;j++)oval(180*sin(j*21)+9*sin(a*3+j),-239+((j*93+t*50)%350),4,4,'#b9d8f5')
 if(p>.9)heart(0,-131,.8+.1*sin(6*a),.1,P)
})
add('32-countdown',4.2,'we made it.',(t,a)=>{
 const s=ease(2.52,3.12,t)-ease(6.26,7,t)
 ground(182);buddy(-80,44,.61,.08,'wave',false,13*sin(a*7));buddy(78,55,.54,-.23,'wave',false,16*sin(a*7))
 if(s)for(let k=0;k<3;k++)at((k-1)*135,-145-47*(k%2),()=>{
 for(let j=0;j<9;j++)at(0,0,()=>{box(-3,-68,6,21,3,[Y,P,B][j%3],1.5)},j*tau/9)
 star(0,0,.7,a)
 },0,s*(.9+.12*sin(a*5+k)))
 if(t<2.55)label(String(3-Math.floor(t/.85)),0,-149,65)
})
add('33-toast',0,'a toast to the little wins',()=>{
 ground(151);buddy(52,26,.78,.07,'wave')
 at(-94,-82,()=>{
 path('M-47 58V-26 C-97 -91 92 -91 47 -26V58Z','#daa062',4)
 box(-39,-41,78,88,12,'#fff1ca',0);heart(0,4,1)
 },-.22);shine(-171,-142);shine(-39,-173,.74)
})
add('34-map',0,'my favourite place|is next to you',()=>{
 path('M-199 54L-77 10L66 56L194 11L206 100L76 152L-73 108L-189 145Z','#e9f6e2',4)
 line('M-77 10l4 98 M66 56l10 96')
 c.setLineDash([6,9]);line('M-158 103Q-140 67 -48 86T143 65');c.setLineDash([])
 buddy(-71,-28,.5,.1);buddy(29,-13,.53,-.12)
 path('M-16 -141C-129 -257 95 -266 -16 -141Z',P,4)
 heart(-16,-201,.8,0,W)
})
add('35-soft',0,'it’s okay to land softly',()=>{
 buddy(-15,-22,.88,-.35,'sit',true);cloud(0,80,'#eef7ff',2.47)
 moon(127,-153,.61);shine(66,-141);star(-153,-91,.65,-.25)
})
add('36-receipt',0,'things i did today',()=>{
 at(-68,-16,()=>{
 path('M-102 -160H105V152l-16 -10 -16 10 -16 -10 -16 10 -16 -10 -16 10 -16 -10 -16 10 -16 -10 -16 10 -16 -10 -16 10 -16 -10Z','#fff7df',4)
 ;['got up','tried','tried again'].forEach((v,j)=>{label(v,9,-95+j*56,29);line('M-84 '+(-107+j*56)+'l7 9 14 -19')})
 line('M-81 48H84');label('total: enough',0,101,31)
 },-.08)
 buddy(121,48,.57,.07);heart(140,-117,.89,.19)
})
add('37-charger',0,'you recharge me',()=>{
 buddy(-86,18,.67,.08);buddy(68,18,.67,-.09)
 box(-69,-200,132,53,11);box(63,-184,8,20,2,K)
 for(let j=0;j<4;j++)box(-61+j*30,-192,25,37,5,G,0)
 heart(-8,-71,.68,.06,P);ground(163,104)
})
add('38-blanket',0,'permission to hibernate',()=>{
 bed(true,1);moon(93,-180,.8);star(6,-168,.55);shine(149,-101)
})
add('39-tote',0,'emotional baggage',()=>{
 buddy(28,13,.86,-.05,'stand')
 line('M-153 13 Q-121 -154 -65 12',5)
 box(-175,-9,143,126,13,'#ffe7ac')
 label('snacks',-104,57,29);heart(-107,85,.55,0,P);ground(188)
})
add('40-party',0,'proud of you for doing|the scary thing',()=>{
 ground();buddy(0,16,.85,.06,'wave')
 path('M-42 -94L-83 -230L20 -134Z',P,4);star(-82,-230,.61)
 for(let j=0;j<16;j++)oval((j%2?1:-1)*(139+28*sin(j*9)),j*20-200,4,10,[Y,B,G][j%3],0,j)
})
add('41-books',0,'you can turn the page|when you’re ready',()=>{
 buddy(0,-14,.93,-.09)
 path('M0 30Q-69 -9 -152 0L-140 113Q-45 102 0 134Q56 98 145 116L152 0Q59 -6 0 30Z','#fff5d1',5)
 line('M0 30V134',4);heart(-72,53,.97,.04,P);star(78,52,.8,.26)
 oval(-145,61,15,24,W,4);oval(145,61,15,24,W,4)
})
add('42-cocoa',0,'i made yours extra warm',()=>{
 buddy(-10,-6,.91,.03,'sit',true)
 cup(-99,75,1.34,-.05,P);cup(73,72,1.29,.08,Y)
 for(let j of [-1,1]){heart(j*111,-95,.64,.13*j,P);line('M'+(103*j)+' 4q16 -13 0 -26t0 -25')}
 ground(188,136)
})
add('43-sticker',0,'a gold star for surviving|that group chat',()=>{
 buddy(-16,12,.88,-.11,'wave');star(-128,-100,2.14,-.27)
 shine(-163,-176);shine(-37,-179,.72);ground()
})
add('44-pause',0,'rest is part of the trip',()=>{
 ground(162);buddy(-6,6,.91,0,'sit',true)
 box(-157,-175,10,291,5)
 path('M-208 -183H-76L-49 -152L-76 -123H-208Z',Y,4);label('pause',-138,-141,29)
 sprig(129,119,.69,.34)
})
add('45-jar',0,'little moments|i’m keeping',()=>{
 buddy(86,31,.7,.05)
 box(-161,-118,161,241,42,'#e9f7ff',4)
 box(-155,-135,149,38,9,'#ffe3a7')
 star(-116,71,1.34,-.14);heart(-52,64,1.36,.24,P);flower(-82,3,.66);shine(-117,-58);shine(-48,-48,.59)
 star(-99,-197,.82,.32)
})
add('46-tomorrow',0,'see you next year',()=>{
 buddy(-53,21,.78,-.14,'wave');sun(121,-130,.91);cloud(114,-78,W,.81)
 label('2027',99,78,47,-.1);line('M52 91l101 -9');ground(154)
})
