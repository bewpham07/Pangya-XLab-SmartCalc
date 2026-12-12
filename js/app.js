/* V5.1: Browser-only multi-club search; Acrisio vendor source unchanged.
 * Not calibrated to XLab: do not use displayed PB as physical grid units.
 */
(() => {
'use strict';
const $ = s=>document.querySelector(s);
const form=$('#form');
const CLUBS=[['_1W','1W'],['_2W','2W'],['_3W','3W'],['_2I','2I'],['_3I','3I'],['_4I','4I'],['_5I','5I'],['_6I','6I'],['_7I','7I'],['_8I','8I'],['_9I','9I'],['PW','PW'],['SW','SW'],['PT1','PT1'],['PT2','PT2']];
const SHOTS=['DUNK','TOMAHAWK','SPIKE','COBRA'];
// Course names grounded in Pangya XLab official course gallery; no invented per-hole yardages.
const COURSES=['ไม่ระบุสนาม','Desert Bones','Blue Lagoon','Blue Water','Sepia Wind','Wind Hill','Wiz Wiz','West Wiz','Blue Moon','Silvia Cannon','Ice Cannon','White Wiz','Shining Sand','Pink Wind','Deep Inferno','Ice Spa','Lost Seaway','Eastern Valley','Ice Inferno','Wiz City','Abbot Mine','Mystic Ruins','Grand Zodiac'];
for(const [value,label] of CLUBS){const op=document.createElement('option');op.value=value;op.textContent=label;$('#club').append(op);}
for(const c of COURSES){const op=document.createElement('option');op.value=c;op.textContent=c;$('#course').append(op);}
const defaultValues=Object.fromEntries(new FormData(form));
const holeSelect=$('#hole'),parSelect=$('#par'),pinSelect=$('#pin'),pinGroup=$('#pinGroup'),holeMessage=$('#holeMessage');
const finite=Number.isFinite;
function readNumber(raw,key,min,max) {
 if(raw[key]===''||raw[key]==null)throw Error('กรุณาระบุ '+key);
 const n=Number(raw[key]);
 if(!finite(n)||n<min||n>max)throw Error(key+' ต้องอยู่ในช่วง '+min+' ถึง '+max);
 return n;
}
function input(){
 const raw=Object.fromEntries(new FormData(form));
 const i={club:raw.club,mode:raw.mode,course:raw.course};
 for(const [name,min,max] of [['wind',0,20],['angle',0,359],['distance',.01,999],['height',-100,100],['maxrange',180,400],['ground',1,100],['slope',-100,100],['spin',-30,30],['curve',-30,30],['bonus',-20,60]])i[name]=readNumber(raw,name,min,max);
 i.powershot=raw.powershot==='auto'?'auto':Number(raw.powershot);
 if(i.powershot!=='auto'&&![0,1,2,3].includes(i.powershot))throw Error('Power Shot ไม่ถูกต้อง');
 if(!CLUBS.some(x=>x[0]===i.club))throw Error('ไม้ที่เลือกไม่ถูกต้อง');
 i.powerSlot=15+(i.maxrange-230-i.bonus)/2;
 if(i.powerSlot<0||i.powerSlot>100)throw Error('ระยะ 1W และโบนัสไม่สัมพันธ์กับ Power Slot ของ Acrisio');
 return i;
}
function player(i){return {pwr:i.powerSlot, options:{auxpart:i.bonus,mascot:0,card:0,ps_auxpart:0,ps_mascot:0,ps_card:0,total(ps){return this.auxpart+this.mascot+this.card+(ps?this.ps_auxpart+this.ps_mascot+this.ps_card:0)}}};}
function simulate(i,club,shot,ps){
 const info=CLUB_INFO[club];
 if(!info||!Object.hasOwn(SHOT_TYPE,shot))return null;
 const p=player(i);
 const args=[p,info,SHOT_TYPE[shot],ps,i.distance,i.height,i.wind,(360-i.angle)%360,i.ground,i.spin,i.curve,i.slope];
 let found=find_power(...args);
 if(!found||found.power===-1)return null;
 let converged=false;
 for(let j=0;j<35;j++){
   const next=find_power(...args,Math.atan2(found.desvio*1.5,i.distance),found.power);
   if(!next||next.power===-1)return null;
   const delta=Math.abs(next.desvio-found.desvio);
   found=next;
   if(delta<.05){converged=true;break;}
 }
 if(!converged)return null;
 const lateral=desvioByDegree(found.desvio,i.distance);
 const range=found.power_range;
 const percentage=found.power*100;
 const pb=lateral/YARDS_TO_PB;
 if(![lateral,range,percentage,pb].every(finite)||percentage<=0||percentage>100||range<=0)return null;
 // Safety filter: a solution with an implausibly short club range should not be recommended.
 // Conservative heuristic, NOT a validated XLab ball-flight limit.
 if(i.distance > range*(shot==='DUNK'?1.15:1.30))return null;
 return {club,shot,ps,power:percentage,aim:lateral,pb,range,nominal:range*found.power};
}
function candidates(i){
 if(i.mode==='selected')return [i.club];
 // Putters are a different rolling/putting model and are not used in the 4 flight-shot solver.
 // Keep them in manual selection and disclose the exclusion in UI/status.
 return CLUBS.filter(([key])=>!key.startsWith('PT')).map(x=>x[0]);
}
function rank(results,i){
 // Prefer normal-strength controllable shots (60-100%) and a smaller simulated deviation;
 // do NOT claim these scores represent an actual probability of hole-in-one.
 const score=r=>Math.abs(r.power-85)+Math.abs(r.aim)*.12+(r.shot==='DUNK'?0:2)+(r.ps?1:0);
 return results.sort((a,b)=>score(a)-score(b)||a.power-b.power);
}
function label(name){return (CLUBS.find(x=>x[0]===name)||[name,name])[1];}
const fmt=(v,n=2)=>v.toFixed(n);
function display(rows,attempted,i){
 const tbody=$('#shotTable');tbody.replaceChildren();
 if(!rows.length){$('#powerResult').textContent='—';$('#aimResult').textContent='—';$('#bestShot').textContent='—';$('#shotDetail').textContent='ไม่พบคำตอบในช่วงแรงตีที่รองรับ';const tr=tbody.insertRow(),td=tr.insertCell();td.colSpan=6;td.className='empty';td.textContent='ไม่พบช็อตที่คำนวณสำเร็จ';return;}
 const r=rows[0];$('#powerResult').textContent=fmt(r.power)+'%';$('#aimResult').textContent=(r.pb>=0?'+':'')+fmt(r.pb);$('#bestShot').textContent=label(r.club)+' · '+r.shot;$('#shotDetail').textContent='Power Shot '+['ปกติ','1PS','2PS','Item+15'][r.ps]+' · Offset '+fmt(r.aim)+' yd · ระยะโมเดล '+fmt(r.nominal)+' yd';
 for(const x of rows.slice(0,30)){
  const tr=tbody.insertRow();
  [label(x.club),x.shot,['ปกติ','1PS','2PS','Item'][x.ps],fmt(x.power)+'%',fmt(x.aim),(x.pb>=0?'+':'')+fmt(x.pb)].forEach(v=>{const td=tr.insertCell();td.textContent=v;});
 }
}
function status(message,error=false){$('#status').textContent=message;$('#status').classList.toggle('error',error);}
function remember(){try{localStorage.setItem('xlab-smartcalc-v51',JSON.stringify(Object.fromEntries(new FormData(form))));}catch{}}
function compass(){const a=Number(form.elements.namedItem('angle').value);if(finite(a)){$('#angleRead').textContent=a+'°';$('#arrow').style.transform='translate(-50%,-50%) rotate('+(a-90)+'deg)';$('#angleSlider').value=Math.round(a);const dial=$('#windDial');if(dial)dial.setAttribute('aria-valuenow',String(a));}}
try{const s=JSON.parse(localStorage.getItem('xlab-smartcalc-v51')||'null');if(s&&typeof s==='object'){for(const [k,v] of Object.entries(s)){const el=form.elements.namedItem(k);if(el&&v!==null)el.value=String(v);}}}catch{}
renderHole({keepInputs:true});

function initHoleList(){
 holeSelect.replaceChildren();
 holeSelect.add(new Option('เลือกหลุม',''));
 for(let i=1;i<=18;i++)holeSelect.add(new Option('หลุม '+i,String(i)));
}
function renderHole({keepInputs=false}={}){
 const course=$('#course').value,hole=Number(holeSelect.value);
 const db=window.XLAB_HOLE_DATA?.[course],record=hole&&db?db.par[hole-1]:null;
 const confirmedPar=record===3||record===4||record===5;
 if(!keepInputs)parSelect.value=confirmedPar?String(record):'unknown';
 const par=Number(parSelect.value);
 const pins=par===3&&record===3?db?.pins?.[hole]:null;
 pinSelect.replaceChildren();pinSelect.add(new Option('ไม่ใช้ค่าจากฐานข้อมูล',''));
 pinGroup.hidden=!pins?.length;
 if(pins?.length){
  pins.forEach(([distance,height],idx)=>pinSelect.add(new Option('ธง '+(idx+1)+' · '+distance+' yd'+(height!==null?' · '+(height>0?'+':'')+height+' m':' · ไม่ทราบความสูง'),String(idx))));
 }
 if(!hole){holeMessage.textContent='เลือกหลุม 1–18 เพื่อดู Par และตัวเลือกข้อมูลธง';return;}
 if(!confirmedPar){
  holeMessage.textContent='หลุม '+hole+' · ยังไม่มีข้อมูล Par ที่ยืนยันสำหรับสนามนี้ กรุณาเลือก Par และกรอกระยะ/ความสูงจากเกม';
 }else if(record===3){
  holeMessage.textContent='หลุม '+hole+' · Par 3'+(pins?.length?' · มีตัวเลือกธงอ้างอิง '+pins.length+' ตำแหน่ง':' · ยังไม่มีระยะธงที่ยืนยัน กรุณากรอกเอง');
 }else{
  holeMessage.textContent='หลุม '+hole+' · Par '+record+' · ไม่เติมระยะอัตโนมัติ ให้กรอกระยะที่เหลือและความสูงจากเกมเอง';
 }
}
function applyPin(){
 const course=$('#course').value,hole=Number(holeSelect.value),index=pinSelect.value;
 if(index==='')return;
 const pins=window.XLAB_HOLE_DATA?.[course]?.pins?.[hole];
 if(!pins||!Number.isInteger(Number(index))||!pins[Number(index)])return;
 const [distance,height]=pins[Number(index)];
 form.elements.namedItem('distance').value=String(distance);
 if(height!==null)form.elements.namedItem('height').value=String(height);
 else form.elements.namedItem('height').value='';
 holeMessage.textContent='โหลดระยะจากข้อมูลอ้างอิงแล้ว กรุณาตรวจเลขทศนิยมระยะและความสูงในเกม XLab ก่อนคำนวณ';
 remember();
}
function changedHole(){
 // Clear stale input from previous hole, especially for Par 4/5.
 form.elements.namedItem('distance').value='';
 form.elements.namedItem('height').value='';
 renderHole();remember();
}
initHoleList();
$('#course').addEventListener('change',changedHole);
holeSelect.addEventListener('change',changedHole);
parSelect.addEventListener('change',()=>{renderHole({keepInputs:true});remember();});
pinSelect.addEventListener('change',applyPin);
const windDial=$('#windDial');
function setAngle(next){
 const n=((Math.round(next)%360)+360)%360;
 form.elements.namedItem('angle').value=String(n);
 compass();remember();
}
function dialPoint(e){
 const box=windDial.getBoundingClientRect(),x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2;
 if(Math.hypot(x,y)<12)return;
 setAngle(Math.atan2(x,-y)*180/Math.PI);
}
let activePointer=null;
windDial.addEventListener('pointerdown',e=>{
 if(!e.isPrimary)return;
 activePointer=e.pointerId;
 windDial.setPointerCapture?.(e.pointerId);
 dialPoint(e);
});
windDial.addEventListener('pointermove',e=>{if(e.pointerId===activePointer)dialPoint(e);});
const endPointer=e=>{if(e.pointerId===activePointer)activePointer=null;};
windDial.addEventListener('pointerup',endPointer);
windDial.addEventListener('pointercancel',endPointer);
windDial.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowUp'){e.preventDefault();setAngle(Number(form.elements.namedItem('angle').value)+1);}
 if(e.key==='ArrowLeft'||e.key==='ArrowDown'){e.preventDefault();setAngle(Number(form.elements.namedItem('angle').value)-1);}
});

