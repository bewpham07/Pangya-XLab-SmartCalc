/* Pangya Snap Mobile v1.5.1. Uses MIT SuperSS physics as ported in engine.js.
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
// Pangya XLab landscape HUD. Fractions calibrated against the supplied
// 1536x1067 screenshot: pin 227.73y, height -3.65m, wind 5m/s, 1W 280y.
// The separate OB 280.00y marker is NEVER a source for the hole distance.
function topViewRegions(){
 if(!imageBitmap)return [];
 const W=imageBitmap.width,H=imageBitmap.height;
 if(W/H<1.23||W/H>2.45)return [];
 const rect=(x,y,w,h)=>({x:Math.round(x*W),y:Math.round(y*H),
  w:Math.max(1,Math.round(w*W)),h:Math.max(1,Math.round(h*H))});
 return [
  {key:'distance',bounds:rect(.447,.252,.094,.033),mode:'red'},
  {key:'height',bounds:rect(.499,.22,.073,.033),mode:'white'},
  {key:'wind',bounds:rect(.944,.85,.051,.049),mode:'gray'},
  {key:'w1',bounds:rect(.017,.658,.049,.036),mode:'bright'}
 ];
}
function cleanHudText(v){return String(v||'').replace(/[−–—]/g,'-').replace(/,/g,'.').replace(/\s+/g,' ').trim();}
function hudNumber(key,text){
 let s=cleanHudText(text).replace(/[oO]/g,'0').replace(/[lI|]/g,'1');
 if(key==='distance'){
  s=s.replace(/(\d{2,3})\s*[-:]\s*(\d{2})\s*y?/gi,'$1.$2y');
  if(!/\d{2,3}\.\d{1,2}/.test(s))s=s.replace(/(\d{3})(\d{2})\s*y/gi,'$1.$2y');
 }
 if(key==='height')s=s.replace(/([+\-]\d{1,2})\s*[-:]\s*(\d{1,2})\s*m/gi,'$1.$2m');
 const range={distance:[40,400],height:[-100,100],wind:[0,20],w1:[180,400]}[key];
 if(!range)return null;
 let matches;
 if(key==='height'){
  // Never turn an uncertain negative into a positive height.
  matches=[...s.matchAll(/([+\-])\s*(\d{1,2})\s*[.]\s*(\d{1,2})/g)]
   .map(x=>Number(x[1]+x[2]+'.'+x[3]));
 }else if(key==='distance'){
  matches=[...s.matchAll(/(\d{2,3})\s*[.]\s*(\d{1,2})/g)]
   .map(x=>Number(x[1]+'.'+x[2]));
 }else if(key==='wind'){
  // In the blue outlined Pangya font OCR may read '5m' as 'Sim' or 'Sum'.
  if(/^s[1iluvyh]?m?$/i.test(s))s='5m';
  // The black outline may be mistaken for an extra '1' in 5m. Keep
  // the resulting value marked uncertain, never silently authoritative.
  if(/^51m?$/i.test(s))s='5m';
  matches=[...s.matchAll(/(?:^|\D)(\d{1,2})\s*(?:m|$)/gi)].map(x=>Number(x[1]));
  if(!matches.length&&/^\d{1,2}$/.test(s))matches=[Number(s)];
 }else{
  matches=[...s.matchAll(/(?:^|\D)(\d{3})\s*(?:y|$)/gi)].map(x=>Number(x[1]));
  if(!matches.length&&/^\d{3}$/.test(s))matches=[Number(s)];
 }
 matches=matches.filter(x=>Number.isFinite(x)&&x>=range[0]&&x<=range[1]);
 return matches.length===1?matches[0]:null;
}
function alternativeWindCrop(bounds){
 const src=canvasFromImage(bounds),out=document.createElement('canvas'),k=5,pad=18;
 out.width=src.width*k+pad*2;out.height=src.height*k+pad*2;
 const ctx=out.getContext('2d',{willReadFrequently:true});
 ctx.fillStyle='white';ctx.fillRect(0,0,out.width,out.height);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(src,pad,pad,src.width*k,src.height*k);
 const image=ctx.getImageData(0,0,out.width,out.height);
 for(let i=0;i<image.data.length;i+=4){
  const R=image.data[i],G=image.data[i+1],B=image.data[i+2];
  // Outline / text shadow is dark; remove bright blue dial background.
  const gray=Math.round(.299*R+.587*G+.114*B);
  const target=gray<122?0:255;
  image.data[i]=target;image.data[i+1]=target;image.data[i+2]=target;
 }
 ctx.putImageData(image,0,0);return out;
}
function processedHudCrop(bounds,mode){
 if(mode==='gray'){
  const src=canvasFromImage(bounds),out=document.createElement('canvas');
  out.width=src.width*4+32;out.height=src.height*4+32;
  const ctx=out.getContext('2d',{willReadFrequently:true});
  ctx.fillStyle='#fff';ctx.fillRect(0,0,out.width,out.height);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.drawImage(src,16,16,out.width-32,out.height-32);
  const frame=ctx.getImageData(0,0,out.width,out.height);
  for(let j=0;j<frame.data.length;j+=4){
   const g=Math.round(.299*frame.data[j]+.587*frame.data[j+1]+.114*frame.data[j+2]);
   frame.data[j]=g;frame.data[j+1]=g;frame.data[j+2]=g;
  }
  ctx.putImageData(frame,0,0);return out;
 }

 const src=canvasFromImage(bounds);
 const c=document.createElement('canvas'),factor=Math.max(2,Math.min(4,Math.floor(780/Math.max(1,src.width))));
 c.width=src.width*factor;c.height=src.height*factor;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
 ctx.drawImage(src,0,0,c.width,c.height);
 const frame=ctx.getImageData(0,0,c.width,c.height),p=frame.data;
 for(let j=0;j<p.length;j+=4){
  const r=p[j],g=p[j+1],b=p[j+2],max=Math.max(r,g,b),min=Math.min(r,g,b);
  let fg;
  if(mode==='red')fg=r>130 && r>g*1.34 && r>b*1.30;
  else if(mode==='white')fg=min>166&&max-min<66;
  else if(mode==='dark')fg=max<130;
  else fg=max>125&&max-min<110;
  const value=fg?0:255;p[j]=value;p[j+1]=value;p[j+2]=value;p[j+3]=255;
 }
 ctx.putImageData(frame,0,0);
 const out=document.createElement('canvas'),pad=18;
 out.width=c.width+pad*2;out.height=c.height+pad*2;
 const ox=out.getContext('2d');ox.fillStyle='#fff';ox.fillRect(0,0,out.width,out.height);ox.drawImage(c,pad,pad);
 return out;
}
// Visual estimate of the SCREEN arrow bearing. It does not establish the
// wind-from direction or the Pangya engine's convention.
function detectWindArrow(){
 if(!imageBitmap)return null;
 const W=imageBitmap.width,H=imageBitmap.height;
 if(W/H<1.23||W/H>2.45)return null;
 const cx=W*.9336,cy=H*.8235,r=Math.min(W*.039,H*.059);
 const size=112,c=document.createElement('canvas');
 c.width=c.height=size;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(imageBitmap,cx-r,cy-r,2*r,2*r,0,0,size,size);
 const pixels=ctx.getImageData(0,0,size,size).data;
 const bins=new Array(24).fill(0),rad=size/2;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const dx=x-rad,dy=y-rad,dist=Math.hypot(dx,dy);
  if(dist<rad*.56||dist>rad*.92)continue;
  const i=(y*size+x)*4,R=pixels[i],G=pixels[i+1],B=pixels[i+2];
  if(!(B>145&&G>95&&B-G>25&&R<90))continue;
  const angle=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
  bins[Math.floor(angle/15)%24]++;
 }
 const count=bins.reduce((sum,n)=>sum+n,0);
 const best=bins.indexOf(Math.max(...bins));
 const neighbors=bins[(best+23)%24]+bins[(best+1)%24];
 if(count<80||bins[best]<20||bins[best]+neighbors<count*.20)return null;
 return {bearing:((best+.5)*15)%360,count};
}

async function recognizeHudRegions(ocr,currentId){
 const regions=topViewRegions();
 if(!regions.length)return {read:[],failed:['ภาพไม่ใช่มุมกว้างตามตัวอย่าง']};
 const read=[],failed=[];
 for(const item of regions){
  if(currentId!==workId)return {read,failed};
  let n=null,lastText='';
  // Try region-appropriate image versions on small text. In the XLab
  // screenshot the blue 5m sometimes becomes 'Sm', 'Sim' or '51m'.
  const attempts=item.key==='wind'?3:2;
  for(let attempt=0;attempt<attempts&&n===null;attempt++){
   const canvas=attempt===0?processedHudCrop(item.bounds,item.mode):
    (attempt===1?canvasFromImage(item.bounds):alternativeWindCrop(item.bounds));
   try{
    const {data}=await ocr.recognize(canvas);
    if(currentId!==workId)return {read,failed};
    lastText=data?.text||'';n=hudNumber(item.key,lastText);
   }catch(err){failed.push(item.key+' OCR: '+String(err?.message||err).slice(0,70));break;}
  }
  if(n!==null){
   // All screenshot values are marked for verification even if OCR is confident.
   setValue(item.key,n,false);read.push(item.key);
  } else failed.push(item.key);
 }
 // Color segmentation supplies a tentative SCREEN bearing only.
 const arrow=detectWindArrow();
 if(arrow){
  setValue('angle',Math.round(arrow.bearing),false);
  $('windConvention').value='screen';
  read.push('angle');
 }else{
  $('angle').value='';$('angle').classList.add('uncertain');
  failed.push('angle');
 }
 if(read.includes('height'))$('height').title='ค่าความสูงจาก OCR อาจสับสนเลข 5/6 ในหลักทศนิยม ตรวจจากภาพก่อนคำนวณ';
 return {read,failed};
}
async function ensureOCR(){if(worker)return worker;$status('กำลังโหลดตัวอ่านตัวเลขสำหรับเบราว์เซอร์...');if(!window.Tesseract){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';s.onload=resolve;s.onerror=()=>reject(new Error('โหลด OCR ไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต'));document.head.append(s);});}
 worker=await Tesseract.createWorker('eng',1,{logger:m=>{if(m.status==='recognizing text')$status('กำลังอ่านตัวเลข '+Math.round((m.progress||0)*100)+'%');}});
 return worker;}
function canvasFromImage(bounds=null){if(!imageBitmap)return null;const c=document.createElement('canvas'),rect=bounds||{x:0,y:0,w:imageBitmap.width,h:imageBitmap.height};
 // Keep the original pixels as much as possible, cap image processing memory.
 const max=2000,scale=Math.min(2,max/Math.max(rect.w,rect.h));c.width=Math.max(1,Math.round(rect.w*scale));c.height=Math.max(1,Math.round(rect.h*scale));const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(imageBitmap,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);return c;}
async function runOCR(full=true,target=null,bounds=null){
 if(!imageBitmap)return;
 const id=++workId;
 try{
  const w=await ensureOCR();
  if(id!==workId)return;
  if(target){
   const cvs=canvasFromImage(bounds);
   const {data}=await w.recognize(cvs,{tessedit_pageseg_mode:'7',tessedit_char_whitelist:'0123456789.+-ym'});
   if(id!==workId)return;
   const raw=data?.text||'';
   const parsed=hudNumber(target,raw);
   // For a manually selected crop accept general numbers if the HUD
   // formatter does not apply, but never treat missing text as zero.
   const n=parsed??parseNum(raw,...limits[target]);
   if(n!==null){setValue(target,n,false);$status('อ่าน '+target+' ได้ '+n+' · ตรวจด้วยตาก่อนคำนวณ');}
   else $status('อ่านตัวเลขส่วนนี้ไม่สำเร็จ: ลากครอบเฉพาะตัวเลขและหน่วย y/m ให้ชัดขึ้นแล้วลองอีกครั้ง',true);
   return;
  }
  // For XLab landscape screenshots, read the dedicated HUD text zones
  // first. Whole-image text extraction often misreads the red OB marker.
  const hudRegions=topViewRegions();
  if(hudRegions.length){
   for(const key of ['distance','height','wind']){
    $(key).value='';$(key).classList.remove('confident','uncertain');
   }
   const hud=await recognizeHudRegions(w,id);
   if(id!==workId)return;
   const readable={distance:'ระยะหลุม',height:'ความสูง (ตรวจเลขท้าย)',wind:'ลม',w1:'ไม้ 1W',angle:'ทิศลูกศร (ประมาณ)'};
   const names=hud.read.map(x=>readable[x]||x);
   const missing=hud.failed.map(x=>readable[x]||x);
   $status(hud.read.length?'อ่านได้ '+names.join(', ')+
    (missing.length?' · ยังไม่พบ '+missing.join(', '):'')+
    ' · ตรวจช่องสีเหลือง โดยเฉพาะความสูงและทิศลมก่อนคำนวณ':
    'ยังอ่านค่า HUD จากรูปไม่ได้ · ลองปุ่มอ่านจากจุดในภาพเพื่อครอบทีละตัวเลข',!hud.read.length);
   return;
  }
  // Non-standard screenshot/camera photos: fall back to labelled text.
  const cvs=canvasFromImage();
  const {data}=await w.recognize(cvs);
  if(id!==workId)return;
  data.width=cvs.width;data.height=cvs.height;
  const found=extractFromLines(data);
  for(const [key,item] of Object.entries(found))setValue(key,item.n,false);
  $status(Object.keys(found).length?
   'อ่านข้อความได้ '+Object.keys(found).length+' ช่อง · กรุณาตรวจค่าทุกช่อง':
   'ไม่พบตัวเลขที่ระบุชื่อชัดเจน กรุณาลากครอบแต่ละจุด',!Object.keys(found).length);
 }catch(e){$status('อ่านภาพไม่สำเร็จ: '+(e?.message||e),true);}
}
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
// Generate short, explicitly *model-based* aiming instructions. A PB
// value is not intrinsically a screen square: zoom/viewport differs by player.
let lastNote='';
const SAVED_NOTE_KEY='pangya-snap-mobile-last-result';
function showSavedNote(){
 try{
  const x=localStorage.getItem(SAVED_NOTE_KEY)||'';
  const panel=$('savedNote');panel.hidden=!x;
  $('savedNoteValue').textContent=x;
 }catch{}
}
async function copyNote(value){
 if(!value)throw Error('ยังไม่มีข้อความผลลัพธ์ให้คัดลอก');
 if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);return;}
 const input=document.createElement('textarea');input.value=value;input.setAttribute('readonly','');
 input.style.position='fixed';input.style.left='-9999px';document.body.append(input);
 input.select();const ok=document.execCommand('copy');input.remove();
 if(!ok)throw Error('Safari ไม่อนุญาตให้คัดลอก กรุณาแตะช่องข้อความค้างไว้แล้วเลือกคัดลอก');
}
$('quickCalculate').addEventListener('click',()=>{
 $('quickStatus').textContent='ตรวจค่าที่อ่านจากภาพและดูผลคำนวณด้านล่าง';
 $('calculate').click();
 $('resultMessage').scrollIntoView({behavior:'smooth',block:'center'});
});
$('copyShotNote').addEventListener('click',async()=>{
 try{await copyNote($('shotNoteText').value);$('noteStatus').textContent='คัดลอกแล้ว · กลับไปวางในแชตของเกมได้หากเกมรองรับ';}
 catch(err){$('noteStatus').textContent=err.message;}
});
$('saveShotNote').addEventListener('click',()=>{
 const s=$('shotNoteText').value;
 if(!s){$('noteStatus').textContent='คำนวณผลให้สำเร็จก่อนบันทึก';return;}
 try{localStorage.setItem(SAVED_NOTE_KEY,s);showSavedNote();$('noteStatus').textContent='บันทึกผลล่าสุดใน Safari เครื่องนี้แล้ว';}
 catch(err){$('noteStatus').textContent='บันทึกไม่สำเร็จ: '+err.message;}
});
$('copySavedNote').addEventListener('click',async()=>{
 try{await copyNote($('savedNoteValue').textContent);$('noteStatus').textContent='คัดลอกผลที่บันทึกแล้ว';}
 catch(err){$('noteStatus').textContent=err.message;}
});
showSavedNote();

const fmt=(n,d=2)=>Number(n).toFixed(d);
$('calculate').addEventListener('click',async()=>{const btn=$('calculate');btn.disabled=true;try{const s=makeShot();$('resultMessage').textContent='กำลังจำลองวิถีลูก...';$('resultValues').hidden=true;await new Promise(r=>setTimeout(r,30));const a=answer(s);if(!a){$('resultMessage').textContent='โมเดลไม่พบแรงตีในช็อตนี้ ลองตรวจระยะไม้ ท่าตี หรือ Power Shot';return;}
 if(a.pct>100){$('resultMessage').textContent='ช็อตนี้ต้องใช้แรง '+fmt(a.pct)+'% ซึ่งเกิน 100% ตีตามเกจปกติไม่ได้ · ลองเปิด 1 Power Shot หรือเปลี่ยนไม้';return;}
 $('resultMessage').textContent='ผลจำลองจากฟิสิกส์ SuperSS';$('resultValues').hidden=false;$('shotSummary').textContent=names[s.club]+' · '+['Dunk','Tomahawk','Spike','Cobra'][s.kind]+' · '+['0PS','1PS','2PS','Item+15y'][s.ps];$('powerValue').textContent=fmt(a.pct)+'%';$('aimValue').textContent=Math.abs(a.aimDeg)<.005?'ตรงพิน':(a.aimDeg<0?'ซ้าย ':'ขวา ')+fmt(Math.abs(a.aimDeg))+'°';$('pbValue').textContent=fmt(Math.abs(a.pb))+' PB';$('missValue').textContent=fmt(a.miss)+' yd';$('resultCaution').textContent='ตำแหน่งเกจ '+fmt(a.yards,1)+'y / '+fmt(a.full,1)+'y เป็นค่าเทียบเกจ ไม่ใช่ระยะบินจริง · คลาดเคลื่อนของโมเดลอาจไม่ตรงเกม ต้องตรวจลมและข้อมูล OCR ก่อนใช้จริง';
 const direction=Math.abs(a.pb)<.005?'ตรงธง':(a.pb<0?'ซ้าย':'ขวา');
 const pb=Math.abs(a.pb);
 const aimText=direction==='ตรงธง'?'เล็งตรงพิน':('เล็ง'+direction+' '+fmt(pb)+' PB (ยืนยันสเกลก่อน)');
 const angleApprox=$('angle').classList.contains('uncertain')?' · มุมลมเป็นค่าประมาณ':'';
 const heightApprox=$('height').classList.contains('uncertain')?' · ตรวจความสูง OCR':'';
 const note=names[s.club]+' '+['Dunk','Toma','Spike','Cobra'][s.kind]+' '+['0PS','1PS','2PS','Item'][s.ps]+
  ' | '+aimText+' | Power '+fmt(a.pct)+'% | '+fmt(s.distance)+'y / '+fmt(s.wind,1)+'m'+angleApprox+heightApprox;
 $('shotNoteText').value=note;lastNote=note;
 $('noteStatus').textContent='กดคัดลอกเพื่อไปวางในเกม หรือบันทึกผลล่าสุด · PB ไม่ใช่จำนวนช่องจอแบบตายตัว';

 }catch(e){$('resultValues').hidden=true;$('resultMessage').textContent=e.message||String(e);}finally{btn.disabled=false;}});
})();
