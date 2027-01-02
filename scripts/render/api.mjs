// Render a two-panel example. Captions require the corresponding visible roles.
import {near,path,black,pen,oval,g,id,rep,hatching,label,doc,hand,K,W,P,B,O,N} from './near.mjs'
export function apiCaption(drawing){
 const cast=[['diner','The diner is the app.'],['near-order','Near plays the API.'],['kitchen','The kitchen is the server.']]
 for(const role of [...cast.map(([key])=>key),'near-serve','soup']){
   if(!drawing.includes('id="'+role+'"'))throw Error('Missing API artwork: '+role)
 }
 return cast.map(([,phrase])=>phrase).join(' ')
}
function ground(x,y,s=1){
 return g(black('M-99 2C-71 -5 71 -6 115 0Q108 6 -49 6Q-82 6 -99 2Z','#eee9da')+pen('M-83 2Q-50 0 -9 1 M12 2Q35 0 83 1M-98 3L-91 3',2.3),x,y,s)
}
function tray(){
 return path('M-62 -1Q-15 -5 66 -3L60 5Q13 9 -55 7Z',K,2.5)
 +path('M-42 -36Q-37 -12 -13 -4H18Q42 -14 45 -38Z',W,4.5)
 +oval(1,-37,43,9,W,3.6)+oval(1,-35,36,5,O,2,K)
 +pen('M-24 -22Q-1 -15 30 -25',2.6,B)+hatching(-27,-22,3,3.3,6)
 +pen('M-23 -57C-13 -69 -33 -74 -21 -88 M0 -55C14 -72 -11 -79 3 -99 M22 -54C36 -67 13 -72 25 -85',3.4)
}
function kitchen(){
 return path('M9 20L189 16L190 274L8 276Z',W,5)
 +path('M20 41L177 40L180 195L19 197Z',P,4.2)
 +pen('M24 58L177 56 M129 57L129 80M97 58L97 90',3)
 +oval(129,97,18,20,K)+oval(96,101,6,11,K)
 +pen('M120 94Q120 86 129 85',2,W)
 +path('M-1 9L194 5L202 36Q196 59 167 46Q146 60 126 47Q116 58 86 48Q67 61 44 49Q13 60 -7 45Z',W,4)
 +black('M2 10L38 9L44 49Q14 61 -7 45Z M80 7L120 7L126 47Q112 61 86 48Z M158 6L194 5L201 36Q196 57 167 46Z',K)
 +pen('M44 48L39 12 M125 45L120 10 M166 45L159 10',2.2)
 +path('M54 145L148 143L143 189Q95 198 62 192Z',K,3)
 +path('M48 144Q97 116 155 142Z',W,3.8)+oval(99,129,8,5)
 +pen('M56 156L44 156L43 150 M147 154L158 154L159 148',4.2)
 +pen('M69 153L71 177 M78 153L79 163',2,W)
 +pen('M55 123Q62 116 55 108T57 93 M71 120Q79 111 72 102T76 82',3)
 +path('M-9 194L203 191L205 207L-10 210Z',W,4)
 +black('M9 211L188 209L187 219L10 223Z')+hatching(18,267,7,5,12)
 +label('Kitchen',104,257,25,K,-2)
}
function diner(){
 return path('M-56 117L-63 14Q-45 5 -43 24L-32 95H36L35 110L-55 117Z',K,3)
 +pen('M-42 112L-48 146M25 109L32 145',9)
 +path('M-22 77Q7 70 57 78Q72 85 64 130L45 133L38 107Q-36 121 -35 91Z',W,4)
 +black('M45 129L65 126Q94 126 87 143L45 145Z')
 +path('M-18 9L14 10Q41 33 29 84Q-10 92 -39 82Q-41 37 -18 9Z',W,4.4)
 +pen('M-31 46Q-11 55 29 46 M-36 61Q1 70 32 61 M-36 75Q-2 83 27 74',5,B)
 +path('M-34 -57C-4 -90 41 -63 39 -32Q59 -25 39 -18C36 19 0 29 -22 8Q-58 -12 -34 -57Z',W,4.7)
 +black('M-27 7Q-56 1 -54 -35Q-67 -49 -48 -59Q-50 -77 -26 -77Q-12 -96 2 -80Q26 -90 31 -74Q56 -70 36 -47Q14 -40 5 -52Q5 -33 -15 -29Q-30 -38 -30 -17Z')
 +oval(-44,-77,24,23)+pen('M-56 -80Q-55 -89 -45 -90M-40 -47Q-38 -57 -29 -57',2.4,W)
 +oval(24,-32,3.9,6)+pen('M17 -45Q24 -51 30 -46 M36 -10Q27 -4 20 -12 M-20 -15Q-23 -23 -17 -22',3.1)
 +hatching(4,-10,3,3,5)
 +path('M-19 38Q-17 62 9 65Q37 66 52 31L38 20Q19 39 8 31Q-5 14 -16 24',W,4)
 +pen('M45 30L61 -7',4)+g(oval(0,0,7,12,W,3),63,-10,1,21)+g(hand('grip'),46,22,.84,11)
 +path('M53 53L146 52L146 64L53 66Z',W,4)
 +black('M107 66L119 65L121 137Q147 135 148 146L83 146Q83 137 107 137Z')
}
function bubble(txt,col){
 return path('M-86 4C-90 -36 -45 -40 6 -40C59 -41 87 -31 88 0C90 37 46 39 2 36L-32 56L-27 35Q-86 37 -86 4Z',W,3.8)+label(txt,0,9,29,col,-2)
}
function api(){
 const panel=path('M36 104Q280 100 584 103L586 546Q326 551 34 548Q31 359 36 104Z',W,4.3)+path('M613 104Q896 99 1164 104Q1169 270 1165 547Q878 544 615 548Z',W,4.3)
 let a=ground(165,507,1.05)+id('kitchen',g(kitchen(),359,231,.96))+g(near('order','focused'),165,322,1.03)
 +g(path('M-27 32L-24 -40L32 -39L28 35L19 31L12 36L5 32L-5 36L-11 31L-16 35Z',W,3.4)+label('SOUP',4,-10,15,O,0)+pen('M-12 2H18M-11 10L11 11',2.3),288,359,1,10)
 +g(hand('grip'),262,383,1.06,-5)
 +g(bubble('GET /soup',O),285,182,.82,-3)
 +pen('M370 192Q389 182 416 211M413 192L418 213L397 211',4.2,O)
 +pen('M311 304L321 291M322 317L338 312',3)
 let b=ground(1010,508,1.03)+id('diner',g(diner(),733,361,1.01))+g(near('serve','happy',true),1027,323,-1.03,0,1.03)
 +id('soup',g(tray(),881,370,.99))
 +g(bubble('200 OK',B),1016,178,.9,3)
 +pen('M862 201Q807 187 767 227M789 226L765 230L771 209',4.2,B)
 +pen('M825 317L808 310M831 301L820 287',3)
 const caption=apiCaption(a+b)
 const notes=label('How an API works',600,68,47,K,-1)+pen('M551 81Q589 75 626 79',3.4,O)
 +label('1. Request',144,148,29,O,-2)+label('2. Response',738,149,29,B,-2)
 +label('Near sends the order.',306,595,30,K,-1)+label('Near brings the soup.',886,595,30,K,1)
 +label(caption,600,653,24,K,0)
 return id('panels',panel)+id('request',a)+id('response',b)+id('annotations',notes)
}

export function apiExample(){
 return doc(1200,688,api(),'How an API works. Near represents the API in a restaurant.',P)
}
