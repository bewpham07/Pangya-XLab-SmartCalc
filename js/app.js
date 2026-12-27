/* V5.8.0: Single-club simulator, sourced course/Par3 presets and game-like wind dial; Acrisio vendor unchanged.
 * Aim/PB outputs are illustrative model values.
 */
(() => {
'use strict';
const $ = s=>document.querySelector(s);
const form=$('#form');
const CLUBS=[['_1W','1W'],['_2W','2W'],['_3W','3W'],['_2I','2I'],['_3I','3I'],['_4I','4I'],['_5I','5I'],['_6I','6I'],['_7I','7I'],['_8I','8I'],['_9I','9I'],['PW','PW'],['SW','SW'],['PT1','PT1'],['PT2','PT2']];
const SHOTS=['DUNK','TOMAHAWK','SPIKE','COBRA'];
// Course names grounded in Pangya Pangya official course gallery; no invented per-hole yardages.
const COURSES=['ไม่ระบุสนาม','Desert Bones','Blue Lagoon','Blue Water','Sepia Wind','Wind Hill','Wiz Wiz','West Wiz','Blue Moon','Silvia Cannon','Ice Cannon','White Wiz','Shining Sand','Pink Wind','Deep Inferno','Ice Spa','Lost Seaway','Eastern Valley','Ice Inferno','Wiz City','Abbot Mine','Mystic Ruins','Grand Zodiac'];
for(const [value,label] of CLUBS){const op=document.createElement('option');op.value=value;op.textContent=label;$('#club').append(op);}
for(const c of COURSES){const op=document.createElement('option');op.value=c;op.textContent=c+(()=>{const entry=window.XLAB_HOLE_DATA?.[c];if(!entry)return ' · ยังไม่มีตาราง Par';return ' · Par '+entry.par.filter(n=>[3,4,5].includes(n)).length+'/18 (Pangya เดิม)';})();$('#course').append(op);}
const LIE_GROUND={fairway:100,rough95:95,rough90:90,bunker80:80};
// Historical Backspin green examples (not a general green contour map).
const GREEN_RESEARCH=[
 {course:'Ice Spa',hole:2,aim:0,clubRange:250,spin:9,wind:1,label:'กรีนเรียบ / 0 ช่อง'},
 {course:'Ice Spa',hole:6,aim:-0.7,clubRange:250,spin:9,wind:1,label:'ชดเชยซ้าย 0.7 ช่อง'},
 {course:'Ice Spa',hole:10,aim:0.7,clubRange:250,spin:9,wind:1,label:'ชดเชยขวา 0.7 ช่อง'}
];
const GREEN_RESEARCH_URL='https://gameguidegameguide.blogspot.com/2013/09/pangya-backspin-guide.html';
const ABBOT_URL='https://ayeven.wordpress.com/2013/10/16/guide-and-tips-on-abbot-mines/';
const ABBOT_RESEARCH={
 'Abbot Mine:1':'ผู้เขียนระบุว่ากรีนลาดขวา และชดเชยต่างกันตามทิศลม / ธง 479–490y',
 'Abbot Mine:2':'ธง 248y กับ 245y มีความยากต่างกัน ค่าชดเชยขึ้นกับลม',
 'Abbot Mine:9':'ธง 499y ผู้เขียนพบกรีน 0 เมื่อมีลม 1m แต่ลมสูงขึ้นอาจเปลี่ยนค่า'
};
let selectedGreenExample=null;
function renderGreenResearch(){
 const course=form.elements.namedItem('course').value,hole=Number(form.elements.namedItem('hole').value);
 const sample=GREEN_RESEARCH.find(v=>v.course===course&&v.hole===hole)||null;
 const qualitative=ABBOT_RESEARCH[course+':'+hole];
 selectedGreenExample=sample;
 const info=$('#greenResearchInfo'),apply=$('#applyResearchedGreen'),source=$('#greenResearchSource');
 source.hidden=!(sample||qualitative);
 if(sample){
  const matched=Number(form.elements.namedItem('maxrange').value)===sample.clubRange&&
   Number(form.elements.namedItem('spin').value)===sample.spin&&
   Number(form.elements.namedItem('wind').value)===sample.wind;
  info.textContent='Ice Spa หลุม '+hole+' · '+sample.label+' · อ้างอิง 1W '+sample.clubRange+
   'y, Spin '+sample.spin+', ลม '+sample.wind+'m. '+
   (matched?'ค่าไม้/Spin/ลมตรงตัวอย่าง ต้องตรวจตำแหน่งธงด้วย':'ค่าปัจจุบันไม่ตรงกับตัวอย่าง ไม่คัดลอกชดเชยโดยอัตโนมัติ');
  apply.hidden=!matched;
  source.href=GREEN_RESEARCH_URL;
 }else{
  info.textContent=qualitative?'บันทึกผู้เล่น: '+qualitative+' (ไม่ใช่ตัวคูณใช้ได้ทุกช็อต)':
   'ยังไม่พบข้อมูลลายกรีนที่ตรวจสอบได้สำหรับหลุมนี้ ให้ดูในเกมและกรอกค่าชดเชยเอง';
  apply.hidden=true;
  source.href=qualitative?ABBOT_URL:GREEN_RESEARCH_URL;
 }
}

// Explicit course-physics coverage: no ice-skid/roll, wind shifts or terrain map.
const COURSE_WARNINGS={
 'Ice Cannon':'Ice Cannon: ยังไม่จำลองการไถลบนพื้นน้ำแข็งและสภาพผิวแต่ละจุด ตัวเลข Power/AIM อ้างอิงวิถีบินตามข้อมูลที่กรอก ไม่ใช่การกลิ้งหลังตก และไม่รองรับท่าน้ำแข็ง',
 'Silvia Cannon':'Silvia Cannon: ปืนใหญ่อาจทำให้ลมเปลี่ยน ต้องอ่านค่าลมจริงในเกมก่อนคำนวณ',
 'Wind Hill':'Wind Hill: ลมอาจเปลี่ยนตามสถานการณ์ ต้องอ่านค่าปัจจุบันในเกมก่อนคำนวณ',
 'Ice Spa':'Ice Spa: ยังไม่จำลองการกลิ้ง/ไถลหลังตกบนผิวลื่นหรือเนิน',
 'Ice Inferno':'Ice Inferno: ยังไม่จำลองการกระดอน การกลิ้ง และสิ่งกีดขวางเฉพาะสนาม',
 'White Wiz':'White Wiz: ยังไม่จำลองการชนสิ่งกีดขวาง/การกลิ้งเฉพาะพื้นที่'
};
function physicsNotice(course){
 return COURSE_WARNINGS[course]||'ชื่อสนามใช้แสดง Par/ธงเก่าเป็นข้อมูลอ้างอิง ไม่ได้ปรับสูตร Power/AIM: ให้กรอกระยะ ความสูง ลม Ground และ Slope จากเกมจริง';
}
function updateCoursePhysicsNotice(){
 const course=form.elements.namedItem('course').value;
 const notice=$('#coursePhysicsNotice');
 notice.textContent=physicsNotice(course);
 notice.hidden=false;
}

const defaultValues=Object.fromEntries(new FormData(form));
const LAST_1W_KEY='pangya-smartcalc-last-1w-v1';
function valid1W(value){
 const n=Number(value);
 return String(value).trim()!==''&&Number.isFinite(n)&&n>=180&&n<=400;
}
function latest1W(){
 try{
  const saved=localStorage.getItem(LAST_1W_KEY);
  if(saved!==null&&valid1W(saved))return saved;
 }catch{}
 const current=form.elements.namedItem('maxrange').value;
 return valid1W(current)?current:defaultValues.maxrange;
}
// Independent diagnostic comparison of user-entered third-party Excel readings.
// No source code is copied from the reference and no unverified calibration
// is applied to the Acrisio result.
let latestComputedPower=null;
let referenceInputFingerprint=null;
function refFingerprint(){
 const raw=Object.fromEntries(new FormData(form));
 return JSON.stringify([raw.club,raw.shot,raw.powershot,raw.maxrange,raw.distance,
  raw.height,raw.wind,raw.angle,raw.ground,raw.spin,raw.curve,raw.slope,raw.bonus,raw.weatherAdjust]);
}
function referenceProfile(base){
 if(!Number.isFinite(base)||base<260||base>295)return null;
 return base>=286?290:base>=276?280:base>=270?274:264;
}
function refreshReferenceProfile(i){
 const base=Number(i?.maxrange);
 const profile=referenceProfile(base);
 const details=$('#refProfileInfo');
 if(!Number.isFinite(base)||!base){details.textContent='กรอกระยะ 1W เพื่อระบุโปรไฟล์อ้างอิง';return;}
 details.textContent=profile===null
  ?'ไม้ 1W '+base+'y อยู่นอกช่วง 260–295y ของโปรไฟล์ Excel อ้างอิงหลัก จึงเปรียบเทียบโดยตรงไม่ได้'
  :'โปรไฟล์ Excel ที่เว็บตัวอย่างเลือก: '+profile+'y (เมื่อ 1W = '+base+'y)'+
   (i?.club!=='_1W'?' · ต้องเลือกท่า/ไม้ให้ตรงกันก่อนเปรียบเทียบ':'');
}
function clearReferenceComparison(){
 latestComputedPower=null;referenceInputFingerprint=null;
 $('#refCompareResult').textContent='คำนวณช็อตแล้วกรอก Power จากเว็บตัวอย่างเพื่อเปรียบเทียบ';
 $('#refPowerInput').value='';
 $('#refGameOutcome').value='';
}
function setReferencePower(i,rows){
 latestComputedPower=rows.length?rows[0].power:null;
 referenceInputFingerprint=rows.length?refFingerprint():null;
 refreshReferenceProfile(i);
 $('#refCompareResult').textContent=latestComputedPower===null
  ?'ช็อตนี้ไม่มีค่า Power 0–100% จาก Acrisio ให้เปรียบเทียบ · อาจนำค่าที่เกิน 100% จากคำเตือนมาพิจารณาแยกต่างหาก'
  :'โมเดล Acrisio '+latestComputedPower.toFixed(2)+'% · กรอกค่า Excel เพื่อดูส่วนต่าง';
}
$('#refCompareButton').addEventListener('click',()=>{
 const v=$('#refPowerInput').value;
 const target=$('#refCompareResult');
 if(latestComputedPower===null||referenceInputFingerprint!==refFingerprint()){
  target.textContent='กรุณาคำนวณช็อตปัจจุบันก่อนเทียบ (ถ้าเปลี่ยนข้อมูล ให้กด CAL ใหม่)';
  return;
 }
 const other=Number(v);
 if(!v||!Number.isFinite(other)||other<=0||other>130){
  target.textContent='กรุณาใส่ค่า Power ที่ได้จากเว็บ Excel ระหว่าง 0.01–130%';
  return;
 }
 const delta=latestComputedPower-other;
 const label=(delta>=0?'+':'')+delta.toFixed(2)+' จุดเปอร์เซ็นต์';
 const reality=$('#refGameOutcome').value;
 const actual={short:' · ผลตีจริง: สั้น',long:' · ผลตีจริง: เลยหลุม',hit:' · ผลตีจริง: ใกล้หลุม',unknown:' · ตีไม่สมบูรณ์/เทียบไม่ได้'}[reality]||'';
 target.textContent='Acrisio '+latestComputedPower.toFixed(2)+'% เทียบ Excel '+other.toFixed(2)+
  '% · ส่วนต่าง '+label+actual+' · ยังสรุปไม่ได้ว่าสูตรไหนตรงเกมกว่าจนกว่าจะมีผลตีจริง';
});

const quickShotButtons=Array.from(document.querySelectorAll('[data-shot]'));
const miniBar=$('#mobileResultBar');
function syncShotButtons(){
 const current=form.elements.namedItem('shot').value;
 quickShotButtons.forEach(btn=>{
  const selected=btn.dataset.shot===current;
  btn.classList.toggle('isActive',selected);
  btn.setAttribute('aria-pressed',String(selected));
 });
}
function updateMiniResults(){
 const power=$('#powerResult').textContent;
 const aim=$('#aimResult').textContent;
 const valid=power!=='—';
 miniBar.hidden=!valid;
 $('#miniPower').textContent=power;
 $('#miniAim').textContent=aim;
}

const holeSelect=$('#hole'),parSelect=$('#par'),pinSelect=$('#pin'),pinGroup=$('#pinGroup'),holeMessage=$('#holeMessage'),holeSource=$('#holeSource'),pinAccuracyWarning=$('#pinAccuracyWarning');
let approximatePinUnconfirmed=false;
const finite=Number.isFinite;
const LABELS={wind:'ความเร็วลม',angle:'องศาลม',distance:'ระยะหลุม',height:'ความสูง',maxrange:'ระยะ 1W',ground:'Ground %',slope:'ลูกเอียง',spin:'Spin',curve:'Curve',bonus:'โบนัสระยะอุปกรณ์',weatherAdjust:'ระยะชดเชยอากาศ',club:'ไม้ที่เลือก',shot:'ท่าตี'};
const validationSummary=$('#validationSummary');
function fieldOf(name){return form.elements.namedItem(name);}
function markField(name,message,level='error'){
 const el=fieldOf(name);
 if(!el)return;
 el.classList.remove('fieldInvalid','fieldWarning');
 el.classList.add(level==='warning'?'fieldWarning':'fieldInvalid');
 el.setAttribute('aria-invalid',level==='warning'?'false':'true');
 let hint=el.closest('label')?.querySelector('.inlineValidation');
 if(!hint&&el.closest('label')){
   hint=document.createElement('span');hint.className='inlineValidation';
   hint.setAttribute('role','status');
   el.closest('label').append(hint);
 }
 if(hint){hint.textContent=message;hint.classList.toggle('isWarning',level==='warning');}
}
function clearValidation(name){
 const el=fieldOf(name);if(!el)return;
 el.classList.remove('fieldInvalid','fieldWarning');
 el.removeAttribute('aria-invalid');
 const hint=el.closest('label')?.querySelector('.inlineValidation');
 if(hint)hint.remove();
}
function clearAllValidation(){
 for(const name of Object.keys(LABELS))clearValidation(name);
 validationSummary.hidden=true;validationSummary.textContent='';
}
function showValidation(name,message,{focus=false,level='error'}={}){
 markField(name,message,level);
 validationSummary.hidden=false;
 validationSummary.textContent=(level==='warning'?'โปรดตรวจสอบ: ':'กรุณาแก้ไข: ')+(LABELS[name]||name)+' — '+message;
 if(focus){const el=fieldOf(name);const advanced=el?.closest('#advancedDetails');if(advanced)advanced.open=true;el?.scrollIntoView({behavior:'smooth',block:'center'});el?.focus({preventScroll:true});}
}
function checkInputs(){
 if(!CLUBS.some(v=>v[0]===form.elements.namedItem('club').value))
  return{name:'club',message:'กรุณาเลือกไม้ที่ใช้ตี'};
 for(const [name,min,max] of [['wind',0,20],['angle',0,359],['distance',0.01,999],['height',-100,100],['maxrange',180,400],['ground',1,100],['slope',-100,100],['spin',-30,30],['curve',-30,30],['bonus',-20,60],['weatherAdjust',-20,20],['greenAimCorrection',-10,10]]){
  const el=fieldOf(name),raw=el?.value;
  if(raw==null||String(raw).trim()==='')return{name,message:'ต้องกรอกตัวเลข'};
  const n=Number(raw);
  if(!Number.isFinite(n)||n<min||n>max)return{name,message:'ต้องอยู่ระหว่าง '+min+' ถึง '+max};
 }
 const r=Number(fieldOf('maxrange').value),bon=Number(fieldOf('bonus').value);
 const slot=15+(r-230-bon)/2;
 if(slot<0||slot>100)return{name:'maxrange',message:'ค่า 1W และโบนัสอุปกรณ์ไม่สัมพันธ์กับ Power Slot (0–100)'};
 if(Number(fieldOf('distance').value)+Number(fieldOf('weatherAdjust').value)<=0)return{name:'weatherAdjust',message:'ชดเชยระยะแล้วต้องเหลือมากกว่า 0 หลา'};
 if(fieldOf('shot').value==='DUNK'&&approximatePinUnconfirmed)return{name:'distance',message:'ระยะธงเก่าถูกปัดเป็นจำนวนเต็ม ต้องกรอกระยะทศนิยมจากเกมจริง'};
 return null;
}

function readNumber(raw,key,min,max) {
 if(raw[key]===''||raw[key]==null)throw Error('กรุณาระบุ '+key);
 const n=Number(raw[key]);
 if(!finite(n)||n<min||n>max)throw Error(key+' ต้องอยู่ในช่วง '+min+' ถึง '+max);
 return n;
}
function input(){
 const raw=Object.fromEntries(new FormData(form));
 const i={club:raw.club,course:raw.course,shot:raw.shot};
 if(!SHOTS.includes(i.shot))throw Error('ท่าตีที่เลือกไม่ถูกต้อง');
 for(const [name,min,max] of [['wind',0,20],['angle',0,359],['distance',.01,999],['height',-100,100],['maxrange',180,400],['ground',1,100],['slope',-100,100],['spin',-30,30],['curve',-30,30],['bonus',-20,60],['weatherAdjust',-20,20],['greenAimCorrection',-10,10]])i[name]=readNumber(raw,name,min,max);
 i.greenAimCorrection=readNumber(raw,'greenAimCorrection',-10,10);
 i.greenSlope=['unknown','flat','toward','away','left','right','complex'].includes(raw.greenSlope)?raw.greenSlope:'unknown';
 i.greenSpeed=['unknown','slow','normal','fast'].includes(raw.greenSpeed)?raw.greenSpeed:'unknown';
 i.landingSurface=['unknown','green','fairway','rough','bunker'].includes(raw.landingSurface)?raw.landingSurface:'unknown';
 i.weather=['clear','rain','snow'].includes(raw.weather)?raw.weather:'clear';
 i.lie=Object.hasOwn(LIE_GROUND,raw.lie)?raw.lie:'custom';
 i.adjustedDistance=i.distance+i.weatherAdjust;
 if(i.adjustedDistance<=0)throw Error('ระยะรวมหลังชดเชยอากาศต้องมากกว่า 0');
 i.powershot=[0,1,2,3].includes(Number(raw.powershot))?Number(raw.powershot):0;
 // A special shot consumes at least one PS gauge. Never run it as 0PS.
 if(i.shot!=='DUNK' && i.shot!=='BACKSPIN' && i.powershot===0)i.powershot=1;
 if(i.shot==='BACKSPIN')i.powershot=0;
 if(!CLUBS.some(x=>x[0]===i.club))throw Error('ไม้ที่เลือกไม่ถูกต้อง');
 i.powerSlot=15+(i.maxrange-230-i.bonus)/2;
 if(i.powerSlot<0||i.powerSlot>100)throw Error('ระยะ 1W และโบนัสไม่สัมพันธ์กับ Power Slot ของ Acrisio');
 if(i.shot==='DUNK'&&approximatePinUnconfirmed)throw Error('ระยะธงนี้มาจาก Pangya Wiki และอาจปัดเป็นหลาเต็ม กรุณากรอกระยะจากเกมจริง (เช่น 224.42y) ก่อนคำนวณ Dunk');
 return i;
}
function player(i){return {pwr:i.powerSlot, options:{auxpart:i.bonus,mascot:0,card:0,ps_auxpart:0,ps_mascot:0,ps_card:0,total(ps){return this.auxpart+this.mascot+this.card+(ps?this.ps_auxpart+this.ps_mascot+this.ps_card:0)}}};}
function simulate(i,club,shot,ps){
 const info=CLUB_INFO[club];
 if(!info||!Object.hasOwn(SHOT_TYPE,shot))return null;
 const p=player(i);
 const args=[p,info,SHOT_TYPE[shot],ps,i.adjustedDistance,i.height,i.wind,(360-i.angle)%360,i.ground,i.spin,i.curve,i.slope];
 let found=find_power(...args);
 if(!found||found.power===-1)return null;
 let converged=false;
 for(let j=0;j<35;j++){
   const next=find_power(...args,Math.atan2(found.desvio*1.5,i.adjustedDistance),found.power);
   if(!next||next.power===-1)return null;
   const delta=Math.abs(next.desvio-found.desvio);
   found=next;
   if(delta<.05){converged=true;break;}
 }
 if(!converged)return null;
 const lateral=desvioByDegree(found.desvio,i.adjustedDistance);
 const range=found.power_range;
 const percentage=found.power*100;
 const pb=lateral/YARDS_TO_PB;
 if(![lateral,range,percentage,pb].every(finite)||percentage<=0||percentage>100||range<=0)return null;
 // The original solver may return >100% for diagnostic purposes: not a playable shot.
 // Safety filter: a solution with an implausibly short club range should not be recommended.
 // Conservative heuristic, NOT a validated Pangya ball-flight limit.
 if(i.adjustedDistance > range*(shot==='DUNK'?1.15:1.30))return null;
 return {club,shot,ps,power:percentage,aim:lateral,pb,range,nominal:range*found.power};
}
/* Historical backspin CHIP-IN estimate, NOT the Acrisio Dunk airborne crossing.
 * Old community guides suggest ~18-20 yd of wood overshoot for 1W, followed by
 * elevation/wind correction. The rolling-back distance is NOT simulated.
 * Do not claim the ball will land or return to the hole exactly.
 */
const BACKSPIN_OVERSHOOT={_1W:18,_2W:17,_3W:16,_2I:15,_3I:15,_4I:14,_5I:14,_6I:14,_7I:14,_8I:14,_9I:14,PW:14,SW:14};
function estimateBackspin(i){
 const extra=BACKSPIN_OVERSHOOT[i.club];
 if(extra===undefined)return null;
 const p=player(i),club=new Club();
 club.init(CLUB_INFO[i.club]);
 const nominal=club.getRange(p.options,p.pwr,0);
 if(!Number.isFinite(nominal)||nominal<=0)return null;
 // Estimate wind-distance correction using the original physics at a nearby
 // reference crossing, to avoid inventing a fixed wind-per-metre constant.
 const ref=Math.max(10,Math.min(i.adjustedDistance,nominal*0.91));
 const at=w=>{
  const f=find_power(p,CLUB_INFO[i.club],SHOT_TYPE.DUNK,0,ref,i.height,w,
   (360-i.angle)%360,i.ground,Math.min(9,Math.max(0,i.spin)),i.curve,i.slope);
  return f&&Number.isFinite(f.power)&&f.power>0?f.power:null;
 };
 const withWind=at(i.wind),still=at(0);
 const windYards=withWind!==null&&still!==null?(withWind-still)*nominal:0;
 // Green contours affect backroll, but there is no validated numerical correction; do not invent one.
 const targetYards=i.adjustedDistance+extra+i.height*1.094+windYards;
 const percent=targetYards/nominal*100*(100/i.ground);
 if(!Number.isFinite(percent)||percent<=0||percent>100)return null;
 return {club:i.club,shot:'BACKSPIN',ps:0,power:percent,range:nominal,
  nominal:nominal*percent/100,modifier:extra,targetYards,windYards,
  approximate:true,aim:null,pb:null};
}
function candidates(i){return [i.club];}
function rank(results,i){
 // Prefer normal-strength controllable shots (60-100%) and a smaller simulated deviation;
 // do NOT claim these scores represent an actual probability of hole-in-one.
 const score=r=>(r.power>100?1000+(r.power-100)*100:Math.abs(r.power-85))+Math.abs(r.aim??0)*.12+(r.shot==='DUNK'?0:2)+(r.ps?1:0);
 return results.sort((a,b)=>score(a)-score(b)||a.power-b.power);
}
function label(name){return (CLUBS.find(x=>x[0]===name)||[name,name])[1];}
const fmt=(v,n=2)=>v.toFixed(n);
function display(rows,attempted,i){
 setReferencePower(i,rows);
 const courseNotice=$('#courseResultNotice');
 courseNotice.hidden=true;
 if(!rows.length){
  $('#powerResult').textContent='—';
  $('#powerYardResult').textContent='—';
  $('#powerYardBasis').textContent='ค่าเกจอ้างอิง ไม่ใช่ระยะหลุมหรือระยะลูกบิน';
  $('#powerYardExplanation').textContent='ระยะหลุมใช้คำนวณ Power โดยตรง';
  $('#powerResult').classList.remove('overPower');
  $('#aimResult').textContent='—';
  $('#aimDirection').textContent='ยังไม่มีผลการเล็ง';
  $('#pbResult').textContent='—';
  $('#squareResult').textContent='—';
  $('#aimDetail').hidden=true;
  $('#conditionResult').hidden=true;
  $('#bestShot').textContent='—';
  $('#shotDetail').textContent='ไม่พบแรงตีที่ใช้ได้สำหรับค่าที่เลือก';
  updateMiniResults();
  return;
 }
 const r=rows[0];
 $('#powerResult').textContent=fmt(r.power)+'%';
 // Display a nominal bar-yard equivalent, not simulated landing/carry distance.
 // r.range includes the exact selected club and Power Shot in the Acrisio engine.
 const gaugeYards=r.range*r.power/100;
 $('#powerYardResult').textContent=fmt(gaugeYards,2)+' yd';
 $('#powerYardBasis').textContent=fmt(r.power)+'% × เกจ '+fmt(r.range,1)+' yd'+(r.shot==='BACKSPIN'?' (ไม่ใช้ PS)':' (รวม Power Shot)');
 $('#powerYardExplanation').textContent='ระยะหลุม '+fmt(i.distance,2)+' yd · '+fmt(gaugeYards,2)+' yd เป็นเพียงค่าเทียบสเกลเกจ'+(r.shot==='BACKSPIN'?' และไม่ใช่ระยะที่ลูกจะหยุด':' ไม่ใช่ระยะที่ลูกต้องบิน');
 $('#powerResult').classList.remove('overPower');
 $('#bestShot').textContent=label(r.club)+' · '+r.shot;
 // Acrisio's signed lateral result is the model compensation, not a validated Pangya HUD scale.
 if(r.shot==='BACKSPIN'){
  $('#aimResult').textContent='—';
  $('#aimDirection').textContent='ยังไม่มี AIM รวม · ค่ากรีน '+(i.greenAimCorrection>=0?'+':'')+fmt(i.greenAimCorrection,1)+' ช่องเท่านั้น';
  $('#pbResult').textContent='—';
  $('#squareResult').textContent='—';
  $('#aimDetail').hidden=true;
  updateMiniResults();
  const conditionResult=$('#conditionResult');
  conditionResult.textContent='Backspin 0PS · Spin '+i.spin+
   ' · ชดเชยจุดตกตัวอย่าง +'+fmt(r.modifier,1)+' yd · ลม '+fmt(r.windYards,1)+' yd';
  conditionResult.hidden=false;
  $('#shotDetail').textContent='Backspin 0PS · Power เป็นค่าประมาณจากสูตร Pangya รุ่นเก่า ไม่ใช่จุดหยุดของลูก';
  powerHelpTitle.textContent='Backspin: ให้ลูกตกเลยหลุมแล้วหมุนกลับ';
  powerHelpText.textContent='ระยะชดเชยสำหรับประเมิน Power '+fmt(r.targetYards,1)+
   ' yd (ไม่ใช่จุดตกจริง; รวมความสูงและลมจากสูตรอ้างอิง) · ยังไม่ได้จำลองการกระดอน/ย้อนกลับหลังตกพื้น '+
   'ควรทดลองกับพื้นหลังหลุมที่ปลอดภัย และปรับค่าจากการตีจริง';
  const slopeNames={unknown:'ยังไม่ทราบ',flat:'เรียบ',toward:'เข้าหาหลุม',away:'ออกจากหลุม',left:'ไหลซ้าย',right:'ไหลขวา',complex:'หลายทิศ'};
  const speedNames={unknown:'ยังไม่ทราบ',slow:'ช้า',normal:'ปานกลาง',fast:'เร็ว'};
  const surfaceNames={unknown:'ยังไม่ทราบ',green:'กรีน',fairway:'แฟร์เวย์',rough:'รัฟ',bunker:'บังเกอร์'};
  powerHelpText.textContent+=' · ลายกรีน: '+slopeNames[i.greenSlope]+
   ' · กรีน: '+speedNames[i.greenSpeed]+' · จุดตก: '+surfaceNames[i.landingSurface];
  if([i.greenSlope,i.greenSpeed,i.landingSurface].includes('unknown'))
   powerHelpText.textContent+=' · ข้อมูลกรีนยังไม่ครบ: ไม่สามารถประเมินการหมุนกลับถึงหลุมได้';
  else if(i.greenSlope==='away'||i.greenSlope==='complex')
   powerHelpText.textContent+=' · กรีนอาจทำให้ลูกไหลออกจากหลุมหรือเปลี่ยนทิศ';
  else if(i.greenSlope==='left'||i.greenSlope==='right')
   powerHelpText.textContent+=' · กรีนอาจทำให้ลูกไหลด้านข้าง';
  else if(i.landingSurface!=='green')
   powerHelpText.textContent+=' · ลูกไม่ได้ตกบนกรีน การหมุนกลับอาจต่างจากสูตรตั้งต้นมาก';
  else powerHelpText.textContent+=' · ต้องทดลองการหมุนกลับในเกมจริง';
  powerHelpText.textContent+=' · ชดเชยเล็งตามกรีน '+(i.greenAimCorrection>=0?'+':'')+
   fmt(i.greenAimCorrection,1)+' ช่อง (เฉพาะส่วนกรีน ไม่ใช่ AIM รวม)';
  powerHelpText.textContent+=' · Power ยังไม่ปรับตามลายกรีน เนื่องจากไม่มีค่าสอบเทียบที่เชื่อถือได้';
  powerHelp.hidden=false;
  return;
 }
 const pb=r.pb;
 const squares=pb*0.22; // Sourced historic Pangya 640x480, max zoom method.
 const direction=Math.abs(pb)<0.005?'ตรงกลาง (โมเดล)':(pb<0?'ซ้าย (ตามสัญลักษณ์โมเดล)':'ขวา (ตามสัญลักษณ์โมเดล)');
 $('#aimResult').textContent=Math.abs(squares).toFixed(2)+' ช่อง';
 $('#aimDirection').textContent=direction;
 $('#pbResult').textContent=(pb>=0?'+':'')+fmt(pb)+' PB';
 $('#squareResult').textContent=(squares>=0?'+':'')+fmt(squares)+' ช่อง';
 $('#aimDetail').hidden=false;
 updateMiniResults();
 const conditionResult=$('#conditionResult');
 conditionResult.textContent='อากาศ '+({clear:'ปกติ',rain:'ฝน',snow:'หิมะ'}[i.weather])+' · '+fmt(i.ground,1)+'% Ground'+(i.lie==='custom'?' (กรอกเอง)':' (ตัวอย่าง)')+' · Slope '+fmt(i.slope,1)+' · ชดเชยอากาศ '+(i.weatherAdjust>=0?'+':'')+fmt(i.weatherAdjust,1)+' yd';
 conditionResult.hidden=false;
 $('#shotDetail').textContent='Power Shot: '+['ปกติ','1PS','2PS','Item+15'][r.ps]+(r.shot==='DUNK'?' · ตรวจแรงและไลน์เล็งกับการตีจริง':' · ตรวจแรงและทิศเล็งกับการตีจริง');
 courseNotice.textContent='ข้อจำกัดสนาม '+i.course+': '+physicsNotice(i.course)+' · ไม่ได้ใช้ตัวคูณสนาม';
 courseNotice.hidden=false;
 if(r.shot==='DUNK'){
   powerHelpTitle.textContent='Dunk: ตรวจทิศทางการเล็ง';
   powerHelpText.textContent='ระยะ '+fmt(i.distance)+' yd · ลม '+fmt(i.wind,1)+' m/s · เบี่ยงในโมเดล '+fmt(Math.abs(r.aim))+' yd เมื่อเล็งตรง · ลาย PB และช่องเป็นค่าประมาณของระบบเก่า ต้องตรวจทิศและจำนวนช่องกับเกมจริงก่อน';
   powerHelp.hidden=false;
 }
}
const powerHelp=$('#powerHelp'),powerHelpTitle=$('#powerHelpTitle'),powerHelpText=$('#powerHelpText');
function clearPowerHelp(){powerHelp.hidden=true;powerHelpText.textContent='';if(useGame280)useGame280.hidden=true;dunkRangeHint.hidden=true;tryOnePS.hidden=true;backspinOffer.hidden=true;}
const dunkRangeHint=$('#dunkRangeHint');
const backspinOffer=$('#backspinOffer');
const backspinOfferTitle=$('#backspinOfferTitle');
const backspinOfferText=$('#backspinOfferText');
$('#useBackspin').addEventListener('click',()=>{
 return; // Temporarily disabled.
 const selected=form.elements.namedItem('shot');
 selected.value='BACKSPIN';
 form.elements.namedItem('powershot').value='0';
 if(Number(form.elements.namedItem('spin').value)<9)form.elements.namedItem('spin').value='9';
 selected.dispatchEvent(new Event('change',{bubbles:true}));
 form.requestSubmit();
});
function showBackspinAlternative(i){
 backspinOffer.hidden=true;
 return; // Backspin research and alternative UI are disabled until re-enabled.
 if(i.shot!=='DUNK'||i.powershot!==0)return;
 const trial=estimateBackspin({...i,shot:'BACKSPIN',powershot:0,spin:Math.max(i.spin,9)});
 if(!trial)return;
 backspinOfferTitle.textContent='ทางเลือกไม่ใช้เกจ: Backspin 0PS';
 backspinOfferText.textContent='สูตรผู้เล่นเดิมประเมิน Power ~'+fmt(trial.power)+
  '% · Spin แนะนำเริ่ม 9 · ลูกควรตกเลยหลุมแล้วหมุนกลับ แต่ยังไม่มีสูตรยืนยันระยะกระดอนและย้อนกลับ';
 backspinOfferText.textContent+=' · โปรดตรวจลายกรีน จุดตก และความเร็วของกรีนก่อนเลือก';
 backspinOffer.hidden=false;
}
const tryOnePS=$('#tryOnePS');
tryOnePS.addEventListener('click',()=>{
 form.elements.namedItem('powershot').value='1';
 tryOnePS.hidden=true;
 remember();
 form.requestSubmit();
});
function estimateMaxDunkDistance(i){
 if(i.shot!=='DUNK')return null;
 const p=player(i),info=CLUB_INFO[i.club];
 if(!info||info.type===CLUB_TYPE.PT)return null;
 const at=distance=>{
  if(distance<=0)return null;
  const r=find_power(p,info,SHOT_TYPE.DUNK,i.powershot,distance,i.height,i.wind,
   (360-i.angle)%360,i.ground,i.spin,i.curve,i.slope);
  return r&&Number.isFinite(r.power)&&r.power>0?r.power:null;
 };
 let hi=i.adjustedDistance;
 if(at(hi)===null)return null;
 let lo=Math.max(1,hi-20),pLo=at(lo),count=0;
 while((pLo===null||pLo>1)&&lo>1&&count++<6){
  hi=lo;lo=Math.max(1,lo-20);pLo=at(lo);
 }
 if(pLo===null||pLo>1)return null;
 for(let n=0;n<8;n++){
  const mid=(lo+hi)/2,percent=at(mid);
  if(percent===null)return null;
  if(percent>1)hi=mid;else lo=mid;
 }
 return {distance:lo,shortfall:Math.max(0,i.adjustedDistance-lo)};
}
function renderDunkRange(i,diagnostic){
 dunkRangeHint.hidden=true;tryOnePS.hidden=true;
 if(i.shot!=='DUNK'||!diagnostic||diagnostic.power<=1||diagnostic.power>1.3)return;
 const est=estimateMaxDunkDistance(i);
 if(est){
  dunkRangeHint.textContent='Dunk '+['ไม่ใช้ PS','1PS','2PS','Item+15y'][i.powershot]+
   ' ที่แรง 100%: ระยะผ่านระดับความสูงหลุมประมาณ '+fmt(est.distance,1)+
   ' yd · ยังขาด '+fmt(est.shortfall,1)+
   ' yd (ตามโมเดล) · 1W '+fmt(i.maxrange,0)+
   'y เป็นระยะอ้างอิงไม้ ไม่ใช่ระยะบินลงหลุมโดยตรง';
  dunkRangeHint.hidden=false;
 }
 if(i.powershot!==0)return;
 let alt=null;
 try{alt=simulate({...i,powershot:1},i.club,'DUNK',1);}catch{}
 if(alt){
  tryOnePS.textContent='ลอง Dunk 1PS (+10y) · โมเดล '+fmt(alt.power)+'%';
  tryOnePS.hidden=false;
 }
}
const useGame280=$('#useGame280');
useGame280.addEventListener('click',()=>{
 form.elements.namedItem('maxrange').value='280';
 useGame280.hidden=true;
 remember();
 form.requestSubmit();
});
function showShotLimit(message){
 powerHelpTitle.textContent='ตรวจระยะไม้และเงื่อนไขช็อต';
 powerHelpText.textContent=message;
 powerHelp.hidden=false;
 useGame280.hidden=true;
}
function status(message,error=false){$('#status').textContent=message;$('#status').classList.toggle('error',error);}
const autoCalcToggle=$('#autoCalc');
let autoCalcTimer=null;
let submitting=false;
try{const saved=localStorage.getItem('xlab-auto-calc-v1');if(saved==='false')autoCalcToggle.checked=false;}catch{}
function scheduleAutoCalc(){
 if(autoCalcTimer!==null){clearTimeout(autoCalcTimer);autoCalcTimer=null;}
 // Do not submit or show form errors while essential hole/club inputs are blank.
 if(!['distance','height','club'].every(k=>String(form.elements.namedItem(k).value).trim()!=='')){
  display([],0,{});
  clearPowerHelp();
  status('กรอกระยะหลุม ความสูง และเลือกไม้ก่อนคำนวณ');
  return;
 }
 if(!autoCalcToggle.checked||submitting)return;
 // Recalculate after the current input sequence has settled; rapid input never stacks expensive simulations.
 autoCalcTimer=setTimeout(()=>{
  autoCalcTimer=null;
  if(!autoCalcToggle.checked||submitting)return;
  form.requestSubmit();
 },350);
}
function remember(recalculate=true){
 try{
  const oneW=form.elements.namedItem('maxrange').value;
  if(valid1W(oneW))localStorage.setItem(LAST_1W_KEY,oneW);
  localStorage.setItem('xlab-smartcalc-v51',JSON.stringify(Object.fromEntries(new FormData(form))));
 }catch{}
 if(recalculate)scheduleAutoCalc();
}
autoCalcToggle.addEventListener('change',()=>{
 try{localStorage.setItem('xlab-auto-calc-v1',String(autoCalcToggle.checked));}catch{}
 if(autoCalcToggle.checked)scheduleAutoCalc();
 else if(autoCalcTimer!==null){clearTimeout(autoCalcTimer);autoCalcTimer=null;}
});
function compass(){const a=Number(form.elements.namedItem('angle').value);if(finite(a)){$('#angleRead').textContent=a+'°';$('#arrow').style.transform='translate(-50%,-50%) rotate('+a+'deg)';$('#angleSlider').value=Math.round(a);$('#windDialSpeed').textContent=String(form.elements.namedItem('wind').value||0)+'m';const dial=$('#windDial');if(dial)dial.setAttribute('aria-valuenow',String(a));}}
try{const s=JSON.parse(localStorage.getItem('xlab-smartcalc-v51')||'null');if(s&&typeof s==='object'){for(const [k,v] of Object.entries(s)){const el=form.elements.namedItem(k);if(el&&v!==null)el.value=String(v);}}}catch{}
try{
 const recent=localStorage.getItem(LAST_1W_KEY);
 if(recent!==null&&valid1W(recent))form.elements.namedItem('maxrange').value=recent;
 else if(valid1W(form.elements.namedItem('maxrange').value))localStorage.setItem(LAST_1W_KEY,form.elements.namedItem('maxrange').value);
}catch{}
// Backspin is temporarily disabled. Restore old saved selection to a valid standard shot.
if(!SHOTS.includes(form.elements.namedItem('shot').value))form.elements.namedItem('shot').value='DUNK';
function initHoleList(){
 holeSelect.replaceChildren();
 holeSelect.add(new Option('เลือกหลุม',''));
 for(let i=1;i<=18;i++)holeSelect.add(new Option('หลุม '+i,String(i)));
}
$('#applyResearchedGreen').addEventListener('click',()=>{
 return; // Temporarily disabled with green panel.
 const sample=selectedGreenExample;
 if(!sample)return;
 if(Number(form.elements.namedItem('maxrange').value)!==sample.clubRange||
    Number(form.elements.namedItem('spin').value)!==sample.spin||
    Number(form.elements.namedItem('wind').value)!==sample.wind){renderGreenResearch();return;}
 form.elements.namedItem('greenAimCorrection').value=String(sample.aim);
 renderGreenResearch();remember();form.requestSubmit();
});
function renderHole({keepInputs=false}={}){
 const course=$('#course').value,hole=Number(holeSelect.value);
 const db=window.XLAB_HOLE_DATA?.[course],record=hole&&db?db.par[hole-1]:null;
 updateCoursePhysicsNotice();
 renderGreenResearch();
 const confirmedPar=record===3||record===4||record===5;
 if(!keepInputs)parSelect.value=confirmedPar?String(record):'unknown';
 const par=Number(parSelect.value);
 holeSource.hidden=!db?.source;
 if(db?.source)holeSource.href=db.source;
 const pins=par===3&&record===3?db?.pins?.[hole]:null;
 pinSelect.replaceChildren();pinSelect.add(new Option('ไม่ใช้ค่าจากฐานข้อมูล',''));
 pinGroup.hidden=!pins?.length;
 if(pins?.length){
  pins.forEach(([distance,height],idx)=>pinSelect.add(new Option('ธง '+(idx+1)+' · '+distance+' yd'+(height!==null?' · '+(height>0?'+':'')+height+' m':' · ไม่ทราบความสูง'),String(idx))));
 }
 if(!hole){holeMessage.textContent='เลือกหลุม 1–18 เพื่อดู Par และตัวเลือกข้อมูลธง';return;}
 if(!confirmedPar){
  holeMessage.textContent='หลุม '+hole+' · ยังไม่มีข้อมูล Par ที่ตรวจสอบได้ในฐานข้อมูลสำหรับสนามนี้ กรุณากรอกระยะ/ความสูงจากเกม';
 }else if(record===3){
  holeMessage.textContent='หลุม '+hole+' · Par 3 (Pangya เดิม)'+(pins?.length?' · ระยะธงอ้างอิง '+pins.length+' ค่า (ข้อมูลอ้างอิงรุ่นเดิม)':' · ยังไม่มีระยะธงอ้างอิง กรุณากรอกเอง');
 }else{
  holeMessage.textContent='หลุม '+hole+' · Par '+record+' (Pangya เดิม) · กรอกระยะและความสูงตามที่เห็นในเกมจริง';
 }
}
function applyPin(){
 const course=$('#course').value,hole=Number(holeSelect.value),index=pinSelect.value;
 if(index==='')return;
 const pins=window.XLAB_HOLE_DATA?.[course]?.pins?.[hole];
 if(!pins||!Number.isInteger(Number(index))||!pins[Number(index)])return;
 const [distance,height]=pins[Number(index)];
 form.elements.namedItem('distance').value=String(distance);
 approximatePinUnconfirmed=true;
 pinAccuracyWarning.hidden=false;
 if(height!==null)form.elements.namedItem('height').value=String(height);
 else form.elements.namedItem('height').value='';
 holeMessage.textContent='โหลดระยะธงอ้างอิงแล้ว ไม่ใช่ระยะทศนิยมจริง: โปรดแก้ระยะจากหน้าจอเกมก่อนใช้กับ Dunk';
 remember();
}
function changedHole(){
 approximatePinUnconfirmed=false;pinAccuracyWarning.hidden=true;
 // Clear stale input from previous hole, especially for Par 4/5.
 form.elements.namedItem('distance').value='';
 form.elements.namedItem('height').value='';
 renderHole();remember();
}
const restoredHole=holeSelect.value;
initHoleList();
if(restoredHole)holeSelect.value=restoredHole;
renderHole({keepInputs:true});
$('#course').addEventListener('change',changedHole);
holeSelect.addEventListener('change',changedHole);
parSelect.addEventListener('change',()=>{renderHole({keepInputs:true});remember();});
pinSelect.addEventListener('change',applyPin);
form.elements.namedItem('distance').addEventListener('input',()=>{approximatePinUnconfirmed=false;pinAccuracyWarning.hidden=true;});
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

const weatherSelect=form.elements.namedItem('weather'),lieSelect=form.elements.namedItem('lie'),groundInput=form.elements.namedItem('ground'),slopeInput=form.elements.namedItem('slope'),weatherAdjustInput=form.elements.namedItem('weatherAdjust');
const lieVisualButtons=Array.from(document.querySelectorAll('[data-lie-visual]'));
function syncLieVisual(){
 const lie=lieSelect.value,slope=Number(slopeInput.value),ground=groundInput.value;
 const selected={
  flat:lie==='fairway'&&slope===0,
  left:Number.isFinite(slope)&&slope<0,
  right:Number.isFinite(slope)&&slope>0,
  rough:lie==='rough95'||lie==='rough90',
  bunker:lie==='bunker80'
 };
 lieVisualButtons.forEach(btn=>{
  const active=!!selected[btn.dataset.lieVisual];
  btn.classList.toggle('isActive',active);
  btn.setAttribute('aria-pressed',String(active));
 });
 const surface=selected.bunker?'Bunker':selected.rough?'Rough':lie==='fairway'?'Fairway':'Ground กำหนดเอง';
 const tilt=selected.left?' · เอียงซ้าย':selected.right?' · เอียงขวา':' · ลูกเรียบ';
 $('#lieVisualFeedback').textContent=surface+' · Ground '+ground+'%'+tilt+' (Slope '+slopeInput.value+') · ใช้เลขที่แสดงในเกมเป็นหลัก';
}
lieVisualButtons.forEach(btn=>btn.addEventListener('click',()=>{
 const preset=btn.dataset.lieVisual;
 if(preset==='flat'){lieSelect.value='fairway';groundInput.value='100';slopeInput.value='0';}
 if(preset==='left')slopeInput.value=String(Number(slopeInput.value)<0?Number(slopeInput.value):-1);
 if(preset==='right')slopeInput.value=String(Number(slopeInput.value)>0?Number(slopeInput.value):1);
 if(preset==='rough'){if(lieSelect.value!=='rough95'&&lieSelect.value!=='rough90'){lieSelect.value='rough95';groundInput.value='95';}}
 if(preset==='bunker'){if(lieSelect.value!=='bunker80'){lieSelect.value='bunker80';groundInput.value='80';}}
 renderConditionsHint();syncLieVisual();remember();
}));

function renderConditionsHint(){
 $('#conditionsHint').textContent=(weatherSelect.value==='clear'?'อากาศปกติ ไม่เพิ่มระยะโดยค่าเริ่มต้น':'ฝน/หิมะ: เพิ่มระยะอ้างอิง ~2 yd ตามคู่มือ Pangya รุ่นเก่า (แก้ค่าได้); เป็นเพียงค่าอ้างอิงที่ยังไม่ยืนยัน')+
  ' · Ground '+groundInput.value+'% ส่งเข้า Engine; Slope '+slopeInput.value+' ส่งเป็นค่าเอียง ไม่ใช่จำนวนช่องเล็ง';
}
weatherSelect.addEventListener('change',()=>{
 weatherAdjustInput.value=weatherSelect.value==='clear'?'0':'2';
 renderConditionsHint();syncLieVisual();remember();
});
lieSelect.addEventListener('change',()=>{
 if(Object.hasOwn(LIE_GROUND,lieSelect.value))groundInput.value=String(LIE_GROUND[lieSelect.value]);
 renderConditionsHint();syncLieVisual();remember();
});
groundInput.addEventListener('input',()=>{
 // Manual Ground % takes precedence: keep the chosen Rough/Bunker classification.
 // Never replace the lie type with 'custom' solely because 80%/95% was edited.
 renderConditionsHint();syncLieVisual();remember();
});
slopeInput.addEventListener('input',()=>{renderConditionsHint();syncLieVisual();remember();});
weatherAdjustInput.addEventListener('input',()=>{renderConditionsHint();remember();});
document.querySelectorAll('[data-slope]').forEach(btn=>btn.addEventListener('click',()=>{
 const n=Number(btn.dataset.slope);
 slopeInput.value=String(n===0?0:Math.round((Number(slopeInput.value)+n)*10)/10);
 renderConditionsHint();syncLieVisual();remember();
}));
renderConditionsHint();syncLieVisual();
const shotSelect=form.elements.namedItem('shot'),psSelect=form.elements.namedItem('powershot');
function updateSpecialPS(){
 const special=shotSelect.value!=='DUNK';
 // Select 1PS when special shot is chosen; retain 2PS or Item when user explicitly selects it.
 if(special && psSelect.value==='0')psSelect.value='1';
 if(shotSelect.value==='BACKSPIN')psSelect.value='0';
 $('#psInfo').textContent=special
  ?'ท่าพิเศษใช้ Power Shot อยู่แล้ว เริ่มที่ 1 เกจ (+10 yd); เลือก 2 เกจได้เมื่อใช้จริง'
  :'Dunk ปกติไม่ใช้เกจ (สามารถเลือก Power Shot เพิ่มได้หากตีจริง)';
}
quickShotButtons.forEach(btn=>btn.addEventListener('click',()=>{
 shotSelect.value=btn.dataset.shot;
 shotSelect.dispatchEvent(new Event('change',{bubbles:true}));
 document.getElementById('calculate').focus({preventScroll:true});
}));
$('#scrollToResults').addEventListener('click',()=>document.getElementById('resultsSection').scrollIntoView({behavior:'smooth',block:'start'}));
$('#miniDetail').addEventListener('click',()=>document.getElementById('resultsSection').scrollIntoView({behavior:'smooth',block:'start'}));
shotSelect.addEventListener('change',()=>{
 if(!SHOTS.includes(shotSelect.value))shotSelect.value='DUNK';
 if(shotSelect.value==='DUNK')psSelect.value='0';
 else if(psSelect.value==='0')psSelect.value='1';
 syncShotButtons();updateSpecialPS();remember();
});
psSelect.addEventListener('change',()=>{updateSpecialPS();remember();});
updateSpecialPS();
syncShotButtons();
compass();
$('#angleSlider').addEventListener('input',e=>{form.elements.namedItem('angle').value=e.target.value;compass();remember();});
form.elements.namedItem('angle').addEventListener('input',()=>{compass();remember();});
document.querySelectorAll('[data-angle]').forEach(b=>b.addEventListener('click',()=>{const e=form.elements.namedItem('angle'),a=Number(e.value)||0;e.value=(a+Number(b.dataset.angle)+360)%360;compass();remember();}));
for(const n of ['maxrange','wind','spin'])form.elements.namedItem(n).addEventListener('input',renderGreenResearch);
form.addEventListener('input',e=>{if(e.target?.name){clearReferenceComparison();clearValidation(e.target.name);}validationSummary.hidden=true;remember();if(document.activeElement===form.elements.namedItem('wind'))compass();});
form.addEventListener('change',e=>{if(e.target?.name){clearReferenceComparison();clearValidation(e.target.name);}validationSummary.hidden=true;remember();});
$('#reset').addEventListener('click',()=>{
 if(autoCalcTimer!==null){clearTimeout(autoCalcTimer);autoCalcTimer=null;}
 const lastRange=latest1W();
 clearAllValidation();approximatePinUnconfirmed=false;pinAccuracyWarning.hidden=true;clearPowerHelp();
 for(const [k,v] of Object.entries(defaultValues)){const el=form.elements.namedItem(k);if(el)el.value=v;}
 form.elements.namedItem('distance').value='';
 form.elements.namedItem('height').value='';
 form.elements.namedItem('club').value='';
 form.elements.namedItem('maxrange').value=lastRange;
 renderHole();updateSpecialPS();syncShotButtons();renderConditionsHint();syncLieVisual();compass();
 remember(false);display([],0,{});
 status('รีเซ็ตแล้ว: ระยะหลุม ความสูง และไม้เป็น — · คงระยะ 1W ล่าสุด '+lastRange+' yd');
});
form.addEventListener('submit',e=>{
 e.preventDefault();
 const autoDriven=!e.submitter;
 if(autoCalcTimer!==null){clearTimeout(autoCalcTimer);autoCalcTimer=null;}
 submitting=true;
 try{
  clearAllValidation();
  const err=checkInputs();
  if(err){
   display([],0,{});
   showValidation(err.name,err.message,{focus:!autoDriven});
   status('ข้อมูลไม่ถูกต้อง: '+(LABELS[err.name]||err.name),true);
   return;
  }
  clearPowerHelp();
  status('กำลังตรวจสอบช็อตที่เลือก…');const i=input(),clubs=candidates(i),result=[];let attempted=0,fail=0;
  for(const club of clubs){
   const type=CLUB_INFO[club]?.type;
   // Preserve short-game solver behavior; do not fabricate unsupported putting results.
   if(type===CLUB_TYPE.PT)continue;
   for(const shot of [i.shot]){
    // Calculate only the explicitly selected shot; no comparison table.
    for(const ps of [i.powershot]){
      attempted++;
      try{const r=shot==='BACKSPIN'?estimateBackspin(i):simulate(i,club,shot,ps);if(r)result.push(r);else fail++;}catch{fail++;}
    }
   }
  }
  rank(result,i);display(result,attempted,i);

  const more=' · ไม้ '+label(i.club);
  status(result.length?(i.shot==='BACKSPIN'?'ผลสูตรประมาณ Backspin 0PS'+more+' — ต้องทดลองระยะตกและหมุนกลับในเกม':'ผลจำลอง '+i.shot+more+' — ยังไม่ยืนยันว่าตีลงหลุมได้จริง'):'ไม่มีแรงตี 0–100% ที่คำนวณได้สำหรับ '+i.shot+more);
  if(!result.length){
    let diagnostic=null;
    try{
      // The upstream solver deliberately returns >100% (up to 130%) as an
      // unreachable-range diagnostic. Never present this as a playable shot.
      const p=player(i);
      if(i.shot!=='BACKSPIN')diagnostic=find_power(p,CLUB_INFO[i.club],SHOT_TYPE[i.shot],i.powershot,
        i.adjustedDistance,i.height,i.wind,(360-i.angle)%360,i.ground,i.spin,i.curve,i.slope);
    }catch{}
    const required=diagnostic&&Number.isFinite(diagnostic.power)&&diagnostic.power>1
      ?' · ฟิสิกส์ต้องการแรงประมาณ '+fmt(diagnostic.power*100)+'% ซึ่งเกิน 100%': '';
    const rangeHint=i.club==='_1W'
      ?' ตรวจระยะ 1W ที่กรอก: '+fmt(i.maxrange,0)+'y เทียบกับระยะหลุม '+fmt(i.distance,2)+'y และตรวจเลข 1W บนหน้าจอเกมอีกครั้ง'
      :' ตรวจระยะอ้างอิงไม้และข้อมูลในเกมอีกครั้ง';
    showShotLimit(i.shot==='BACKSPIN'?'สูตรประมาณ Backspin เกิน 100% หรือไม่รองรับไม้/เงื่อนไขนี้ · ลองลดระยะหรือเปลี่ยนไม้':'หาแรงตี 0–100% ไม่ได้'+required+' ·'+rangeHint);
    if(i.club==='_1W'&&i.shot==='DUNK'&&i.maxrange===230){
      powerHelpText.textContent+=' · ภาพเกมที่คุณส่งมาระบุ 1W 280y แต่เว็บยังเป็น 230y';
      useGame280.hidden=false;
    }
    renderDunkRange(i,diagnostic);
    showBackspinAlternative(i);
  }
  remember(false);
 }catch(err){clearPowerHelp();display([],0,{});status(err?.message||'เกิดข้อผิดพลาด',true);if(approximatePinUnconfirmed)pinAccuracyWarning.hidden=false;}
 finally{submitting=false;}
});

function importSnapFragment(){
 if(!location.hash.startsWith('#snap='))return;
 const panel=$('#snapImportInfo');
 let payload;
 try{payload=JSON.parse(decodeURIComponent(location.hash.slice(6)));}
 catch{panel.textContent='ข้อมูล XlabSnap เสียหาย กรุณาแคปใหม่';panel.hidden=false;return;}
 try{history.replaceState(null,'',location.pathname+location.search);}catch{}
 if(!payload||payload.v!==1||payload.source!=='XlabSnap-Bridge-1.4'||
    !payload.fields||typeof payload.fields!=='object'){
  panel.textContent='รูปแบบข้อมูลไม่รองรับ กรุณาใช้ XlabSnap Companion v1.4';panel.hidden=false;return;
 }
 if(autoCalcTimer!==null){clearTimeout(autoCalcTimer);autoCalcTimer=null;}
 const vals=payload.fields,limits={
  distance:[.01,999],height:[-100,100],wind:[0,20],angle:[0,359.99],
  ground:[1,100],slope:[-100,100],maxrange:[180,400],bonus:[-20,60],
  spin:[-30,30],curve:[-30,30],powershot:[0,3]
 };
 const warn=new Set(Array.isArray(payload.uncertain)?payload.uncertain.filter(k=>typeof k==='string'):[]);
 clearAllValidation();clearPowerHelp();let n=0;
 for(const [name,[min,max]] of Object.entries(limits)){
  const v=vals[name],field=form.elements.namedItem(name);
  if(field&&typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max){field.value=String(v);n++;}
 }
 if(typeof vals.club==='string'&&CLUBS.some(([code])=>code===vals.club)){
  form.elements.namedItem('club').value=vals.club;n++;
 }
 if(typeof vals.shot==='string'&&SHOTS.includes(vals.shot)){
  form.elements.namedItem('shot').value=vals.shot;n++;
 }
 // Clear essential fields whose values were not reliably read from the screenshot.
 for(const key of ['distance','height','wind','angle','ground']){
  if(!(typeof vals[key]==='number'&&Number.isFinite(vals[key])&&
   vals[key]>=limits[key][0]&&vals[key]<=limits[key][1])){
    form.elements.namedItem(key).value='';warn.add(key);
  }
 }
 approximatePinUnconfirmed=false;pinAccuracyWarning.hidden=true;
 updateSpecialPS();syncShotButtons();renderConditionsHint();syncLieVisual();compass();
 remember(false);display([],0,{});
 const labels={distance:'ระยะหลุม',height:'ความสูง',wind:'ลม',angle:'องศาลม',ground:'Ground %',slope:'ลูกเอียง'};
 for(const key of warn)if(labels[key])markField(key,'อ่านจากภาพไม่ชัด: ตรวจค่าจากเกมก่อนใช้ผลคำนวณ','warning');
 panel.textContent='รับข้อมูลจากภาพแล้ว '+n+' ช่อง'+(warn.size
  ?' · กรุณาตรวจ/แก้ไข: '+[...warn].map(k=>labels[k]||k).join(', ')
  :' · อ่านข้อมูลครบ พร้อมคำนวณ (ตรวจค่าในเกมก่อนใช้)');
 panel.hidden=false;
 status(warn.size?'นำเข้าภาพแล้ว กรุณาตรวจช่องที่อ่านไม่ชัดก่อน CAL':'นำเข้าข้อมูลจากภาพสำเร็จ');
 if(!warn.size&&['distance','height','club','ground','wind','angle'].every(k=>
   String(form.elements.namedItem(k)?.value??'').trim()!==''))form.requestSubmit();
}
importSnapFragment();
})();
