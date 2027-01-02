// Original vector master. Coordinates in this module are local to the head.
import {expression} from './expressions.mjs';
import {lettering} from './lettering.mjs';
const K='#141414', W='#ffffff', P='#fff8e6', O='#ce4b19', B='#165aa5', N='none'
const path=(d,fill=N,w=4,c=K)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+(w?c:N)+'" stroke-width="'+w+'"/>'
const black=(d,c=K)=>path(d,c,0), pen=(d,w=3,c=K)=>path(d,N,w,c)
const oval=(cx,cy,rx,ry=rx,f=K,w=0,c=K)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+(w?c:N)+'" stroke-width="'+w+'"/>'
const g=(s,x=0,y=0,k=1,a=0,ky=k)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+' '+ky+')">'+s+'</g>'
const id=(name,s)=>'<g id="'+name+'">'+s+'</g>'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const escapeXML=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function label(text,x,y,size,c=K,angle=0,width=1400){
 const {strokes}=lettering({text,x,y,size,color:c,angle,width})
 return '<g><title>'+escapeXML(text)+'</title>'+pen(strokes.flatMap(p=>p.ops.map(o=>o[0]+o.slice(1).join(' '))).join(' '),strokes[0].width*1.09,c)+'</g>'
}
function doc(w,h,art,title,bg=W){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" stroke-linejoin="round" stroke-linecap="round" role="img"><title>'+escapeXML(title)+'</title>'+black('M0 0H'+w+'V'+h+'H0Z',bg)+art+'</svg>'
}
const hatching=(x,y,n,dx=4,len=6,col=K)=>rep(n,i=>pen('M'+(x+dx*i)+' '+(y+Math.sin(i*2)*1.7).toFixed(1)+' l'+(len*.55)+' -'+(len+(i%3)),1.65,col))

function features(variant){
 if(!variant) return '';
 return expression({x:9,y:8,angle:-5,scale:.97,variant}).map(({ops,width})=>
   pen(ops.map(([op,...p])=>op+p.join(' ')).join(' '),width)).join('');
}
function head(m,master=false){
 const hood=black('M-78 17C-79 -11 -55 -40 -23 -52C0 -61 40 -55 61 -69Q66 -52 56 -43C91 -8 82 40 45 52Q13 66 -37 54C-61 48 -77 37 -78 17Z')
 const opening=black('M-52 11C-51 -8 -28 -22 1 -26C20 -29 48 -36 59 -12C75 23 54 39 20 41C-19 45 -54 43 -52 11Z',W)
 const inset=g(opening,-2,-1,1.055,0,1.09)
 return hood+(master?id('face-opening',inset):inset)+features(m)
}
function feet(lean){
 const boot= black('M-16 -22Q-20 -2 -13 1Q7 4 27 1C34 -2 30 -18 15 -21L8 -22L5 -29L-12 -29Z')
 return path(lean?'M-41 121Q-66 136 -68 165L-44 166Q-38 144 -13 141M4 137Q23 145 41 169L62 165Q58 133 34 109':
 'M-38 118Q-45 138 -41 164L-18 166L-8 128M10 137Q22 150 22 167L45 165Q48 144 35 118',K,5)
 +g(boot,lean?-55:-30,178,-1,0,1)+g(boot,lean?52:34,178)
}
// Keep the emblem readable even when the scene mirrors Near for a left-facing grip.
function body(master=false,mirrored=false,pull=false){
 const emblem=black('M-20 100 Q-15 94 -5 93 L5 112 L9 94 L19 89 Q16 94 15 100 L9 124 L2 126 L-8 106 L-11 122 L-20 127 L-13 100 Z','#fff')
 // Foreshorten the chest print behind the pulling forearm.
 const scale=pull ? 0.8 : 1.01
 const mark=g(emblem,2,pull?12:-10,mirrored?-scale:scale,0,scale)
 return black('M-43 32C-36 65 -68 83 -57 119C-48 151 33 153 49 124C65 97 38 62 40 32Z')+black('M-35 53Q-8 64 35 52Q13 65 2 65Q-21 65 -35 53Z',W)
 +(master?id('swept-n',mark):mark)
}
function hand(style){
 let s=style==='up'?path('M-11 5C-15 1 -20 -6 -17 -12Q-15 -16 -10 -12C-12 -27 8 -29 14 -19C20 -9 14 3 10 6Q0 11 -11 5Z',W,4)+pen('M-10 -12Q-9 -7 -6 -6',2.6):
 style==='tray'?path('M-15 0Q-12 -13 -6 -13Q-3 -24 6 -16L21 -16Q33 -12 25 -7Q15 4 4 5Q-5 10 -15 0Z',W,4.3)+pen('M-6 -11Q-2 -5 8 -9',2.4):
 style==='grip'?path('M-13 -8C-10 -18 4 -21 8 -13C22 -12 19 10 8 13Q-9 18 -14 6Z',W,4)+pen('M8 -13Q-7 -12 -6 -5Q-3 -1 5 -3 M16 0L10 1 M13 7L8 7',2.5):
 path('M-12 -4Q-16 7 -7 13Q-1 18 5 12Q16 10 13 1Q17 -7 6 -9Q-7 -14 -12 -4Z',W,4)+pen('M4 11Q7 8 5 4',2.3)
 // Offset the outer mitten contour behind its ink to separate it from the torso.
 return s.replace(/^<path d="([^"]+)"[^>]+>/, (outline,d)=>pen(d,10,W)+outline)
}

