function createTraumaModule(host,content,css,readResults,writeResult){
'use strict';
const root=host.attachShadow({mode:'open'})
root.innerHTML='<style>'+css+'</style><div class=bar><a href="#trauma">← Trauma library</a><a class=push href="#trauma/decisions">Beyond the grade</a><a href="#trauma/mixed">Mixed quiz</a><a href="#trauma/review">Missed cases</a><select aria-label="Switch trauma guide" id=jump></select></div><div id=book style="margin-top:14px"></div>'
root.getElementById('jump').onchange=e=>{if(e.target.value)location.hash=e.target.value}

const [db,bank,archive,regions]=content
const $=id=>root.getElementById(id),main=$('book'),tabs=['Mnemonic','Treatment','Grading','Questions','Caveats']
let pagination=0;let stats={},recent=0,reg='All',term='',idx=0,tab='',d,step=0,timer,clock=false,quiz=[],pos=0,kind='Core',answered=false
function refresh(){
 stats=readResults()
 try{recent=Number(localStorage.getItem('absite-recent-trauma'))||0}catch{}
 if(!db[recent])recent=0
}
function save(){try{localStorage.setItem('absite-recent-trauma',recent)}catch{}}
function art(i){if(i===1)return '<div class="art">'+safeSVG(3,true)+'</div>';let j=db[i].art;return '<div role="img" aria-label="'+db[i].t+'" class="art '+(i?'s'+Math.floor(j/9):'spleen')+'" style="'+(i?'background-position:'+j%3*50+'% '+Math.floor(j%9/3)*50+'%':'')+'"></div>'}
function href(i,sub='mnemonic'){return '#trauma/'+db[i].id+'/'+sub}
function openBox(t,b,open=false){return '<details '+(open?'open':'')+'><summary>'+t+'</summary>'+b+'</details>'}
function list(a){return '<ul>'+a.map(t=>'<li>'+t+'</li>').join('')+'</ul>'}
function shuffle(a){a=[...a];for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function table(head,rows){return '<div class=scroll><table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function trace(i,k){
 const ink='#153437',teal='#087669',red='#b33724',blue='#2e5b98',dark='#495960',pale='#e2f3ed',white='#fff',sand='#ffebbc'
 const path=(a,c=ink,w=3,f='none')=>'<path d="'+a+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"/>',
 dot=(x,y,r=5,c=red,b=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="2"/>',
 box=(x,y,w,h,c=white,r=4,b=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="2.5"/>',
 label=(x,y,t,c=ink,h=13)=>'<text x="'+x+'" y="'+y+'" font-family="system-ui,sans-serif" text-anchor="middle" font-weight="750" font-size="'+h+'" fill="'+c+'">'+t+'</text>',
 hit=(x=60,y=42)=>path('M'+(x-7)+' '+(y-7)+'l14 14m0 -14l-14 14',red,4),
 mark=(a)=>path(a,red,4),stream=(x,y)=>path('M'+x+' '+y+'l-4 8a5 5 0 1 0 8 0Z',red,1,red),
 bruise=(x=60,y=43)=>dot(x,y,6,'#ae5e77'),
 rotor=(x,y,r,a)=>dot(x,y,r,white,ink)+path('M'+x+' '+(y-r)+'A'+r+' '+r+' 0 '+(a>.5?1:0)+' 1 '+(x+r*Math.sin(2*Math.PI*a))+' '+(y-r*Math.cos(2*Math.PI*a)),red,6),
 rail=(v)=>path(v,ink,14)+path(v,pale,8),pulse=(x,y)=>path('M'+x+' '+y+'h8l4 -9 6 18 5 -9h10',teal,2.5),
 water=(x,y)=>path('M'+x+' '+y+'q6 -6 12 0t12 0t12 0',blue,2.5)
 let t='',u=k-1
 if(i===2){
 t=path('M52 68V29L30 9M52 29L76 9M52 46H81V31',teal,6)+path('M83 30C98 32 101 8 85 10Q73 13 77 30Z',ink,3,pale)
 t+=[bruise(87,19),mark('M83 13l6 6 -7 5'),hit(69,46),hit(40,18),hit(40,18)+hit(66,18)][u]
 }else if(i===3){
 t=path('M8 39Q10 9 43 25L111 19Q114 45 51 49Q32 79 14 58Z',ink,3,k===5?white:sand)+path('M47 7V68',blue,5)+path('M18 52L34 37L102 30',teal,4)
 t+=[bruise(24,30),mark('M66 22l6 5'),hit(76,33),hit(31,39),path('M11 35Q18 12 41 26L43 51Q17 79 11 35Z',ink,2,dark)+hit(27,42)][u]+label(25,12,'Head',ink,10)+label(94,13,'Tail',ink,10)
 }else if(i===4){
 t=path('M44 6Q41 29 65 16C98 0 111 62 67 68Q39 69 28 48H11V34H32Q38 28 30 6',ink,3,pale)
 t+=k===1?bruise(64,43):k<4?label(17,23,'2',blue)+label(23,63,'2',blue)+label(92,10,'3 cm',red,11)+label(74,31,'5',blue)+label(61,57,'10',blue)+(k===2?mark('M83 38l-7 5'):mark('M12 41h21')):path('M42 65L51 19M74 14L66 68',teal,2)+hit(59,42)+(k===5?hit(84,40)+hit(30,42):'')
 }else if(i===5){
 t=rail('M81 13H44Q27 13 27 27V49Q27 63 42 63H77L92 42')+path('M61 30V40H28',teal,4)+dot(28,40,3,teal)+label(10,44,'2',ink,12)
 t+=[bruise(57,13),bruise(36,14)+bruise(27,29),rotor(73,39,13,.55),hit(28,40),hit(28,40)+hit(62,13)+hit(60,63)][u]
 }else if(i===6||i===7){
 let a=i===6?'M22 19Q14 30 28 30H85Q100 30 91 48H35Q15 48 27 59':'M19 52V19H97V56H64'
 t=k===5?path(a,dark,14):rail(a)
 let y=i===6?30:19
 t+=[mark('M46 '+y+'h21'),mark('M46 '+y+'h21')+water(45,68),water(42,39)+water(20,64)+water(67,64),hit(59,y)+stream(59,y+8),hit(59,y)+path('M40 67h39',dark,3)][u]
 }else if(i===8){
 t=path('M14 22Q60 -1 106 22L60 69Z',ink,3,sand)+path('M60 67L37 15M60 67L85 15M60 67V13',teal,3)+path('M14 22Q60 -1 106 22',k===5?dark:teal,9)
 t+=[bruise(47,39),dot(60,38,8,red),dot(60,35,17,red),hit(60,33),hit(60,33)+stream(73,38)+stream(47,35)][u]
 }else if(i===9){
 t=path('M43 6V48Q41 59 55 66M77 6V48Q77 57 65 66',ink,4)+path('M8 23H43M77 23H112',teal,2)+path('M9 64H48M72 64H111',ink,3)
 t+=[bruise(44,41),rotor(60,40,12,.3),rotor(60,40,12,.7),mark('M75 37L95 54V71')+stream(101,47),box(44,27,32,25,dark,1)][u]
 }else if(i===10){
 t=path('M61 28C80 4 38 3 24 22S13 65 41 67Q77 67 59 44L52 36Z',ink,3,k>=4?sand:pale)+path('M43 34L81 36V65',teal,4)
 t+=[bruise(33,29),mark('M17 28l10 4')+label(92,20,'<2.5'),mark('M17 28l22 8')+label(92,16,'≥2.5')+label(91,30,'≥3.5',blue,11)+path('M11 24L8 46',blue,3),mark('M20 16l16 22 -10 20M36 38l27 11')+label(94,21,'Dry'),mark('M20 16l16 22 -10 20M36 38l27 11')+stream(64,42)+stream(50,56)][u]
 }else if([11,21,26].includes(i)){
 const plant=i===26
 t=plant?path('M11 19H94',teal,4)+dot(98,19,10,k===5?dark:sand,ink):''
 if(k===1)t+=rail('M15 42H104')+bruise(58,42)
 else if(k<4)t+=rotor(59,41,22,k===2?.32:.7)+label(59,46,k===2?'<½':'>½')
 else {let gap=k===4||plant?12:26;t+=rail('M12 41H'+(60-gap)+'M'+(60+gap)+' 41H108')+(plant?(k===5?hit(68,19):pulse(38,62)):label(60,67,k===4?'<2 cm':'>2 cm',red))}
 }else if(i===12){
 t=path('M57 68V56C6 53 26 9 57 10C95 7 109 52 67 56V68',ink,3,pale)+path('M7 22H31Q58 0 87 22H112',blue,3)
 t+=[bruise(49,34),mark('M31 39l7 -6')+stream(20,38),mark('M31 39l14 -11')+stream(20,38)+label(60,44,'>2 cm',red,11)+label(92,64,'or small',blue,10)+label(92,75,'roof tear',blue,10),mark('M50 10h24')+stream(80,2)+label(62,39,'>2 cm'),hit(62,56)][u]
 }else if(i===13){
 t=dot(95,30,18,k<4?pale:white,ink)+label(93,63,k<4?'Fills':'Empty',teal,11)
 t+=k<4?path(k===2?'M9 35Q24 4 38 35T78 35':'M9 35H77',teal,6):path('M9 35H'+(k===4?52:31)+'M71 35H77',ink,6)
 if(k>=3)t+=stream(k===5?31:51,39)+label(40,69,['','','Leak','<2 cm','>2 cm'][u],red,11)
 }else if(i===14){
 t=path('M14 57L56 8Q66 8 106 57Z',ink,3,k===5?dark:sand)+path('M39 49L59 26 78 49Z',ink,2,k>=4?dark:white)
 t+=[bruise(32,44),mark('M26 41l10 1'),mark('M26 41h35'),hit(42,35)+hit(70,44),hit(61,60)][u]
 }else if([15,19,22,23].includes(i)){
 let names={15:['External jug.','Internal jug.','Subclavian V','Subclavian A','Int. carotid'],19:['Intercostal','Azygos','Arch branch','Descending','Aortic arch','Free break'],22:['Lumbar','Splenic','Renal','Low aorta','High aorta'],23:['Digit','Wrist','Elbow','Knee','Groin']}
 if(i===15)t=path('M23 8L30 41 12 50M92 8L85 41 107 50M24 43H96',ink,2)+path('M38 7V44H18M51 7V44',blue,4)+path('M69 3V34H101M69 34V53',red,4)+dot([38,51,27,89,69][u],[20,21,44,34,15][u],6,sand,ink)
 if(i===19)t=path('M38 49V26C38 -2 82 -2 82 26V50M54 9V2M66 9V2',red,6)+path('M24 11V46M11 34H24',blue,4)+(k===6?hit(82,34):dot([12,24,54,82,62][u],[34,23,6,38,11][u],6,sand,ink))
 if(i===22)t=path('M49 6V44L35 52M49 44L56 53M49 27H22M49 17H34',red,5)+path('M72 6V43L64 53M72 43L85 52M72 27H96',blue,5)+dot(18,27,8,sand,ink)+dot(101,27,8,sand,ink)+dot([38,34,81,49,49][u],[51,17,27,40,9][u],5,white,ink)
 if(i===23)t=path('M51 15L38 29 23 37 10 39M51 15L73 29 94 24M51 15V32L33 53M51 32L75 42 81 54',ink,4)+dot(51,7,6,sand,ink)+dot([10,23,38,75,51][u],[39,37,29,42,32][u],5,red)
 t+=label(60,72,names[i][u],ink,11)
 }else if(i===16){
 t=path('M60 8V65',ink,4)
 for(let y=15;y<=60;y+=11)t+=path('M60 '+y+'q-22 -7 -39 2M60 '+y+'q22 -7 39 2',ink,3)
 t+=k<4?mark('M8 38h'+[10,22,37][u]):mark('M28 9V65M45 9V65')+(k===5?mark('M75 9V65M92 9V65'):'')
 if(k<=3)t=box(20,10,13,58,sand,3)+box(33,10,31,58,'#f8d3cb',3)+path('M68 8V70',blue,4)+path('M74 66V13Q104 22 105 58Z',teal,2,pale)+mark('M6 38h'+[21,43,80][u])+dot([27,49,86][u],38,3)
 }else if(i===17){
 t=path('M60 65Q2 19 37 13Q48 10 60 20Q75 5 89 18Q105 33 60 65Z',ink,3,pale)+path('M60 20V64M32 33H89',ink,2)
 t+=[pulse(42,30),hit(41,21),hit(60,43)+pulse(85,59),hit(60,43)+mark('M83 59h28'),hit(79,46)+label(99,66,'LV',red,11),hit(61,12)+hit(40,29)+hit(78,43)][u]
 }else if(i===18){
 t=path('M57 65Q7 76 16 45L38 12Q55 5 57 26Z',ink,3,k===3?dark:pale)+path('M17 44H56M29 25H56',ink,2)+path('M90 9V34H60L39 21M60 34L40 50',teal,5)
 t+=[bruise(37,55),path('M18 47L53 47V62L20 61Z',dark,2,dark),label(84,61,'>72 h'),hit(45,46),hit(62,34),hit(62,34)+hit(81,34)][u]
 }else if(i===20){
 t=path('M8 15Q57 90 111 15M8 7V32M111 7V32',ink,4)
 t+=k===1?bruise(59,52):k<4?mark(k===2?'M57 52h7':'M39 48q22 10 43 -2')+label(60,27,k===2?'<2':'2–10'):box(k===4?49:38,k===4?40:21,k===4?22:44,k===4?22:44,sand,1,red)+label(60,15,k===4?'<25 cm²':'>25 cm²')
 }else if([24,25,27].includes(i)){
 if(i===27)t=dot(55,46,22,k===5?dark:sand,ink)+path('M55 24Q60 5 94 7',teal,4)
 else t=path('M53 68Q60 54 27 28Q13 2 60 13Q107 2 93 28Q60 54 67 68',ink,3,pale)+path('M86 56V40L99 27',red,4)
 if(i===25)t+=k===1?bruise(44,25):rotor(60,30,15,[0,.16,.36,.68,.995][u])+(k===4?mark('M34 23l12 14'):'')+(k===5?hit(86,32):'')
 else t+=[bruise(51,33),mark(i===27?'M37 34l5 3':'M32 32l5 -3'),mark(i===27?'M37 34l17 10':'M32 32l20 -9'),hit(i===27?69:86,i===27?11:46),hit(57,i===27?23:53)][u]
 }else if(i===28||i===29){
 t=box(10,10,64,52,sand,3)+box(21,20,43,32,pale,2,teal)+box(86,17,26,40,white,8)+label(99,42,'N')
 t+=[bruise(38,34),mark('M35 20h15'),mark('M40 34l25 14'),i===28?mark('M40 32V4'):path('M19 15Q34 -4 54 13L21 27Z',red,3,sand),mark('M43 35H98')][u]
 }else if(i===30||i===31){
 t=i===30?dot(59,36,28,white,ink)+dot(59,36,22,sand,teal):path('M35 12Q5 69 60 65Q115 69 85 12ZM30 19H90',ink,3,pale)
 if(i===30)t+=[bruise(49,29),mark('M38 16l6 7'),path('M59 36V9A27 27 0 0 1 86 36Z',red,2,red),path('M59 36V9A27 27 0 1 1 32 36Z',red,2,red),hit(59,35)+hit(57,10)][u]
 else t+=[bruise(58,40),mark('M31 40h10'),mark('M31 40h28'),path('M30 32l17 29 -32 -10Z',red,2,sand),path('M30 32l55 27 -70 -8Z',red,2,sand)][u]
 }else{
 t=box(12,24,73,29,pale,4)+path('M85 24L110 38 85 53Z',ink,3,sand)+path('M17 38H108',teal,3)
 t+=[mark('M24 24h14'),mark('M39 24v9'),hit(94,37),box(43,20,21,29,white,1,red),box(32,16,20,44,white,0,white)+mark('M32 24V53M52 24V53')][u]
 }
 if([14,24,27,8].includes(i)&&[2,3].includes(k))t+=label(21,i===8?65:11,(k===2?'<':'>')+({14:'2 cm',24:'1 cm',27:'5 mm',8:'5 cm'})[i],red,11)
 if(i===31&&k>1)t+=label(60,33,['','<25%','>25%','<50%','>50%'][u],red,11)
 return '<svg viewBox="0 0 120 78" role="img" aria-label="'+db[i].board.labels[u]+'" stroke-linecap="round" stroke-linejoin="round">'+t.replaceAll('><½','>&lt;½').replace(/><(?=[0-9])/g,'>&lt;')+'</svg>'
}
function caseRows(o,i){
 let b=o.board
 let choices=b.scenarios.map(r=>r[1])
 return b.scenarios.map(([stem,right,why],j)=>{
 let opt=shuffle(choices)
 return {id:i+'-fork-'+j,i,label:'Management · '+b.test,q:stem+' What is the best next step?',opt,key:opt.indexOf(right),why:'<b>'+right+'</b><p>'+why+'</p>'}
 })
}
function memorySet(o,i){
 if(!o.board)return []
 let b=o.board
 return o.g.map(([roman,f,caseText,care],j)=>({id:i+'-sketch-'+j,i,label:'Read the drawing',q:'<div class="pict">'+trace(i,j+1)+'</div>Which grade does this cue represent? Name the finding before you answer.',opt:o.g.map(r=>r[0]),key:j,why:'<b>'+roman+' · '+b.labels[j]+'</b><p>'+b.steps[j]+'</p>'+f+'.'})).concat(o.g.map(([roman,f,caseText,care],j)=>({id:i+'-recall-'+j,i,label:'Rebuild the board',q:'Grade '+roman+' · What would you draw, and what does it mean?',opt:[],key:-1,why:'<div class="pict">'+trace(i,j+1)+'</div><b>'+b.labels[j]+'</b><p>'+b.steps[j]+'</p>'+f+'.'})))
}
function ureterMap(){
 return `<article class="chalk" style="margin-bottom:14px"><small>Ureter · operative whiteboard</small><h2>Upper unite · Middle meet · Lower land</h2>
 <p>Draw a line from kidney to bladder. Cross it with the iliac vessels at the pelvic brim. Above the crossing, think end-to-end repair. Below it, think bladder reimplantation.</p>
 <div class="note warn"><b>First check stability.</b> In refractory shock, divert urine and delay reconstruction. If the ureter is ligated for damage control, arrange prompt drainage by percutaneous nephrostomy.</div>
 <h3>Stable patient with a complete transection</h3>
 <p>Preserve the blood supply, trim nonviable tissue and check whether the healthy ends meet without tension. The grade describes injury severity. Location and the remaining gap guide repair.</p>
 ${table(['Location','Usual repair','What changes the plan?'],[
 ['Upper · Unite','Ureteroureterostomy joins two healthy ureteral ends over a stent.','A short gap, often under 2–3 cm, favors primary repair. A longer gap needs a specialist plan.'],
 ['Middle · Meet','Use the same stented repair if the ends meet without tension.','If they cannot meet, consider a bladder flap for a suitable mid-to-lower gap or, selectively, joining to the opposite ureter (transureteroureterostomy).'],
 ['Lower · Land','Ureteroneocystostomy implants the healthy ureter into the bladder.','The distal stump may have lost its blood supply. Direct end-to-end repair is an option only in selected cases with a clearly viable stump.']])}
 <h3>Reach → Hitch → Flap</h3><p><b>Reach.</b> Reimplant directly if the ureter reaches the bladder without tension.</p><p><b>Hitch.</b> Bring the bladder up and anchor it to the psoas on the injured side.</p><p><b>Flap.</b> For a longer gap, a Boari flap turns bladder wall into a tube. It requires adequate bladder capacity and is generally reserved for planned reconstruction.</p>
 <div class=note><b>Exam trap</b> · The 2 cm grading threshold refers to devascularized tissue. The gap after debridement is a separate measurement.</div>
 ${openBox('Same grade, different operation. A 1 cm midureteral defect has healthy ends that meet easily. What if the injury is just above the bladder with a dusky distal stump?', 'Middle → stented ureteroureterostomy. Low with poor perfusion → reimplant into the bladder. Add a hitch only if needed for reach.')}
 <p><a href="https://www.auanet.org/documents/Guidelines/PDF/clinical-guidance/Urotrauma.PDF" target="_blank" rel="noopener">American Urological Association · statements 12a–b</a> · <a href="https://uroweb.org/guidelines/urological-trauma/chapter/urogenital-trauma-guidelines" target="_blank" rel="noopener">European Association of Urology · ureteral repair</a></p></article>`
}
function teachBoard(){
 let b=d.board,m=d.g.length,last=step===m
 let head='<div class=row><small>Whiteboard · '+(clock?'Teach it back':(step+1)+' of '+(m+1))+'</small><button id=clock class=push data-click="0">'+(clock?'Show board':'60-second redraw')+'</button></div>'
 if(clock){$('panel').innerHTML='<article>'+head+'<h2>'+d.n+'</h2><p>Draw all '+m+' grades on paper. Name the thresholds, then say which finding changes the next step.</p><div class=blank></div></article>';return}
 let slides=d.g.map(([roman],j)=>j>step?'<div class="tile empty">'+roman+'</div>':'<button class="tile '+(step===j?'picked':'')+'" data-click="1|'+j+'" aria-label="Review grade '+roman+'"><strong>'+roman+'</strong>'+trace(idx,j+1)+'<span>'+b.labels[j]+'</span></button>').join('')
 let nav='<div class="row controls"><button data-click="2" '+(!step?'disabled':'')+'>Back</button>'+(last?'<button data-click="3">Restart</button><a class="btn primary" href="'+href(idx,'treatment')+'">Try treatment →</a>':'<button class=primary data-click="4">'+(step===m-1?'Treatment cue':'Next cue')+' →</button><button data-click="1|'+m+'">Full board</button>')+'<a class="smalllink push" href="'+href(idx,'questions')+'">Cases ↗</a></div>'
 let r=d.g[step]
 if(d.id==='ureter'&&!last)nav+='<p><a class=smalllink href="#trauma/ureter/treatment">Repair by location · Upper unite, middle meet, lower land →</a></p>'
 let explain=last?'<h3>From the sketch to the patient</h3><p>'+b.take+'</p>'+openBox(b.ask,b.explain):'<h3>'+r[0]+' · '+b.labels[step]+'</h3><p><b>Draw</b> · '+b.steps[step]+'</p>'+openBox('Test it · '+r[2]+'. What grade and priority?','<b>'+r[0]+'</b> · '+r[1]+'.<p>'+r[3]+'</p>')
 $('panel').innerHTML='<article class="chalk">'+head+'<h2>'+d.t+'</h2><div class=scene>'+art(idx)+'<div><p class=story>'+d.s+'</p><div class=muted>'+b.draw+'</div></div></div><div class="sequence n'+m+'">'+slides+'</div>'+nav+'<section class="brief">'+explain+'</section></article>'+openBox('Reverse recall · can you draw each grade?',d.g.map((r,j)=>openBox('Grade '+r[0]+' · picture the cue','<div class=pict>'+trace(idx,j+1)+'</div>'+b.steps[j]+'<br><b>'+r[0]+'</b> · '+r[1])).join(''))+'<div class=row><button data-click="5">Quiz me on the drawings</button><a class=btn href="'+href(idx,'grading')+'">Check the scale</a></div>'
}
let memoryJump=false
function beginMemory(){memoryJump=true;location.hash=href(idx,'questions')}
function drillLoad(){
 $('panel').insertAdjacentHTML('afterbegin','<article class=lab><small>Choose a case · decide before revealing</small><h2>'+d.board.test+'</h2><div id=fork></div></article><div style="height:14px"></div>')
 drill(0)
}
function drill(j){
 let a=d.board.scenarios,items=shuffle(a.map((_,n)=>n))
 $('fork').innerHTML='<div class=row>'+a.map((_,k)=>'<button data-click="6|'+k+'" aria-pressed="'+(j===k)+'" class="'+(j===k?'on':'')+'">Case '+(k+1)+'</button>').join('')+'</div><p class=question>'+a[j][0]+'</p><div class=choices>'+items.map(k=>'<button data-k="'+k+'" data-click="7|'+j+'|'+k+'">'+a[k][1]+'</button>').join('')+'</div><div id=forkResult aria-live=polite></div>'
}
function judge(j,k){
 let x=d.board.scenarios[j]
 $('forkResult').innerHTML='<div class=note><b>'+(j===k?'Correct':'Reconsider')+' · '+x[1]+'</b><br>'+x[2]+'</div><p>'+d.board.take+'</p><button data-click="6|'+((j+1)%d.board.scenarios.length)+'">Change case →</button>'
 $('fork').querySelectorAll('[data-k]').forEach(el=>{el.disabled=true;if(+el.dataset.k===j)el.classList.add('yes');else if(+el.dataset.k===k)el.classList.add('no')})
}

function core(o,i){
 let names=o.g.map(g=>g[0]),b=i===6||i===7||i===8?'Blunt trauma • initial computed tomography':i<33?'Isolated injury • no additional modifiers':'Choose the best match'
 let a=o.g.map(([l,f,c,h],j)=>({id:i+'-'+j,i,label:b,q:c+(c.endsWith('component')||c.startsWith('Which ')?'?':'.')+' '+(i<33?'What is the grade and your first management priority?':'Which category fits?'),opt:names,key:j,why:'<b>'+l+'</b> · '+f+'.<br><br><b>Next step</b> · '+h}))
 a.push({id:i+'-d',i,label:'Management',q:o.q,opt:[],key:-1,why:o.a+'<div class=note><b>Change one finding</b><br>'+o.x+'</div>'})
 a.push({id:i+'-flip',i,label:'Change one finding',q:o.q+'<br><br>Now change the case. '+o.flip+' What changes?',opt:[],key:-1,why:o.x+'<div class=note><b>Original decision</b><br>'+o.a+'</div>'})
 if(o.action){let [q,c,b,e,why]=o.action,opt=shuffle([c,b,e]);a.push({id:i+'-action',i,label:'Next best step',q,opt,key:opt.indexOf(c),why:'<b>'+c+'</b><p>'+why+'</p>'})}
 if(o.pen){o.pen.forEach((f,j)=>a.push({id:i+'-pen'+j,i,label:'Penetrating injury • imaging',q:['A tract enters the peritoneum. Only a small amount of unexplained retroperitoneal fluid is present.','A penetrating tract enters the abdomen. Isolated mesenteric fat stranding is seen.','A nearby mesenteric hematoma does not contact the bowel wall.','The wound tract runs directly up to the bowel wall. No wall defect is seen.','Enteric contents are clearly visible outside the lumen.'][j]+' Which imaging grade fits best?',opt:names,key:j,why:'<b>'+names[j]+'</b> · '+f+'. The penetrating criteria differ from blunt imaging. A clear perforation requires urgent source control. Otherwise use the examination, trajectory and associated findings to guide exploration.'}))}
 if(i===1)[["A subcapsular hematoma covers 75% of the liver surface. No active leak or tissue disruption.", "III", "IV", "V", "This is a crescent. Above 50% of surface is III. Quarters measure destroyed parenchyma in one lobe."], ["Exactly 75% of one hepatic lobe is disrupted, with no major venous injury.", "IV", "III", "V", "IV includes three of four quarters. More than three quarters is V."], ["A pseudoaneurysm is contained inside the liver. What grade would the same lesion earn in the spleen?", "Liver III, spleen IV", "Liver IV, spleen III", "Both IV", "The liver vascular pair starts one grade earlier."], ["An 8 cm internal hematoma has no active leak. Liver versus spleen?", "Liver II, spleen III", "Both III", "Both II", "Eight falls between the 5 cm spleen cutoff and 10 cm liver cutoff."], ["A hepatic crack is 3 cm deep and 9 cm long with no other injuries.", "II", "I", "III", "Exactly 3 cm is still II when length is at most 10 cm."], ["A 2 cm crack is 6 cm long. Arterial contrast from the liver is growing in the peritoneal cavity.", "IV", "II", "III", "Active escape outranks the cut. A stable adult warrants urgent angiographic assessment, while persistent hemorrhagic shock calls for surgery."], ["Half a lobe is disrupted. The adult remains stable, has no arterial blush or other operative indication, and rescue is immediately available.", "Monitored nonoperative care", "Routine embolization for grade IV alone", "Immediate major resection", "Physiology and bleeding source drive treatment. The grade predicts risk."], ["After blunt trauma, shock persists despite transfusion. There is free abdominal fluid and suspected hepatic hemorrhage.", "Urgent laparotomy and hemorrhage control", "Transfer to angiography first", "Wait for a complete grading scan", "Do not delay source control for grading. Press and pack as resuscitation continues."], ["Major liver hemorrhage persists despite initial compression and packing. How can you temporarily test inflow?", "Occlude the portal triad", "Clamp only the hepatic artery", "Mobilize the liver blindly", "A Pringle maneuver interrupts portal venous and hepatic arterial inflow. Posterior bleeding despite control raises concern for major outflow injury."]].forEach(([q,right,w1,w2,why],j)=>{let opt=shuffle([right,w1,w2]);a.push({id:'liver-heist-'+j,i,label:'Liver heist · practice',q,opt,key:opt.indexOf(right),why:'<b>'+right+'</b><p>'+why+'</p>'})})
 if(o.board){
 a.push(...caseRows(o,i))
 if(o.id==='ureter')a.push({id:'ureter-middle',i,label:'Repair by location',q:'A stable adult has a short midureteral transection. After debridement the healthy ends meet without tension. Which repair is preferred?',opt:['Stented ureteroureterostomy','Boari flap','Transureteroureterostomy'],key:0,why:'Middle → Meet. Join the two viable ends over a stent. A longer gap would change the reconstruction.'})
 a.push({id:i+'-contrast',label:'Compare',i,q:o.board.ask,opt:[],key:-1,why:o.board.explain+'<div class=note>'+o.board.take+'</div>'})
 if(o.opQ)o.opQ.forEach((stem,j)=>a.push({id:i+'-operative'+j,i,label:'Operative findings',q:stem+'. What grade at prompt exploration?',opt:names,key:j,why:'<b>'+names[j]+'</b> · '+o.op[j]+'. Use the operative column here.'}))
 }
 const dx=o.decision
 a.push({id:'decision-'+o.id,i,label:'Beyond the grade',q:dx.q,opt:[],key:-1,why:dx.a+'<p><a class=smalllink href="'+href(i,'treatment')+'">Compare treatment options →</a></p>'})
 return a
}
const pictureSets=db.map(memorySet)
const coreSets=db.map(core),spleenExtra=bank.map(([q,opt,key,why],j)=>({id:'s-'+j,i:0,q,opt,key,why,label:j<47?'Decision bank':'Spleen Heist'}))
const all=coreSets.flat().concat(spleenExtra,pictureSets.flat())
function progress(i){let a=coreSets[i];return a.filter(q=>stats[q.id]==='ok').length+' / '+a.length}
function decisionCard(i){
 const o=db[i],x=o.decision
 return `<article class="decide"><div class=row><small>What changes treatment?</small><a class="push smalllink" href="#trauma/decisions">All 57 decisions →</a></div><h2>${x.title}</h2>
 ${x.cue?'<p class="decisioncue"><b>'+x.cue+'</b></p>':''}
 <div class="pair">${[0,1].map(j=>`<section><h3>${x.paths[j][0]}</h3><p>${x.paths[j][1]}</p></section>`).join('')}</div>
 ${openBox('Test yourself · '+x.q,'<p>'+x.a+'</p>')}
 <div class="row decisionrefs"><a class=smalllink href="${href(i,'questions')}/decision">Practice this case →</a>${openBox('Sources',list(x.refs.map(([name,url])=>'<a href="'+url+'" rel="noopener" target="_blank">'+name+' ↗</a>'))+'<a href="'+href(i,'caveats')+'">More sources and exceptions</a>')}</div></article>`
}
let decisionRegion='',decisionFilter='',decisionTerm=''
function decisionIndex(){
 document.title='Treatment decisions · ABSITE Atlas'
 main.innerHTML=`<div class=shell>
 <section class="overview"><small>Management review · 57 guides</small><h1>Beyond the grade</h1><p>Which finding changes the next step? Compare two clinical situations, then try a case. Adult trauma unless specified.</p>
 <div class=row><a class="btn primary" href="#trauma/decision-quiz">10 decision cases →</a><a class=btn href="#trauma/review">Review missed questions</a></div></section>
 <div class="row" style="margin-bottom:16px"><b>Start with anatomy</b>${[3,5,9,13,21,22].map(i=>'<a class="btn" href="'+href(i,'treatment')+'">'+db[i].n+' →</a>').join('')}</div>
 <p><b>37 expanded</b> · Added a procedure, management option, threshold or clinical exception. <b>20 reinforced</b> · Brought an existing distinction into the treatment comparison. Both groups include a new case in each guide.</p>
 <div class="row decisionfilters"><input aria-label="Search decisions" type=search id=decQ placeholder="Find an organ or procedure…" data-input="8"><select aria-label="Region" id=decR data-change="9"><option value="">All regions</option>${regions.map(g=>'<option>'+g+'</option>').join('')}</select><select aria-label="Review type" id=decF data-change="10"><option value="">All guides</option><option value="E">Expanded</option><option value="R">Reinforced</option></select></div>
 <p class=muted role=status id=decTotal></p><div id=decList></div><p class=muted>These are selected teaching examples. Clinical teams also consider associated injuries, local capabilities and the patient’s response to resuscitation. See each guide for sources.</p></div>`
 $('decQ').value=decisionTerm;$('decR').value=decisionRegion;$('decF').value=decisionFilter;decisionResults()
}
function decisionResults(){
 let hits=db.filter(o=>(!decisionRegion||decisionRegion===o.region)&&(!decisionFilter||decisionFilter===o.decision.type)&&[o.n,o.region,o.decision.title,...o.decision.paths.flat(),o.decision.q,o.decision.a].join(' ').toLowerCase().includes(decisionTerm.trim().toLowerCase()))
 $('decTotal').textContent=hits.length+' of 57 guides'
 $('decList').innerHTML=regions.map(g=>{
 let items=hits.filter(o=>o.region===g)
 return items.length?'<h2 class=category>'+(g==='WSES'?'World Society of Emergency Surgery':g)+'</h2>'+items.map(o=>{
 const i=db.indexOf(o)
 return `<div class="decisionrow"><a href="${href(i,'treatment')}"><strong>${o.n}</strong><span>${o.decision.title}</span></a><small>${o.decision.type==='E'?'Expanded':'Reinforced'}</small><a class=btn aria-label="Practice ${o.n}" href="${href(i,'questions')}/decision">Case →</a></div>`
 }).join(''):''
 }).join('')||'<button data-click="11">Clear filters</button>'
}

function home(){
let misses=all.filter(q=>stats[q.id]==='miss').length
main.innerHTML='<div class=hero><div><small>Surgical education &nbsp; / &nbsp; Trauma</small><h1>Trauma Atlas</h1><p>33 organ injury scales and 24 companion guides. Start with a drawing, recall the grade, then decide what changes care.</p><div class=row><a class="btn primary" href="'+href(recent)+'">'+(recent||Object.keys(stats).length?'Resume · '+db[recent].n:'Start with the spleen')+' →</a><a class=btn href="#trauma/mixed">10 mixed cases</a><a class=btn href="#trauma/decisions">Beyond the grade →</a>'+(misses?'<a class=btn href="#trauma/review">Review '+misses+' missed</a>':'')+'</div></div>'+art(recent)+'</div><div class=layout><div class=rail id=rail></div><div style="min-width:0"><div class=row><input class=search id=search type=search aria-label="Search topics" placeholder="Find an organ, scale or mnemonic…" data-input="12"><span id=total class="push muted"></span></div><div id=cards></div></div></div><footer>American Association for the Surgery of Trauma organ scales and selected clinical classifications. For exam practice. The fractions show clinical questions marked correct on this browser when local storage is available. Progress does not sync across devices.</footer>'
$('search').value=term;catalog()}
function catalog(){
let groups=['All',...regions],hits=db.map((o,i)=>i).filter(i=>(reg==='All'||reg===db[i].region)&&[db[i].n,db[i].t,db[i].s,db[i].region,aliases[i]||''].join(' ').toLowerCase().includes(term.toLowerCase().trim()))
$('rail').innerHTML='<small>Browse by topic</small>'+groups.map((g,j)=>'<button class="'+(reg===g?'on':'')+'" data-click="13|'+j+'">'+g+'<span>'+db.filter(o=>j===0||o.region===g).length+'</span></button>').join('')
$('total').textContent=hits.length+' guides'
let pages=Math.ceil(hits.length/9);hits=hits.slice(9*pagination,9*pagination+9);$('cards').innerHTML=regions.map(g=>{let a=hits.filter(i=>db[i].region===g);return !a.length?'':'<h3 class=category>'+(g==='WSES'?'World Society of Emergency Surgery':g)+'</h3><div class=grid>'+a.map(i=>'<a class=card href="'+href(i)+'"><div class=row>'+art(i)+'<div class="push dot">'+progress(i)+'</div></div><strong>'+db[i].n+'</strong><span>'+db[i].t+'</span></a>').join('')+'</div>'}).join('')||'<p class=note>No matching guide. Try a shorter term or choose a topic.</p>'
if(pages>1)$('cards').innerHTML+='<div class="row pages"><button data-click="14" '+(pagination===0?'disabled':'')+'>← Previous</button><span class=muted>Page '+(pagination+1)+' of '+pages+'</span><button class=push data-click="15" '+(pagination===pages-1?'disabled':'')+'>Next →</button></div>'}
function paginate(n){pagination+=n;catalog();$('search').scrollIntoView()}
function filter(j){pagination=0;reg=['All',...regions][j];term='';$('search').value='';catalog()}
const aliases={2:'bile gallbladder',15:'carotid jugular',18:'pulmonary',23:'limb',33:'GCS',34:'AIS ISS NISS',38:'BCVI Denver Biffl',40:'ISNCSCI ASIA AIS',41:'TLICS',43:'BTAI SVS',47:'pelvis pelvic world society of emergency surgery',48:'open fracture',49:'MESS',51:'TBSA nines Lund Browder',52:'cold injury'}
function render(){
 clearInterval(timer);clock=false
 const [slug,sub,ref]=location.hash.slice('#trauma/'.length).split('/')
 idx=db.findIndex(o=>o.id===slug);d=db[idx];tab=tabs.find(x=>x.toLowerCase()===sub)||'Mnemonic';step=0
 $('jump').innerHTML='<option value="">Jump to a guide…</option>'+regions.map(r=>'<optgroup label="'+r+'">'+db.map((o,i)=>o.region===r?'<option value="'+href(i)+'" '+(idx===i?'selected':'')+'>'+o.n+'</option>':'').join('')+'</optgroup>').join('')
 document.title=(d?d.n+' · ':'')+'Trauma | ABSITE Atlas'
 window.scrollTo(0,0)
 if(slug==='decisions'){decisionIndex();return}
 if(slug==='decision-quiz'){main.innerHTML='<div class=shell><a class=smalllink href="#trauma/decisions">← All decisions</a><h1>Beyond the grade</h1><div id=panel></div></div>';kind='decisions';start();return}
 if(slug==='mixed'||slug==='review'){main.innerHTML='<div class=shell><h1>'+(slug==='mixed'?'Mixed practice':'Missed questions')+'</h1><div id=panel></div></div>';kind=slug;start();return}
 if(!d){location.replace('#trauma');return}
 recent=idx;save()
 main.innerHTML='<div class=shell><div class=row><span class=muted>'+d.region+'</span><small class=push>'+d.tag+'</small></div><h1 style="margin:16px 0 0">'+d.n+'</h1><nav aria-label="Study sections">'+tabs.map(t=>'<a '+(t===tab?'class=active aria-current=page':'')+' href="'+href(idx,t.toLowerCase())+'">'+t+'</a>').join('')+'</nav><div id=panel></div><footer>Original exam-style practice for surgical trainees. Adult trauma unless specified. Check injury mechanism, local resources and current protocols before applying a management option. <a href="'+href(idx,'caveats')+'">Sources & exceptions ↗</a></footer></div>'
 if(tab==='Mnemonic')board()
 if(tab==='Questions'){kind=ref==='decision'?'Single':memoryJump&&d.board?'Drawing':'Core';memoryJump=false;start()}
 if(tab==='Grading')$('panel').innerHTML='<article><small>Reference</small><h2>'+(idx<33?'Grade the injury':'Classification guide')+'</h2>'+(d.op?'<p>Blunt injury · initial computed tomography findings</p>':'')+table([idx<33?'Grade':'Category','Distinguishing finding'],d.g.map(r=>r.slice(0,2)))+(d.pen?openBox('Penetrating injury · imaging clues','Assumes the tract enters the peritoneal or retroperitoneal compartment. Look at the entire pattern. Isolated air or fluid alone may be nonspecific.'+table(['Grade','Imaging anchor'],d.pen.map((v,i)=>[d.g[i][0],v]))):'')+'<div class=note>'+d.v+'</div><a class=btn href="'+href(idx,'questions')+'">Test this guide →</a></article>'+(!idx?openBox('More grading detail',archive.s2):'')
 if(tab==='Treatment')$('panel').innerHTML='<article><small>Management</small><h2>'+(idx<33?'What changes care?':'How to use this system')+'</h2><div class="note warn">'+(idx<33?'For a stable patient without another indication for surgery, use the options below. Uncontrolled bleeding, threatened airway, ischemia or peritonitis require immediate assessment and source-specific action.':'This classification supports the clinical assessment. The category alone does not prescribe a procedure.')+'</div>'+table([idx<33?'Grade':'Category','Management or clinical priority'],d.g.map(r=>[r[0],r[3]]))+'<div class=note><b>Decision point</b><br>'+d.q+'<p>'+d.a+'</p>'+d.x+'</div></article>'+(!idx?['Adult pathway','Operative technique','Recovery and delayed bleeding','Pediatric differences'].map((t,j)=>openBox(t,archive['s'+(4+j)])).join(''):'')
 if(tab==='Caveats')$('panel').innerHTML='<article><small>Exceptions & exam traps</small><h2>Before you commit</h2><p>'+d.v+'</p><div class=note>'+d.x+'</div>'+(idx<33?'<p>These are high-yield examples. For formal coding, use the original table for borderline measurements, combined injuries, bilateral injuries and operative or pathology modifiers.</p>':'')+(idx<2?'<p><b>Children with blunt solid-organ injury</b> · After resuscitation, physiology and ongoing blood loss drive intervention. A stable child with arterial blush alone does not automatically need embolization.</p>':'')+'<div class=ref><h3>Source notes</h3>'+list(d.r.map(([name,url])=>'<a target="_blank" rel="noopener" href="'+url+'">'+name+'</a>'))+'</div></article>'+(!idx?openBox('Original spleen references',archive.s11,!!ref)+openBox('Shared memory framework',archive.s1):'')
 if(!idx&&['Grading','Treatment','Caveats'].includes(tab))$('panel').innerHTML+=openBox('Abbreviations in the original notes',glossary)
 if(idx===1&&tab==='Treatment')extraTreatment();
 if(d.board&&tab==='Treatment')drillLoad()
 if(d.id==='ureter'&&tab==='Treatment')$('panel').insertAdjacentHTML('afterbegin',ureterMap())
 if(d.board&&tab==='Grading'){
 if(d.op)$('panel').insertAdjacentHTML('beforeend',openBox('At operation · grade the findings directly',table(['Grade','Operative anchor'],d.op.map((v,j)=>[d.g[j][0],v]))+'<p>Use the findings in the appropriate column. An imaging grade does not replace the operative assessment.</p>',true))
 $('panel').insertAdjacentHTML('beforeend',openBox('Common mix-up · '+d.board.ask,d.board.explain))
 }
 if(d.board&&tab==='Caveats')$('panel').insertAdjacentHTML('afterbegin','<aside class=note><b>'+d.board.ask+'</b><p>'+d.board.explain+'</p></aside>')
 if(idx===1&&tab==='Grading')$('panel').insertAdjacentHTML('beforeend',openBox('Two vascular shortcuts','A pseudoaneurysm is a contained arterial leak. An arteriovenous fistula is a direct artery-to-vein connection. Both qualify for III in the liver, versus IV in the spleen. Blood in the peritoneum alone does not prove active extravasation.'))
 if(tab==='Treatment'&&d.id!=='ureter')$('panel').insertAdjacentHTML('afterbegin',decisionCard(idx))
 if(tab==='Treatment'&&d.id==='ureter')$('panel').insertAdjacentHTML('afterbegin','<div class="row noprint"><a class=smalllink href="#trauma/decisions">All 57 decisions →</a><a class="push smalllink" href="#trauma/ureter/questions/decision">Practice this case →</a></div>')
 if(tab==='Grading'||tab==='Caveats')$('panel').insertAdjacentHTML('afterbegin','<div class=note><a href="'+href(idx,'treatment')+'"><b>'+d.decision.title+'</b> Compare treatment options →</a></div>')
 if(tab!=='Questions'){
let linked=[[0,1,53,54],[1,0,54,53],[2,3,5],[3,5,56],[4,5,21],[5,3,56],[6,7,8],[7,6,9],[8,6,7],[9,7,28],[10,11,55],[11,10,12],[12,13,47],[13,12,47],[14,10,44],[15,38,39],[16,18,20],[17,19,18],[18,16,19],[19,43,17],[20,16,4],[21,5,19],[22,44,10],[23,48,49],[24,25,27],[25,24,47],[26,27,24],[27,26,24],[28,29,9],[29,28,47],[30,31,32],[31,30,32],[32,13,31],[33,35,36],[34,33,49],[35,36,33],[36,35,33],[37,38,39],[38,15,39],[39,15,38],[40,41,42],[41,42,40],[42,41,40],[43,19,17],[44,22,10],[45,46,47],[46,45,47],[47,45,46],[48,49,23],[49,48,23],[50,51,52],[51,50,52],[52,50,51],[53,0,54],[54,1,53],[55,10,11],[56,3,5]][idx]
root.querySelector('footer').insertAdjacentHTML('beforebegin','<div class="row noprint" style="margin-top:22px"><small>Compare</small>'+linked.slice(1).map(k=>'<a class=btn href="'+href(k,tab.toLowerCase())+'">'+db[k].n+' →</a>').join('')+'</div>')
}
if(ref&&ref.startsWith('ref'))root.getElementById('r'+ref.slice(3))?.scrollIntoView()
}
const originalSteps=[["Crack the safe", "Draw a spleen-shaped safe and a thief with three marks on his crowbar.", "I measure how deep the crack goes. The first and third marks frame grade II.", "Exactly 3 cm deep?", "II. A laceration under 1 cm is I, 1 through 3 cm is II, and over 3 cm is III, assuming no higher findings."], ["Add the crescent moon", "Draw a crescent over the thief. Write 10–50%.", "The moon hugs the surface. Blood trapped under the capsule can flatten the spleen underneath.", "A crescent covers exactly half the surface. Which grade?", "II. Under 10% is I, 10–50% is II and over 50% is III. Free fluid around the spleen usually does not indent it."], ["Steal the collection", "Put the $5 collection tray inside the safe.", "I measure the collection across. The moment I collect five, I’m in III.", "Is there a grade I intraparenchymal hematoma?", "No. A blood collection within splenic tissue starts at II below 5 cm. At 5 cm or more it reaches III."], ["Call the police", "Draw the officer beside two spleens. Draw active bleeding inside IV and escaping from V.", "The officer checks the boundary. Is contrast actively leaking beyond the capsule?", "Does any blood inside mean IV?", "No. The drop represents active leaking contrast. A static hematoma follows the size rules. A pseudoaneurysm or an arteriovenous fistula also qualifies for IV. A shattered spleen is V."], ["Give the officer a coil", "Put a coil in the officer’s hand and write I through V below him.", "I and II watch. III watches closely. IV and V call for the coil if stable. Persistent shock from abdominal bleeding means surgery.", "Does a stable grade V automatically lose the spleen?", "No. Angiography with possible embolization is an option in a capable center with surgery immediately available. Instability or diffuse peritonitis changes the decision."], ["Your 60-second redraw", "Hide the board. Draw the moon, crowbar, tray, two drops and coil. Add five treatment lines. Then show the board and check yourself.", "Under a crescent moon, a thief cracks the spleen safe for the $5 collection. The officer checks for escaping contrast and brings a coil.", "Which three measurements go with the scene?", "Depth of the crack, percent surface under the crescent, diameter of the inside collection. Then check for vascular injury and loss of perfusion."]]
const liverSteps=[
['Start in the middle · II','Draw your thief with a three-notch crowbar under the crescent moon. Put a $10 bill in the safe.','Grade II is the familiar middle. Crack 1–3 cm deep and at most 10 cm long. Crescent 10–50% of the surface. Collection under 10 cm across.','Which organ takes a $5 tray and which takes $10?','Spleen 5 cm, liver 10 cm. The liver also uses 10 cm for the length limit of a grade II tear.'],
['Slide left to I or right to III','Write I and III on either side of II. Under I put two small marks. There is no grade I internal collection.','I is a scratch under 1 cm or a crescent under 10%. III breaks the upper depth, surface or collection limit, or ruptures a hematoma.','A 2 cm deep, 8 cm long crack plus a 60% crescent. Which wins?','III. The surface injury outranks the grade II tear. Do not add measurements together.'],
['The dye pack · III in, IV out','Draw a red dot in the safe, then draw it spilling over the edge. These are alternative scans.','Active contrast inside liver tissue is III. Active liver bleeding into the peritoneum is IV. A pseudoaneurysm or arteriovenous fistula also qualifies for III.','The spleen used IV inside and V outside. How do you switch organs?','Move the active-bleeding pair down one for liver. Free blood without demonstrated active escape does not establish IV.'],
['The vault door · four quarters','Divide ONE lobe into four quarters. Shade one, two or three. Draw a large V behind it.','IV has four quarters. Disrupt one through three of them for IV. More than three quarters is V. V also stands for the big veins behind the liver.','Exactly 75% of one lobe is disrupted. IV or V?','IV includes 75%. V requires more than 75% or injury to the retrohepatic inferior vena cava or central major hepatic veins. A subcapsular hematoma covering 75% is a different measurement.'],
['Check the pulse before choosing a tool','Put an eye, a coil and two packs beneath the vault. Keep the grade fixed while you change the patient.','Stable and quiet, watch. Stable with an arterial blush, call for a coil. Persistent shock from abdominal bleeding, operate and pack.','Can a grade IV liver injury be observed?','Yes. A stable adult with 50% lobe disruption, no ongoing bleeding and no other operative indication can receive monitored nonoperative care with immediate rescue available.'],
['At laparotomy · press, pack, Pringle, posterior','Put two hands around the liver and pinch the inflow. Trace the V behind it.','Press and pack while resuscitating. If major bleeding persists, temporarily occlude portal triad inflow. If posterior bleeding persists, suspect outflow injury.','Does continued bleeding with a Pringle maneuver prove a caval tear?','No. Check occlusion and possible aberrant arterial inflow. Brisk posterior bleeding points toward hepatic veins or retrohepatic cava. Maintain compression and get experienced help.']
]
function safeSVG(n,mini=false){
let show=(at,s)=>n>=at?s:''
return `<svg viewBox="${mini?'120 45 195 160':'0 0 424 '+(n<1?200:n<2?308:n<4?394:480)}" role="img" aria-label="Liver vault, three-notch crowbar, crescent, ten-dollar bill and quartered dial" class="vault">
<defs><pattern id="hatchL" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#00786a" stroke-width="2"/></pattern></defs>
<g stroke="#122e32" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="white">
<path d="M47 13Q7 32 44 61Q-6 60 12 25Q21 11 47 13Z" fill="#ffdb82"/>
<circle cx="53" cy="109" r="21"/><path d="M33 102l39 -3v12l-38 3Z" fill="#122e32"/><path d="M42 108h5m10 -1h5" stroke="white"/>
<path d="M53 131v31l-21 25m21 -25 22 25m-22 -42 31 -23m-31 21 -24 -9M73 130l79 -30m-52 13 5 13m11 -19 5 13m10 -18 5 13" fill="none"/>
${show(3,'<path d="M273 27l22 67 22 -67" fill="none" stroke="#2564a1" stroke-width="10"/>')}
<path d="M147 108l12 -10 -10 -12Q170 42 232 51Q277 54 321 67Q337 85 283 110L239 122Q207 176 154 172Q125 164 147 108Z" fill="#fff4db"/>
<path d="M148 88l16 10 -18 12" stroke="#bb402f" fill="none"/>
<rect x="165" y="77" width="63" height="38" rx="4" stroke="#00786a" fill="#d8f4e4"/>
<circle cx="201" cy="142" r="15"/>
${show(3,'<path d="M186 142h30m-15 -15v30"/><circle cx="367" cy="114" r="34"/><path d="M367 80a34 34 0 1 1-34 34h34Z" fill="url(#hatchL)"/><path d="M333 114h68m-34 -34v68"/>')}
</g>
<g font-family="system-ui" font-size="15" text-anchor="middle" fill="#13383a" font-weight="700">
<text x="108" y="24">Crescent</text><text x="108" y="44">10–50%</text><text x="111" y="79">1–3 cm</text><text x="196" y="103" fill="#006b60" font-size="22">$10</text>
<text x="215" y="193">II · the middle</text>
${show(3,'<text x="348" y="19" fill="#2564a1">V · veins</text><text x="367" y="168">IV · ¼–¾</text>')}
${show(1,`<rect y="204" width="424" height="98" rx="10" fill="#eef6f2"/><text x="151" y="223">I</text><text x="246" y="223">II</text><text x="358" y="223">III</text>
${[['Depth · cm','&lt;1','1–3','&gt;3'],['Surface %','&lt;10','10–50','&gt;50'],['Inside · cm','—','&lt;10','&gt;10']].map((r,j)=>r.map((v,k)=>'<text x="'+[57,151,246,358][k]+'" y="'+(246+j*23)+'">'+v+'</text>').join('')).join('')}`)}
${show(2,'<g stroke="#123838" fill="none" stroke-width="3"><ellipse cx="48" cy="347" rx="33" ry="23"/><ellipse cx="240" cy="347" rx="33" ry="23"/><path d="M239 347l45 18" stroke="#bb402f" stroke-width="5"/></g><g fill="#bb402f"><circle cx="48" cy="347" r="8"/><circle cx="290" cy="368" r="5"/></g><text x="138" y="351">III · inside</text><text x="355" y="351">IV · outside</text><text x="212" y="389" font-size="13">Active contrast leakage</text>')}
${show(4,'<g fill="none" stroke="#173d3a" stroke-width="4"><path d="M43 430q29 -35 58 0q-29 35 -58 0Z"/><circle cx="72" cy="430" r="8"/><path stroke="#007467" d="M184 430h12c0 -24 32 -24 32 0s-25 20 -25 0s17 -11 17 0"/><path d="M325 411h27v34h-27ZM358 416h25v30h-25Z"/></g><text x="72" y="470">Watch</text><text x="211" y="470">Coil</text><text x="355" y="470">Pack</text>')}
</g></svg>`
}
function liverBoard(){
let [title,draw,say,q,a]=liverSteps[step]
$('panel').innerHTML=`<article><div class=row><small>Draw from memory · ${step+1} of 6</small><button class=push id=clock data-click="0">${clock?'Reveal':'60-second redraw'}</button></div><h2>The $10 Liver Heist</h2>${clock?'<div class=blank></div>Draw the safe, label grades I–V, then choose three treatment tools.':`<div class=vaultGrid><div>${safeSVG(step)}</div><div><h3>${title}</h3><p><b>Draw</b> · ${draw}</p><p>${say}</p>${openBox(q,a)}<div class=row><button ${step?'':'disabled'} data-click="2">Back</button>${step<5?'<button class=primary data-click="4">Next cue →</button><button data-click="16">Full board</button>':'<button data-click="3">Restart</button><a class="btn primary" href="#trauma/liver/treatment">Try treatment →</a>'}</div></div></div>`}</article>${clock?'':'<div class=note><b>Say it aloud</b> · Two is the middle. Three stays in. Four spills out or counts quarters. Five is over three quarters or the big veins.</div>'}`
}
const decisions=[
['Stable · quiet','Blood pressure holds without transfusion. No arterial leak, no peritonitis and no other surgical indication.','Close observation','Monitor with serial examinations and hemoglobin checks where blood, angiography and surgery are immediately available. Grade IV alone does not mandate laparotomy.'],
['Stable · blush','Pressure still holds. Arterial contrast is now escaping from the liver. No other surgical indication.','Angiography','Call interventional radiology promptly for angiography and possible selective embolization. A coil represents arterial control. It cannot fix a major hepatic venous tear.'],
['Persistent shock','Despite blood resuscitation, shock persists from intra-abdominal hemorrhage.','Laparotomy','Proceed urgently to operative control while resuscitation continues. Do not delay for angiography. Start with manual compression and perihepatic packing.']]
function changeLiver(j){
let x=decisions[j]
$('lDecision').innerHTML='<div class=row>'+decisions.map((r,k)=>'<button class="'+(j===k?'on':'')+'" data-click="17|'+k+'">'+r[0]+'</button>').join('')+'</div><p style="margin-top:15px">'+x[1]+'</p>'+decisions.map((r,k)=>'<button class=choice data-click="18|'+j+'|'+k+'">'+r[2]+'</button>').join('')+'<div id=lAnswer aria-live=polite></div>'
}
function judgeLiver(j,k){$('lAnswer').innerHTML='<div class=note><b>'+(j===k?'Correct':'Reconsider')+' · '+decisions[j][2]+'</b><br>'+decisions[j][3]+'</div>'}
function extraTreatment(){
$('panel').insertAdjacentHTML('afterbegin','<article><small>Adult blunt trauma · change one finding</small><h2>Same grade IV. Three decisions.</h2><p>Half of the right lobe is disrupted. Choose a scenario, then choose your next step.</p><div id=lDecision></div></article><br>')
changeLiver(0)
$('panel').insertAdjacentHTML('beforeend',openBox('At laparotomy · press, pack, Pringle, posterior','<ol><li><b>Press</b> · Compress the injury manually while the team resuscitates and assesses other bleeding sources.</li><li><b>Pack</b> · Use perihepatic packs to restore compression without obstructing caval return. Avoid an initial major liver resection when possible.</li><li><b>Pringle</b> · If major hemorrhage persists, temporarily occlude the portal triad. Improvement suggests hepatic arterial or portal venous inflow. Control the source selectively.</li><li><b>Posterior</b> · Continued bleeding from behind the liver suggests major hepatic vein or retrohepatic inferior vena cava injury. Maintain tamponade, check inflow control and seek experienced help. Avoid blind mobilization.</li></ol><p>After damage control, residual arterial bleeding may need embolization once stabilized.</p>',true))
}

function board(){if(d.board)return teachBoard();if(idx===1)return liverBoard();
 let s=idx?d.c.length:6
let challenges=d.g.map((r,j)=>openBox(r[2]+(r[2].startsWith('Which')?'?':' · recall'),'<b>'+r[0]+'</b> · '+r[1]+'<p>'+r[3]+'</p>'))
 $('panel').innerHTML='<article><div class=row><small>Whiteboard • '+(clock?'redraw':(step+1)+' of '+s)+'</small><button class=push data-click="0" id=clock>'+(clock?'Show board':'60-second redraw')+'</button></div>'+(clock?'<div class=blank></div><p>Draw the scene, label the boundaries and say what changes management. Use paper or a whiteboard.</p>':'<h2>'+d.t+'</h2><div class="board '+(idx?'':'heist')+'">'+art(idx)+'<div><p class=story>'+d.s+'</p>'+d.c.slice(0,step+1).map((c,i)=>'<div class=cue><em>'+(i+1)+'</em>'+c+'</div>').join('')+'</div></div><div class=row><button data-click="2" '+(step===0?'disabled':'')+'>Back</button>'+(step<s-1?'<button class=primary data-click="4">Reveal next →</button><button data-click="19">Full board</button>':'<a class="btn primary" href="'+href(idx,'treatment')+'">Treatment →</a><button data-click="3">Restart</button>')+'</div>')+'</article>'+(!clock?openBox('From drawing to grade · '+d.g.length+' recall checks',challenges.join(''))+openBox('Explain the decision','<p>'+d.q+'</p>'+openBox('Reveal decision',d.a+' '+d.x))+(!idx?openBox('More recall prompts',archive.s10):''):'')
if(!idx&&!clock){
let [title,draw,say,q,a]=originalSteps[step]
root.querySelector('.heist>div:last-child').innerHTML='<h3>'+title+'</h3><p><b>Draw</b> · '+draw+'</p><p><b>Say</b> · '+say+'</p>'+openBox(q,a)
let picture=root.querySelector('.heist .art')
picture.style.position='relative'
for(let [until,x,y,w,h] of [[1,0,14,21.7,36],[2,32,58,15,19],[2,29,76,18,15],[3,57.5,17,42.5,83],[4,69,69,8,24]]){
 if(step<until)picture.insertAdjacentHTML('beforeend','<span style="position:absolute;background:white;left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></span>')}
}
}
function toggleClock(){clearInterval(timer);clock=!clock;if(!clock)step=idx?d.c.length-1:5;board();if(clock){let t=60;$('clock').textContent='Reveal · 60 s';timer=setInterval(()=>{t--;$('clock').textContent='Reveal · '+t+' s';if(t===0)toggleClock()},1000)}}
function start(){
 pos=0
 if(kind==='decisions')quiz=shuffle(coreSets.map(set=>set.find(q=>q.id.startsWith('decision-')))).slice(0,10)
 else if(kind==='Single')quiz=coreSets[idx].filter(q=>q.id.startsWith('decision-'))
 else if(kind==='mixed')quiz=shuffle(coreSets).slice(0,10).map(set=>shuffle(set)[0])
 else if(kind==='review')quiz=shuffle(all.filter(q=>stats[q.id]==='miss'))
 else if(kind==='Core')quiz=shuffle(coreSets[idx])
 else if(kind==='Drawing')quiz=shuffle(pictureSets[idx])
 else quiz=shuffle(kind==='Heist'?spleenExtra.slice(47):spleenExtra.slice(0,47))
 question()
}
function question(){
 window.scrollTo(0,0);answered=false
 let q=quiz[pos],top=idx===0?'<div class=row>'+['Core','Heist','Decision bank'].map((t,j)=>'<button class="'+(kind===t?'on':'')+'" data-click="20|'+t+'">'+t+' · '+[coreSets[0].length,24,47][j]+'</button>').join('')+'</div><br>':''
 if(d?.board&&['Core','Drawing'].includes(kind))top='<div class=row><button id=clinicalTab class="'+(kind==='Core'?'on':'')+'">Clinical cases · '+coreSets[idx].length+'</button><button id=drawingTab class="'+(kind==='Drawing'?'on':'')+'">Drawing recall · '+pictureSets[idx].length+'</button></div><br>'
 if(kind==='Single')top='<p><a class=smalllink href="#trauma/decisions">← All decisions</a></p>'
 if(!q){$('panel').innerHTML=(kind==='Single'?'<article><h2>Case complete</h2><div class=row><a class=btn href="'+href(idx,'treatment')+'">Review treatment</a><a class=btn href="'+href(idx,'questions')+'">All questions</a><a class=btn href="#trauma/decisions">All decisions</a></div></article>':'<article><h2>'+(quiz.length?'Round complete':'No missed questions')+'</h2><p>'+quiz.filter(x=>stats[x.id]==='ok').length+' of '+quiz.length+' marked correct this round based on the latest answer.</p><div class=row><button data-click="21">New round</button><a class=btn href="#trauma/review">Review misses</a><a class=btn href="#trauma">Home</a></div></article>');return}
 $('panel').innerHTML=top+'<article><div class=row><small>'+db[q.i].n+' · '+q.label+'</small><span class="push dot">'+(pos+1)+' / '+quiz.length+'</span></div><div class=question>'+q.q+'</div><div id=options>'+(q.opt.length?q.opt.map((o,j)=>'<button class=choice data-click="22|'+j+'">'+o+'</button>').join(''):'<button class=primary data-click="23">Reveal reasoning</button>')+'</div><div id=result aria-live=polite></div><div class=rule></div><div class=row><button '+(!pos?'disabled':'')+' data-click="24">Previous</button><button class=push data-click="25">'+(pos===quiz.length-1?'Finish':'Skip →')+'</button></div></article>'+(!idx?openBox('Abbreviations in the original cases',glossary)+openBox('Paired cases',archive.s9):'')
}
function mark(ok){stats[quiz[pos].id]=ok?'ok':'miss';writeResult(quiz[pos].id,ok);$('status').textContent=ok?'Marked correct':'Saved for review'}
function answer(n){
 if(answered)return;answered=true;let q=quiz[pos]
 ;[...$('options').children].forEach((e,j)=>{e.disabled=true;if(n>=0){if(j===q.key)e.classList.add('yes');else if(j===n)e.classList.add('no')}})
 $('result').innerHTML='<div class=note><h3>'+(n<0?'Reasoning':n===q.key?'Correct':'Review this clue')+'</h3>'+q.why+'</div><div class=row>'+(n<0?'<button data-click="26">Missed it</button><button data-click="27">Got it</button>':'')+'<span id=status class=muted></span><button class="push primary" data-click="25">'+(pos===quiz.length-1?'Finish':'Next →')+'</button></div><p><a class=smalllink href="'+href(q.i,'caveats')+'">Sources & exceptions ↗</a></p>'
 if(n>=0)mark(n===q.key);let advance=root.querySelector('#panel article .rule+.row button:last-child');advance.textContent=pos===quiz.length-1?'Finish':'Next →'
}
const glossary='Computed tomography (CT) · focused assessment with sonography for trauma (FAST) · contrast-enhanced ultrasound (CEUS) · nonoperative management (NOM) · splenic artery embolization (SAE) · interventional radiology (IR) · pseudoaneurysm (PSA) · arteriovenous fistula (AVF) · operating room (OR) · hemoglobin (Hb) · low-molecular-weight heparin (LMWH) · venous thromboembolism (VTE) · American Association for the Surgery of Trauma (AAST) · World Society of Emergency Surgery (WSES) · American Pediatric Surgical Association (APSA) · Eastern Association for the Surgery of Trauma (EAST).'
main.addEventListener('click',e=>{if(['clinicalTab','drawingTab'].includes(e.target.id)){kind=e.target.id==='clinicalTab'?'Core':'Drawing';start()}})


const callbacks=[
function(v0,v1){toggleClock()},
function(v0,v1){step=v0;board()},
function(v0,v1){step--;board()},
function(v0,v1){step=0;board()},
function(v0,v1){step++;board()},
function(v0,v1){beginMemory()},
function(v0,v1){drill(v0)},
function(v0,v1){judge(v0,v1)},
function(v0,v1){decisionTerm=this.value;decisionResults()},
function(v0,v1){decisionRegion=this.value;decisionResults()},
function(v0,v1){decisionFilter=this.value;decisionResults()},
function(v0,v1){decisionTerm=decisionRegion=decisionFilter='';decisionIndex()},
function(v0,v1){pagination=0;term=this.value;reg='All';catalog()},
function(v0,v1){filter(v0)},
function(v0,v1){paginate(-1)},
function(v0,v1){paginate(1)},
function(v0,v1){step=5;board()},
function(v0,v1){changeLiver(v0)},
function(v0,v1){judgeLiver(v0,v1)},
function(v0,v1){step=idx?d.c.length-1:5;board()},
function(v0,v1){kind=v0;start()},
function(v0,v1){start()},
function(v0,v1){answer(v0)},
function(v0,v1){answer(-1)},
function(v0,v1){pos--;question()},
function(v0,v1){pos++;question()},
function(v0,v1){mark(false)},
function(v0,v1){mark(true)}
]
for(const type of ['click','input','change']){
 root.addEventListener(type,e=>{
 const el=e.target.closest('[data-'+type+']')
 if(!el||el.disabled)return
 const [id,...args]=el.dataset[type].split('|')
 callbacks[id].apply(el,args.map(s=>/^-?\d+$/.test(s)?Number(s):s))
 })
}
return {show(){refresh();render()},stop(){clearInterval(timer);clock=false},refresh}
}
