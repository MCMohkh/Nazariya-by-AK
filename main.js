document.getElementById('year').textContent=new Date().getFullYear();
const nt=document.getElementById('nav-toggle'),nl=document.getElementById('nav-links');
nt.addEventListener('click',()=>{const o=nl.classList.toggle('open');nt.setAttribute('aria-expanded',o);});
// logo fallback: if an image fails to load, show the brand name as a wordmark on the same tile
document.querySelectorAll('.tile img').forEach(img=>{
 const swap=()=>{const t=document.createElement('span');t.className='wm';t.textContent=img.dataset.name||img.alt;img.replaceWith(t);};
 img.addEventListener('error',swap);
 if(img.complete&&!img.naturalWidth)img.decode().catch(swap);});
// work filter
const chips=document.querySelectorAll('#chips .chip');
chips.forEach(c=>c.addEventListener('click',()=>{
 chips.forEach(x=>{x.classList.remove('on');x.setAttribute('aria-pressed','false');});
 c.classList.add('on');c.setAttribute('aria-pressed','true');
 document.querySelectorAll('#cards .card').forEach(b=>{
  const all=c.dataset.f==='all';
  b.classList.toggle('hide',all?false:(b.dataset.sector!==c.dataset.f));});}));
// contact form -> Google Apps Script -> Google Sheet
const form=document.getElementById('contact-form');
if(form){const oc=document.getElementById('other-check'),oi=document.getElementById('other-input');
 oc.addEventListener('change',()=>oi.classList.toggle('show',oc.checked));
 const st=document.getElementById('form-status'),btn=form.querySelector('[type=submit]'),ok=st.textContent;
 form.addEventListener('submit',e=>{e.preventDefault();btn.disabled=true;st.classList.remove('show');
  const fail=err=>{console.error('Enquiry form error:',err);btn.disabled=false;st.textContent='Something went wrong. Please try again shortly.';st.classList.add('show');};
  fetch(form.action,{method:'POST',body:new URLSearchParams(new FormData(form))})
  .then(r=>r.text()).then(t=>{let d;try{d=JSON.parse(t);}catch(_){throw new Error('Non-JSON reply from Apps Script: '+t.slice(0,160));}
   if(!d.ok)throw new Error(d.error||'Rejected by Apps Script');
   st.textContent=ok;form.classList.add('hide-on-success');st.classList.add('show');})
  .catch(fail);});}

// scroll reveal + count-up (skipped for reduced motion)
const calm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function countUp(root){
 root.querySelectorAll('[data-count]').forEach(n=>{
  const t=+n.dataset.count,c=n.dataset.comma,t0=performance.now(),d=1500;
  const fmt=v=>(c?v.toLocaleString('en-US'):v)+'+';
  (function f(now){const p=Math.min((now-t0)/d,1),e=1-Math.pow(1-p,3);n.textContent=fmt(Math.round(t*e));if(p<1)requestAnimationFrame(f);})(t0);});
}
if(!calm&&'IntersectionObserver' in window){
 const sel='.sh,.svc-item,.card,.tl,.person,.step,.roll>div,.prose,.portrait,.callout,.tiles .tile,.panel .row,.chips,.facts,.stat,.strip .lab';
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.add('in');io.unobserve(t);
  if(t.querySelector('[data-count]')||t.matches('[data-count]'))countUp(t);}}),{threshold:.12});
 document.querySelectorAll(sel).forEach(el=>{el.classList.add('rv');
  el.style.setProperty('--d',Math.min([...el.parentElement.children].indexOf(el),6)*.07+'s');io.observe(el);});
}