function arm(d,x,y,type='rest',angle=0){
 const edge=d.startsWith('M-')?pen(d,10,W):'';
 return edge+path(d,K,3)+g(hand(type),x,y,1,angle);
}
// The approved master has a resting smile independent of the four overlay presets.
function restingHead(){
 const brows=pen('M-19.32 -4.13 Q-12.98 -9.55 -4.91 -6.36 M18.9 -12.34 Q27.81 -21.88 36.3 -13.86',3.69)
 const smile=pen('M-15 6L-15 13M20 3L20 10',10)+pen('M-4 24Q3 29 10 22',3.4)
 return head(null,true)+id('eyebrows',brows)+id('smile',g(smile,5,-2,1.06))
}
export function rest(){
 const sleeve=black('M30 53C52 53 69 83 71 107L48 111Q46 91 30 85Z')
 const palms=g(hand('rest'),61,111,1,-10)+g(hand('rest'),-61,111,-1,10,1)
 return id('near-rest',id('wave-feet',feet(false))+sleeve+g(sleeve,0,0,-1,0,1)
   +g(id('wave-torso',body(true)),0,0,.87,0,1)+palms+g(restingHead(),0,0,.94,-6,1))
}
export function signature(){
 return id('signature',g(restingHead(),53,37,.243,-6,.26)+label('Near Explainer',150,42,16,'#526269'))
}
export const poses=['wave','order','serve','pull'];
export function near(pose='wave',m='curious',mirrored=false){
 if(!poses.includes(pose)) throw Error('Unknown pose');
 const pull=pose==='pull',serve=pose==='serve',order=pose==='order',wave=pose==='wave'
 let back='',front=''
 if(pull){
 back=arm('M21 52Q47 52 85 73L78 92Q31 85 17 76Z',84,80,'grip')
 front=arm('M-34 69C-59 78 -34 109 -7 111Q33 114 83 94L78 75Q31 87 2 87Q-12 85 -17 72',79,88,'grip')
 }else{
 back=wave?arm('M22 53C49 85 75 61 87 24L109 30C107 81 56 106 28 84Z',99,21,'up',17):
 serve?arm('M21 54C60 68 79 92 124 52L134 70C82 125 49 94 17 87Z',132,65,'tray'):
 arm('M17 53Q42 77 90 48L101 70Q50 103 17 86Z',94,59,'grip')
 front=wave?arm('M-34 64Q-71 82 -52 116L-34 103Q-45 92 -22 82',-42,111,'rest',-15):
 serve?arm('M-35 64C-70 77 -68 103 -83 120L-64 131Q-46 125 -38 100L-24 84',-78,126,'rest',25):
 arm('M-34 67Q-60 96 -28 114Q-5 125 23 102L11 85Q-12 96 -19 75',21,95,'rest',-58)
 }
 let rot=pull?-9:serve?4:order?6:-6,off=pull?-18:serve?7:order?9:0
 const part=wave?'pose-wave':pose
 return id('near-'+pose,id(part+'-feet',feet(pull))+back+g(id(part+'-torso',body(false,mirrored,pull)),0,0,.87,0,1)+id(pose+'-rim',front)+g(head(m),off,0,.94,rot,1))
}

export {path,black,pen,oval,g,id,rep,hatching,label,doc,head,hand,K,W,P,B,O,N};
