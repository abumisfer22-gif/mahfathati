// بديل أوامر الأندرويد: إنشاء PDF والمشاركة داخل المتصفح
(()=>{let EN=false;try{EN=localStorage.getItem('expenses.lang')==='en'}catch(e){}
const T=(a,e)=>EN?e:a,H=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const panel=html=>{const o=document.getElementById('ios');if(o)o.remove();const d=document.createElement('div');d.id='ios';d.setAttribute('role','dialog');d.innerHTML='<div>'+html+'</div>';document.body.appendChild(d);return d};
const down=f=>{const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)};
// المشاركة تحتاج لمسة جديدة بعد تجهيز الملف
const offer=(f,ok)=>{const d=panel(`<h2>${T('الملف جاهز','File ready')}</h2><p>${H(f.name).replace(/(\d[\d-]*\.\w+)$/,'<bdi dir="ltr">$1</bdi>')}</p><p>${T('للحفظ اختر «حفظ في الملفات»، أو أرسله في الواتساب.','To keep it, choose “Save to Files”, or send it on WhatsApp.')}</p><button type="button" class="go">${T('حفظ أو مشاركة','Save or share')}</button><button type="button" class="q">${T('إغلاق','Close')}</button>`);
  d.querySelector('.q').onclick=()=>d.remove();
  d.querySelector('.go').onclick=async()=>{let can=false;try{can=!!navigator.canShare&&navigator.canShare({files:[f]})}catch(e){}
    if(can)try{await navigator.share({files:[f]})}catch(e){if(e&&e.name==='AbortError')return;down(f)}else down(f);d.remove();ok()}};
let lib;const load=()=>lib||(lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='h2c.js';s.onload=ok;s.onerror=()=>{lib=null;no()};document.head.appendChild(s)}));
const enc=s=>new TextEncoder().encode(s);
function pdf(P){const out=[],off=[];let n=0;const put=x=>{const b=typeof x==='string'?enc(x):x;out.push(b);n+=b.length},obj=(i,f)=>{off[i]=n;put(i+' 0 obj\n');f();put('\nendobj\n')};
  put('%PDF-1.4\n');obj(1,()=>put('<</Type/Catalog/Pages 2 0 R>>'));obj(2,()=>put(`<</Type/Pages/Count ${P.length}/Kids[${P.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`));
  P.forEach((p,i)=>{const k=3+i*3,c=`q ${p.w} 0 0 ${p.h} 0 0 cm /I Do Q`;
    obj(k,()=>put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.w} ${p.h}]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`));
    obj(k+1,()=>{put(`<</Type/XObject/Subtype/Image/Width ${p.pw}/Height ${p.ph}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.d.length}>>stream\n`);put(p.d);put('\nendstream')});
    obj(k+2,()=>put(`<</Length ${c.length}>>stream\n${c}\nendstream`))});
  const x=n,N=3+P.length*3;put(`xref\n0 ${N}\n0000000000 65535 f \n`);for(let i=1;i<N;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return out}
// رسم النص سطرًا سطرًا بترتيب المتصفح نفسه، حتى تبقى الحروف العربية متصلة
function text(root,c,k){const x=c.getContext('2d'),D=root.ownerDocument,W=D.defaultView,o=root.getBoundingClientRect(),w=D.createTreeWalker(root,4),r=D.createRange();let t;
  while(t=w.nextNode()){const s=t.data;if(!s.trim())continue;const e=t.parentElement,cs=W.getComputedStyle(e);if(cs.visibility==='hidden')continue;
    const L=[];for(let i=0;i<s.length;i++){r.setStart(t,i);r.setEnd(t,i+1);const q=[...r.getClientRects()].find(q=>q.width>0);if(!q){if(L.length)L[L.length-1].b=i+1;continue}
      const l=L[L.length-1];if(l&&Math.abs(l.t-q.top)<q.height/2){l.b=i+1;l.x=Math.min(l.x,q.left);l.r=Math.max(l.r,q.right)}else L.push({a:i,b:i+1,t:q.top,h:q.height,x:q.left,r:q.right})}
    let C={l:o.left,t:o.top,r:o.right,b:o.bottom},el=null;for(let n=e;n&&n!==root;n=n.parentElement){const z=W.getComputedStyle(n);if(z.overflowX==='visible')continue;const q=n.getBoundingClientRect();
      C={l:Math.max(C.l,q.left),t:Math.max(C.t,q.top),r:Math.min(C.r,q.right),b:Math.min(C.b,q.bottom)};if(z.textOverflow==='ellipsis'&&!el)el=q}
    const cl=parseInt(cs.webkitLineClamp)||0,rtl=cs.direction==='rtl';
    x.save();x.setTransform(k,0,0,k,-o.left*k,-o.top*k);x.beginPath();x.rect(C.l,C.t,C.r-C.l,C.b-C.t);x.clip();
    x.font=`${cs.fontWeight} ${cs.fontSize} Alexandria,sans-serif`;x.fillStyle=cs.color;x.direction=cs.direction;x.textAlign='left';x.textBaseline='alphabetic';
    (cl?L.slice(0,cl):L).forEach((l,i)=>{let v=s.slice(l.a,l.b).replace(/\s+/g,' ').trim();if(!v)return;const more=cl&&i===cl-1&&L.length>cl,cut=el&&(l.x<el.left-1||l.r>el.right+1);let X=l.x,R=l.r;
      if(more||cut){const B=cut?el:e.getBoundingClientRect(),G=[...v];while(G.length&&x.measureText(G.join('').trim()+'…').width>B.width)G.pop();v=G.join('').trim()+'…';const m=x.measureText(v).width;if(rtl){R=Math.min(l.r,B.right);X=R-m}else{X=Math.max(l.x,B.left);R=X+m}}
      const m=x.measureText(v),A=m.fontBoundingBoxAscent,d=m.fontBoundingBoxDescent,y=l.t+(l.h-A-d)/2+A,f=m.width?(R-X)/m.width:1;
      x.save();x.translate(X,y);if(f>.8&&f<1.2)x.scale(f,1);x.fillText(v,0,0);x.restore()});x.restore()}}
async function render(html,name){let f;try{await load();
    f=document.createElement('iframe');f.setAttribute('aria-hidden','true');f.style.cssText='position:fixed;left:-2000px;top:0;width:595px;height:842px;border:0';document.body.appendChild(f);
    const D=f.contentDocument;D.open();D.write(html);D.close();
    await Promise.all([400,500,600,700].map(w=>D.fonts.load(w+' 12px Alexandria','ا1a')));await Promise.all([...D.images].map(i=>i.decode?i.decode().catch(()=>{}):0));
    const P=[];for(const s of D.querySelectorAll('.p')){const c=await html2canvas(s,{scale:3,logging:false,backgroundColor:'#ffffff',windowWidth:595,onclone:d=>{const z=d.createElement('style');z.textContent='*{color:transparent!important}.p tr:has(th),.p tr.tot{background:#1b2f4e}';d.head.appendChild(z)}});text(s,c,3);
      const b=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('blob')),'image/jpeg',.92));
      P.push({w:s.offsetWidth,h:s.offsetHeight,pw:c.width,ph:c.height,d:new Uint8Array(await b.arrayBuffer())});c.width=c.height=0}
    if(!P.length)throw new Error('empty');window.onPdfDone('');offer(new File(pdf(P),name,{type:'application/pdf'}),()=>window.onPdfDone('saved'));
  }catch(e){window.pdfErr=String(e&&e.stack||e);window.onPdfDone('error')}finally{if(f)f.remove()}}
window.AndroidApp={makePdf:(h,n)=>{render(h,n)},makeSlip:(h,n)=>{render(h,n)},saveBackup:(d,n)=>offer(new File([d],n,{type:'application/json'}),()=>window.onBackupSaved('ok'))};
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
if(ios&&!app)addEventListener('DOMContentLoaded',()=>{const d=panel(`<h2>${T('ثبّت «محفظتي» على جوالك أول','Install My Wallet first')}</h2><ol><li>${T('افتح هذي الصفحة في Safari، واضغط زر المشاركة','Open this page in Safari and tap Share')} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>${T('، وممكن تلقاه داخل زر ⋯',' (it may be inside ⋯)')}</li><li>${T('اختر «إضافة إلى الشاشة الرئيسية» ثم «إضافة»','Choose “Add to Home Screen”, then “Add”')}</li><li>${T('افتح «محفظتي» من الأيقونة الجديدة','Open My Wallet from the new icon')}</li></ol><p>${T('سجّل بياناتك من الأيقونة، لأن اللي تسجله هنا في Safari ما ينتقل لها.','Enter your data from the icon: what you enter here in Safari does not move to it.')}</p><button type="button" class="q">${T('أبي أجرّب هنا فقط','Just let me try it here')}</button>`);d.querySelector('.q').onclick=()=>d.remove()});
})();