compass();
$('#angleSlider').addEventListener('input',e=>{form.elements.namedItem('angle').value=e.target.value;compass();remember();});
form.elements.namedItem('angle').addEventListener('input',()=>{compass();remember();});
document.querySelectorAll('[data-angle]').forEach(b=>b.addEventListener('click',()=>{const e=form.elements.namedItem('angle'),a=Number(e.value)||0;e.value=(a+Number(b.dataset.angle)+360)%360;compass();remember();}));
form.addEventListener('input',remember);form.addEventListener('change',remember);
$('#reset').addEventListener('click',()=>{for(const [k,v] of Object.entries(defaultValues)){const el=form.elements.namedItem(k);if(el)el.value=v;}renderHole();compass();remember();display([],0,{});status('คืนค่าเริ่มต้นแล้ว');});
form.addEventListener('submit',e=>{
 e.preventDefault();
 try{
  status('กำลังคำนวณหลายไม้และหลายท่า…');const i=input(),clubs=candidates(i),result=[];let attempted=0,fail=0;
  for(const club of clubs){
   const type=CLUB_INFO[club]?.type;
   // Preserve short-game solver behavior; do not fabricate unsupported putting results.
   if(type===CLUB_TYPE.PT)continue;
   for(const shot of SHOTS){
    // Special shots on wedges and irons are experimental based on the legacy model.
    for(const ps of (i.powershot==='auto'?[0,1,2,3]:[i.powershot])){
      attempted++;
      try{const r=simulate(i,club,shot,ps);if(r)result.push(r);else fail++;}catch{fail++;}
    }
   }
  }
  rank(result,i);display(result,attempted,i);
  const more= i.mode==='all'?' · ค้นหา '+clubs.length+' ไม้ / '+attempted+' คู่':'';
  status(result.length?'คำนวณได้ '+result.length+' คู่'+more+' · แสดงสูงสุด 30 แถว (ยังไม่สอบเทียบ)':'ไม่พบคำตอบ'+more+' · กรุณาปรับระยะหรือชนิดไม้'+(i.club.startsWith('PT')?' · พัตเตอร์ยังไม่มีโมเดลที่รองรับ':''));
  remember();
 }catch(err){display([],0,{});status(err?.message||'เกิดข้อผิดพลาด',true);}
});
})();
