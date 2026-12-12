/* XLab SmartCalc V5.0 — browser adapter for original Acrisio Smart Calculator.
 * This adapter is independent code. The physics source is preserved under vendor/.
 * Important: PB below is simulator-model PB, NOT a calibrated on-screen aim scale.
 */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const form = $('#form');
  const defaults = Object.fromEntries(new FormData(form));
  const fields = ['wind','angle','distance','height','club','maxrange','ground','slope','spin','curve'];
  const baseRange = {_1W:230,_2W:210,_3W:190};
  const shots = ['DUNK','TOMAHAWK','SPIKE','COBRA'];
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  function num(value, label, min, max) {
    if (value === '' || value == null) throw Error('กรุณาระบุ ' + label);
    const n = Number(value);
    if (!finite(n) || n < min || n > max) throw Error(label + ' ต้องอยู่ระหว่าง ' + min + ' ถึง ' + max);
    return n;
  }
  function values() {
    const raw = Object.fromEntries(new FormData(form));
    if (!Object.hasOwn(baseRange, raw.club)) throw Error('กรุณาเลือกไม้');
    const value = { club:raw.club };
    for (const [key, lo, hi] of [['wind',0,20],['angle',0,359],['distance',.01,999],['height',-100,100],['maxrange',40,400],['ground',1,100],['spin',-30,30],['curve',-30,30],['slope',-100,100]]) value[key] = num(raw[key], key, lo, hi);
    value.powerSlot = 15 + (value.maxrange - baseRange[value.club]) / 2;
    if (value.powerSlot < 0 || value.powerSlot > 100) throw Error('ระยะไม้ไม่สัมพันธ์กับชนิดไม้สำหรับสมมติฐาน Power Slot ที่ใช้');
    return value;
  }
  function calculateOne(i, shot) {
    const c = CLUB_INFO[i.club];
    if (!c || !Object.hasOwn(SHOT_TYPE,shot)) throw Error('Unknown club or shot');
    const p = {pwr:i.powerSlot,options:{auxpart:0,mascot:0,card:0,ps_auxpart:0,ps_mascot:0,ps_card:0,total(ps){return this.auxpart+(ps?this.ps_card:0)}}};
    const args = [p,c,SHOT_TYPE[shot],0,i.distance,i.height,i.wind,(360-i.angle)%360,i.ground,i.spin,i.curve,i.slope];
    let f = find_power(...args), converged = false;
    for(let n=0;n<40 && f.power!==-1;n++){
      const next=find_power(...args,Math.atan2(f.desvio*1.5,i.distance),f.power);
      if(next.power===-1){ f=next; break; }
      const delta=Math.abs(next.desvio-f.desvio);
      f=next;
      if(delta<.05){ converged=true; break; }
    }
    if(!converged) throw Error('Calculation did not converge');
    const aimYards=desvioByDegree(f.desvio,i.distance);
    const r={shotType:shot,power:f.power*100,shot:f.power*f.power_range,range:f.power_range,aim:aimYards,pb:aimYards/.2167};
    if(!Object.values(r).filter(x=>typeof x==='number').every(finite)) throw Error('Non-finite simulator result');
    if(Math.abs(r.range-i.maxrange)>.1 || r.power<=0 || r.power>100) throw Error('Out of supported shot range');
    return r;
  }
  function render(results) {
    const $body=$('#shotTable');
    $body.replaceChildren();
    if(!results.length){
      $('#powerResult').textContent='—'; $('#aimResult').textContent='—'; $('#bestShot').textContent='—'; $('#shotDetail').textContent='ไม่มีผลลัพธ์ที่ผ่านเงื่อนไข';
      const tr=$body.insertRow();const td=tr.insertCell();td.colSpan=3;td.className='empty';td.textContent='ไม่พบช็อตที่คำนวณได้';return;
    }
    const fmt=(v,d=2)=>Number(v).toFixed(d);
    const best=results[0];
    $('#powerResult').textContent=fmt(best.power)+'%';
    $('#aimResult').textContent=(best.pb>=0?'+':'')+fmt(best.pb);
    $('#bestShot').textContent=best.shotType;
    $('#shotDetail').textContent='Model distance '+fmt(best.shot)+' yd · '+fmt(best.aim)+' yd lateral (ยังไม่สอบเทียบ)';
    for(const r of results){
      const row=$body.insertRow();
      [r.shotType,fmt(r.power)+'%',(r.pb>=0?'+':'')+fmt(r.pb)].forEach(value=>{const td=row.insertCell();td.textContent=value;});
    }
  }
  function status(message,error=false){$('#status').textContent=message;$('#status').classList.toggle('error',error);}
  function compass(){
    const angle=Number($('#angle').value);
    if(finite(angle)){ $('#angleRead').textContent=angle.toFixed(angle%1?1:0)+'°';$('#arrow').style.transform='translate(-50%,-50%) rotate('+(angle-90)+'deg)';$('#angleSlider').value=String(Math.round(((angle%360)+360)%360));}
  }
  function remember(){
    try{localStorage.setItem('xlab-smartcalc-v5',JSON.stringify(Object.fromEntries(new FormData(form))));}catch{}
  }
  try{
    const raw=JSON.parse(localStorage.getItem('xlab-smartcalc-v5')||'null');
    if(raw && typeof raw==='object') for(const name of fields){const input=form.elements.namedItem(name);if(input && Object.hasOwn(raw,name))input.value=String(raw[name]);}
  }catch{}
  compass();
  $('#angleSlider').addEventListener('input',e=>{$('#angle').value=e.target.value;compass();remember();});
  $('#angle').addEventListener('input',()=>{compass();remember();});
  document.querySelectorAll('[data-angle]').forEach(b=>b.addEventListener('click',()=>{const angle=Number($('#angle').value)||0;$('#angle').value=String((angle+Number(b.dataset.angle)+360)%360);compass();remember();}));
  form.addEventListener('input',remember);
  $('#reset').addEventListener('click',()=>{for(const [k,v] of Object.entries(defaults)){const el=form.elements.namedItem(k);if(el)el.value=v;}compass();remember();render([]);status('คืนค่าเริ่มต้นแล้ว');});
  form.addEventListener('submit',e=>{
    e.preventDefault();status('กำลังคำนวณ...');
    try{
      const i=values();
      const results=[];
      for(const shot of shots){try{results.push(calculateOne(i,shot));}catch{}}
      results.sort((a,b)=>Math.abs(a.power-85)-Math.abs(b.power-85));
      render(results);
      status(results.length?'คำนวณสำเร็จ '+results.length+' ท่าตี (Acrisio model)':'ไม่พบช็อตที่ผ่านเงื่อนไข ลองเปลี่ยนไม้หรือระยะ');
      remember();
    }catch(err){render([]);status(err.message||'ไม่สามารถคำนวณได้',true);}
  });
})();