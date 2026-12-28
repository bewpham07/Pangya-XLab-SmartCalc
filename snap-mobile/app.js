/* Pangya Snap Mobile v1.1. Uses MIT SuperSS physics as ported in engine.js.
   OCR uses Tesseract.js loaded on demand and runs in the browser (no server upload).
   User must verify screenshot-derived readings and game wind convention. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const fieldIds=['distance','height','wind','angle','ground','slope'];
const limits={distance:[.01,999],height:[-100,100],wind:[0,20],angle:[0,359.99],ground:[1,100],slope:[-100,100]};
const required=['distance','height','wind','angle'];
const keys={distance:['DISTANCE','DIST','YD','YARD','ระยะ'],height:['HEIGHT','HIGH','ALT','METER','สูง'],wind:['WIND','ลม'],angle:['ANGLE','DEG','องศา'],ground:['GROUND','LIE','พื้น'],slope:['SLOPE','เอียง']};
let imageBitmap=null,previewScale=1,cropTarget=null,dragStart=null,box=null,worker=null,workId=0;
const names=['1W','2W','3W','2I','3I','4I','5I','6I','7I','8I','9I','PW','SW'];
for(let i=0;i<names.length;i++) $('club').add(new Option(names[i],i));
const $status=(msg,err=false)=>{$('scanStatus').textContent=msg;$('scanStatus').className='scanStatus '+(err?'err':'ok');};
try{const v=localStorage.getItem('pangya-mobile-1w');if(v&&Number(v)>=180&&Number(v)<=400)$('w1').value=v;}catch{}
$('w1').addEventListener('input',()=>{const v=+$('w1').value;if(v>=180&&v<=400)try{localStorage.setItem('pangya-mobile-1w',String(v))}catch{}});
$('shot').addEventListener('change',()=>{if(+$('shot').value>0&&$('ps').value==='0')$('ps').value='1';});
function parseNum(s,lo,hi){if(!s)return null;const matches=String(s).replace(/,/g,'.').replace(/[−–]/g,'-').match(/[+\-]?(?:\d+\.\d+|\d+|\.\d+)/g)||[];
 const nums=matches.map(Number).filter(n=>Number.isFinite(n)&&n>=lo&&n<=hi);return nums.length?nums[0]:null;}
function setValue(id,value,certain=false){if(value===null||value===undefined)return;const e=$(id);e.value=String(value);e.classList.toggle('confident',certain);e.classList.toggle('uncertain',!certain);}
for(const id of fieldIds)$(id).addEventListener('input',()=>{$(id).classList.remove('confident','uncertain')});
function extractFromLines(data){const lines=(data?.lines?.length?data.lines:[]).map(x=>({text:(x.text||'').trim(),confidence:x.confidence||0}));const text=data?.text||'';
 const matches={};
 for(const id of fieldIds){let best=null;for(const l of lines){if(!keys[id].some(k=>l.text.toUpperCase().includes(k)))continue;let after=l.text;for(const k of keys[id])after=after.replace(new RegExp(k,'gi'),' ');const n=parseNum(after,...limits[id]);if(n!==null&&(!best||l.confidence>best.confidence))best={n,confidence:l.confidence};}
  if(best)matches[id]=best;
 }
 // Fallback labelled numeric patterns from multiline OCR. Never infer from naked unlabeled numbers.
 for(const id of fieldIds){if(matches[id])continue;const tags=keys[id].filter(x=>/^[A-Z]+$/.test(x));for(const tag of tags){const re=new RegExp('\\b'+tag+'\\b[^\\n\\r]{0,15}?[=: ]\\s*([+\\-]?\\d{1,3}(?:[.,]\\d{1,2})?)','i');const match=text.match(re);if(match){const n=parseNum(match[1],...limits[id]);if(n!==null){matches[id]={n,confidence:40};break;}}}}

 // Pangya top-view may show two red distances: the club range above the
 // flag and the actual pin range next to a signed white height. Pair the
 // distance with nearby signed elevation before considering it reliable.
 if(Array.isArray(data?.words)){
  const words=data.words.map(w=>({text:(w.text||'').replace(/,/g,'.').replace(/[−–]/g,'-').trim(),b:w.bbox||{},confidence:w.confidence||0}));
  const width=data.width||0,height=data.height||0;
  if(width&&height){
   const red=[],alt=[];
   for(const w of words){
    const cx=((w.b.x0||0)+(w.b.x1||0))/2,cy=((w.b.y0||0)+(w.b.y1||0))/2;
    const d=w.text.match(/^(\d{2,3}\.\d{2})\s*y?$/i);
    if(d&&Number(d[1])>=40&&Number(d[1])<=400&&cy>height*.06&&cy<height*.78)
     red.push({n:Number(d[1]),cx,cy,confidence:w.confidence});
    const h=w.text.match(/^([+\-]\d{1,2}\.\d{1,2})\s*m?$/i);
    if(h)alt.push({n:Number(h[1]),cx,cy,confidence:w.confidence});
   }
   let best=null;
   for(const d of red)for(const h of alt){
    const dx=Math.abs(d.cx-h.cx)/width,dy=Math.abs(d.cy-h.cy)/height;
    if(dx>.11||dy>.07)continue;
    const rank=dx+dy*2+(d.confidence<35?.1:0);
    if(!best||rank<best.rank)best={d,h,rank};
   }
   if(best){
    if(!matches.distance)matches.distance={n:best.d.n,confidence:Math.min(65,best.d.confidence)};
    if(!matches.height)matches.height={n:best.h.n,confidence:Math.min(65,best.h.confidence)};
   } else if(!matches.distance&&red.length===1&&red[0].confidence>=65){
    matches.distance={n:red[0].n,confidence:25};
   }
  }
 }
 return matches;}

// XLab/Pangya top-down HUD example: pin yard and signed height appear together
// around the flag. The OB marker above them is NOT the pin distance.
// Crop by ratios so a mobile screenshot can vary in resolution; never infer
// an angle from the wind-arrow graphic using digit-only OCR.
function topViewRegions(){
 if(!imageBitmap)return [];
 const W=imageBitmap.width,H=imageBitmap.height;
 if(W/H<1.23||W/H>2.4)return [];
 const rect=(x,y,w,h)=>({x:Math.round(x*W),y:Math.round(y*H),w:Math.round(w*W),h:Math.round(h*H)});
 return [
  {name:'pin',bounds:rect(.425,.195,.19,.13)},
  {name:'wind',bounds:rect(.875,.785,.125,.15)},
  {name:'club',bounds:rect(.0,.625,.145,.12)}
 ];
}
function cleanHudText(v){return String(v||'').replace(/[−–—]/g,'-').replace(/,/g,'.').replace(/\s+/g,' ');}
function hudPin(text){
 const t=cleanHudText(text);
 const distances=[...t.matchAll(/(\d{2,3})\s*[.,]\s*(\d{2})\s*[yY]/g)]
  .map(m=>Number(m[1]+'.'+m[2])).filter(n=>n>=40&&n<=400);
 const alt=[...t.matchAll(/([+\-])\s*(\d{1,2})\s*[.,]\s*(\d{1,2})\s*m\b/gi)]
  .map(m=>Number(m[1]+m[2]+'.'+m[3])).filter(n=>n>=-100&&n<=100);
 return {distance:distances.length===1?distances[0]:null,height:alt.length===1?alt[0]:null};
}
function hudWind(text){
 const vals=[...cleanHudText(text).matchAll(/\b(\d{1,2})\s*m\b/gi)]
  .map(m=>Number(m[1])).filter(n=>n>=0&&n<=20);
 return vals.length===1?vals[0]:null;
}
function hudClub(text){
 const vals=[...cleanHudText(text).matchAll(/\b(\d{3})\s*[yY]\b/g)]
  .map(m=>Number(m[1])).filter(n=>n>=180&&n<=400);
 return vals.length===1?vals[0]:null;
}
async function recognizeHudRegions(ocr,currentId){
 const regions=topViewRegions();
 if(!regions.length)return;
 const found={},messages=[];
 for(const item of regions){
  if(currentId!==workId)return;
  const crop=canvasFromImage(item.bounds);
  const result=await ocr.recognize(crop);
  if(currentId!==workId)return;
  const str=result?.data?.text||'';
  if(item.name==='pin'){
   const pin=hudPin(str);
   if(pin.distance!==null){found.distance=pin.distance;messages.push('ระยะหลุม');}
   if(pin.height!==null){found.height=pin.height;messages.push('ความสูง');}
  }else if(item.name==='wind'){
   const speed=hudWind(str);
   if(speed!==null){found.wind=speed;messages.push('ความเร็วลม');}
  }else{
   const club=hudClub(str);
   if(club!==null){found.w1=club;messages.push('ระยะไม้ 1W');}
  }
 }
 // Prioritize the paired pin HUD over uncertain full-image OCR that could
 // have taken 'OB 280.00y' or the 280y full club gauge instead.
 if(found.distance!==undefined)setValue('distance',found.distance,false);
 if(found.height!==undefined)setValue('height',found.height,false);
 if(found.wind!==undefined)setValue('wind',found.wind,false);
 if(found.w1!==undefined)setValue('w1',found.w1,false);
 if(Object.keys(found).length){
  $('angle').value='';$('angle').classList.add('uncertain');
  $status('อ่าน HUD เฉพาะตำแหน่ง: '+messages.join(', ')+' · ตรวจตัวเลขที่ไฮไลต์และกรอกองศาลมจากลูกศรเองก่อนคำนวณ');
 }
}

async function ensureOCR(){if(worker)return worker;$status('กำลังโหลดตัวอ่านตัวเลขสำหรับเบราว์เซอร์...');if(!window.Tesseract){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=resolve;s.onerror=()=>reject(new Error('โหลด OCR ไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต'));document.head.append(s);});}
 worker=await Tesseract.createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text')$status('กำลังอ่านตัวเลข '+Math.round((m.progress||0)*100)+'%');}});
 return worker;}
function canvasFromImage(bounds=null){if(!imageBitmap)return null;const c=document.createElement('canvas'),rect=bounds||{x:0,y:0,w:imageBitmap.width,h:imageBitmap.height};
 // Keep the original pixels as much as possible, cap image processing memory.
 const max=2000,scale=Math.min(2,max/Math.max(rect.w,rect.h));c.width=Math.max(1,Math.round(rect.w*scale));c.height=Math.max(1,Math.round(rect.h*scale));const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(imageBitmap,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);return c;}
async function runOCR(full=true,target=null,bounds=null){if(!imageBitmap)return;const id=++workId;try{const w=await ensureOCR();const cvs=canvasFromImage(bounds);const {data}=await w.recognize(cvs);data.width=cvs.width;data.height=cvs.height;if(id!==workId)return;if(target){
  const n=parseNum(data.text,...limits[target]);if(n!==null){setValue(target,n,(data.confidence||0)>=70);$status('อ่าน '+target+' ได้ '+n+' กรุณาตรวจด้วยตาก่อนคำนวณ');}else $status('อ่านตัวเลขส่วนนี้ไม่สำเร็จ กรุณากรอกเอง',true);
 }else{const found=extractFromLines(data);for(const [key,item] of Object.entries(found))setValue(key,item.n,item.confidence>=70);
 const count=Object.keys(found).length;$status(count?'อ่านได้ '+count+' ช่องจากภาพแล้ว กรุณาตรวจตัวเลขและช่องเหลืองก่อนกดคำนวณ':'ไม่พบตัวเลขที่ระบุชื่อช่องชัดเจน ใช้ปุ่มอ่านจากจุดในภาพเพื่อลากครอบตัวเลข',!count);
 // Scan precise top-view HUD zones after full-image OCR to avoid confusing
 // 280.00y OB with the 227.73y pin distance.
 await recognizeHudRegions(w,id);
 }
 }catch(e){$status('อ่านภาพไม่สำเร็จ: '+(e.message||e),true);}}
async function loadPhoto(file){if(!file)return;try{if(file.size>18*1024*1024)throw Error('ไฟล์ใหญ่เกิน 18MB');if(imageBitmap&&imageBitmap.close)imageBitmap.close();imageBitmap=await createImageBitmap(file,{imageOrientation:'from-image'});const c=$('previewCanvas'),limit=1000,scale=Math.min(1,limit/imageBitmap.width);previewScale=scale;c.width=Math.round(imageBitmap.width*scale);c.height=Math.round(imageBitmap.height*scale);c.getContext('2d').drawImage(imageBitmap,0,0,c.width,c.height);$('previewPanel').hidden=false;$status('โหลดภาพแล้ว กำลังอ่านตัวเลขจากภาพ...');await runOCR();}catch(e){$status('เปิดภาพไม่สำเร็จ: '+(e.message||e),true);}}
$('photoInput').addEventListener('change',e=>loadPhoto(e.target.files[0]));$('cameraInput').addEventListener('change',e=>loadPhoto(e.target.files[0]));$('fullOCR').addEventListener('click',()=>runOCR());
function cropCoords(e){const cvs=$('cropCanvas'),r=cvs.getBoundingClientRect();return {x:Math.max(0,Math.min(cvs.width,(e.clientX-r.left)*cvs.width/r.width)),y:Math.max(0,Math.min(cvs.height,(e.clientY-r.top)*cvs.height/r.height))};}
function drawCrop(){if(!imageBitmap)return;const c=$('cropCanvas');c.width=Math.round(Math.min(imageBitmap.width,1300));c.height=Math.round(imageBitmap.height*c.width/imageBitmap.width);const g=c.getContext('2d');g.drawImage(imageBitmap,0,0,c.width,c.height);if(box){g.fillStyle='rgba(79,220,170,.17)';g.strokeStyle='#62ffc1';g.lineWidth=3;g.fillRect(box.x,box.y,box.w,box.h);g.strokeRect(box.x,box.y,box.w,box.h);}}
for(const btn of document.querySelectorAll('.cropBtn'))btn.addEventListener('click',()=>{if(!imageBitmap){$status('กรุณาเลือกรูปก่อนอ่านตัวเลข',true);return;}cropTarget=btn.dataset.crop;box=null;$('cropTitle').textContent='อ่านค่า '+btn.parentElement.querySelector('label').textContent;$('cropModal').hidden=false;drawCrop();});
$('cancelCrop').addEventListener('click',()=>{$('cropModal').hidden=true;});const cvs=$('cropCanvas');cvs.addEventListener('pointerdown',e=>{dragStart=cropCoords(e);box=null;cvs.setPointerCapture(e.pointerId);});cvs.addEventListener('pointermove',e=>{if(!dragStart)return;const p=cropCoords(e);box={x:Math.min(p.x,dragStart.x),y:Math.min(p.y,dragStart.y),w:Math.abs(p.x-dragStart.x),h:Math.abs(p.y-dragStart.y)};drawCrop();});cvs.addEventListener('pointerup',e=>{if(dragStart){const p=cropCoords(e);box={x:Math.min(p.x,dragStart.x),y:Math.min(p.y,dragStart.y),w:Math.abs(p.x-dragStart.x),h:Math.abs(p.y-dragStart.y)};dragStart=null;drawCrop();}});
$('recognizeCrop').addEventListener('click',async()=>{if(!box||box.w<12||box.h<8){$status('กรุณาลากกรอบครอบตัวเลขให้ชัดเจน',true);return;}const factor=imageBitmap.width/cvs.width;const rect={x:Math.round(box.x*factor),y:Math.round(box.y*factor),w:Math.round(box.w*factor),h:Math.round(box.h*factor)};$('cropModal').hidden=true;await runOCR(false,cropTarget,rect);});
function getVal(id,min,max){const raw=$(id).value.trim();if(!raw)throw Error('กรุณากรอก '+document.querySelector('label[for="'+id+'"]').textContent.trim());const n=Number(raw);if(!Number.isFinite(n)||n<min||n>max)throw Error(id+' ต้องอยู่ระหว่าง '+min+' ถึง '+max);return n;}
function makeShot(){const dist=getVal('distance',.01,999),height=getVal('height',-100,100),wind=getVal('wind',0,20),rawAngle=getVal('angle',0,359.99),ground=getVal('ground',1,100),slope=getVal('slope',-100,100),w1=getVal('w1',180,400),i7=getVal('i7',70,240),psCard=getVal('psCard',0,40),spin=getVal('spin',-30,30),curve=getVal('curve',-30,30);
 let kind=+$('shot').value,ps=+$('ps').value,club=+$('club').value;if(kind>0&&ps===0){ps=1;$('ps').value='1';}const aux=i7-130,pwr=15+(w1-230-aux)/2;
 if(pwr<0||pwr>100)throw Error('1W กับ 7I ไม่สัมพันธ์กับ Power Slot ในฟิสิกส์');const degree=$('windConvention').value==='screen'?(rawAngle+180)%360:rawAngle;
 return {pwr,aux,psCard,club,kind,ps,distance:dist,height,wind,degree,ground,spin,curve,slope};}
const fmt=(n,d=2)=>Number(n).toFixed(d);
$('calculate').addEventListener('click',async()=>{const btn=$('calculate');btn.disabled=true;try{const s=makeShot();$('resultMessage').textContent='กำลังจำลองวิถีลูก...';$('resultValues').hidden=true;await new Promise(r=>setTimeout(r,30));const a=answer(s);if(!a){$('resultMessage').textContent='โมเดลไม่พบแรงตีในช็อตนี้ ลองตรวจระยะไม้ ท่าตี หรือ Power Shot';return;}
 if(a.pct>100){$('resultMessage').textContent='ช็อตนี้ต้องใช้แรง '+fmt(a.pct)+'% ซึ่งเกิน 100% ตีตามเกจปกติไม่ได้ · ลองเปิด 1 Power Shot หรือเปลี่ยนไม้';return;}
 $('resultMessage').textContent='ผลจำลองจากฟิสิกส์ SuperSS';$('resultValues').hidden=false;$('shotSummary').textContent=names[s.club]+' · '+['Dunk','Tomahawk','Spike','Cobra'][s.kind]+' · '+['0PS','1PS','2PS','Item+15y'][s.ps];$('powerValue').textContent=fmt(a.pct)+'%';$('aimValue').textContent=Math.abs(a.aimDeg)<.005?'ตรงพิน':(a.aimDeg<0?'ซ้าย ':'ขวา ')+fmt(Math.abs(a.aimDeg))+'°';$('pbValue').textContent=fmt(Math.abs(a.pb))+' PB';$('missValue').textContent=fmt(a.miss)+' yd';$('resultCaution').textContent='ตำแหน่งเกจ '+fmt(a.yards,1)+'y / '+fmt(a.full,1)+'y เป็นค่าเทียบเกจ ไม่ใช่ระยะบินจริง · คลาดเคลื่อนของโมเดลอาจไม่ตรงเกม ต้องตรวจลมและข้อมูล OCR ก่อนใช้จริง';
 }catch(e){$('resultValues').hidden=true;$('resultMessage').textContent=e.message||String(e);}finally{btn.disabled=false;}});
})();
