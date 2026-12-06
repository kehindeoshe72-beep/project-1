/* EDIT 8: TEXT FOR THE MENU PAGES - change titles and text here */
const PAGES = {
  about: {
    title: "About Us",
    text: "TGCN is committed to academic excellence, strong moral values, innovation, leadership, and the holistic development of every student."
  },
  news: {
    title: "News & events",
    text: "Latest news and upcoming school events will be published here."
  },
  academics: {
    title: "Academics",
    text: "TGCN offers a broad academic programme designed to develop knowledge, discipline, creativity, critical thinking, and practical skills."
  },
  contacts: {
    title: "Contacts",
    text: "Phone: +000 000 0000 | Email: info@tgcn.edu | Address: Update this address with the school's official address."
  }
};

const $ = id => document.getElementById(id);
const ORDER={welcome:0,signup1:1,signin:1,signup2:2,home:3,page:3};
let cur='welcome';
function show(id){
  const dir = ORDER[id] >= ORDER[cur] ? 'fwd' : 'back', from = cur; cur = id;
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active','fwd','back'));
  const s = $(id); s.classList.add('active', dir);
  $('menu').classList.remove('open');
  s.scrollTop = 0; stagger(s);
  if (id === 'welcome') splitTitle();
  if (id === 'home'){
    type(document.querySelector('.vision'));
    if (from === 'signup2' || from === 'signin'){
      toast(from === 'signup2' ? 'Account created!' : 'Welcome back!');
      burst(app.clientWidth/2, app.clientHeight/3);
    }
  }
}

/* Navigation buttons */
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => show(b.dataset.go));
document.querySelectorAll('[data-menu]').forEach(b => b.onclick = () => $('menu').classList.toggle('open', b.dataset.menu === 'open'));
document.querySelectorAll('[data-page]').forEach(a => a.onclick = () => {
  const p = a.dataset.page;
  if (p === 'home') return show('home');
  $('page-title').textContent = PAGES[p].title;
  $('page-text').textContent = PAGES[p].text;
  show('page');
});

/* Sign-up step 1 -> step 2 */
$('next1').onclick = () => {
  if (!$('su-name').value.trim() || !$('su-dob').value || !$('su-class').value.trim()){
    $('err1').textContent = 'Please fill in every field.'; return;
  }
  $('err1').textContent = ''; show('signup2');
};

/* Browser-only demo accounts: for real multi-device accounts, use Firebase or Supabase. */
const getUsers = () => {
  try {
    const users = JSON.parse(localStorage.getItem('tgcn_users') || '[]');
    return Array.isArray(users) ? users : [];
  } catch (error) {
    return [];
  }
};

const saveUsers = users => localStorage.setItem('tgcn_users', JSON.stringify(users));

const toBase64 = bytes => btoa(String.fromCharCode(...bytes));
const fromBase64 = value => Uint8Array.from(atob(value), char => char.charCodeAt(0));

async function hashPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Secure account storage requires HTTPS or localhost.');
  }
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return toBase64(new Uint8Array(bits));
}

const randomSalt = () => {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return salt;
};

$('do-signup').onclick = async () => {
  const name = $('su-name').value.trim();
  const dob = $('su-dob').value;
  const cls = $('su-class').value.trim();
  const email = $('su-email').value.trim().toLowerCase();
  const p1 = $('su-pass').value;
  const p2 = $('su-pass2').value;

  if (!name || !dob || !cls) return $('err2').textContent = 'Please complete every sign-up field.';
  if (!/^\S+@\S+\.\S+$/.test(email)) return $('err2').textContent = 'Enter a valid email address.';
  if (p1.length < 8) return $('err2').textContent = 'Password must be at least 8 characters.';
  if (p1 !== p2) return $('err2').textContent = 'Passwords do not match.';

  const users = getUsers();
  if (users.some(user => user.email?.toLowerCase() === email)) {
    return $('err2').textContent = 'An account with this email already exists.';
  }
  if (users.some(user => user.name?.trim().toLowerCase() === name.toLowerCase())) {
    return $('err2').textContent = 'An account with this name already exists.';
  }

  try {
    const salt = randomSalt();
    const passwordHash = await hashPassword(p1, salt);
    users.push({ name, dob, cls, email, salt: toBase64(salt), passwordHash });
    saveUsers(users);
    $('su-email').value = '';
    $('su-pass').value = '';
    $('su-pass2').value = '';
    $('err2').textContent = '';
    show('home');
  } catch (error) {
    $('err2').textContent = error.message || 'Unable to create account.';
  }
};

$('do-signin').onclick = async () => {
  const name = $('si-name').value.trim().toLowerCase();
  const password = $('si-pass').value;
  if (!name || !password) return $('err3').textContent = 'Enter your name and password.';

  const user = getUsers().find(item => item.name?.trim().toLowerCase() === name);
  if (!user) return $('err3').textContent = 'Name or password is incorrect.';

  try {
    let valid = false;
    if (user.salt && user.passwordHash) {
      valid = await hashPassword(password, fromBase64(user.salt)) === user.passwordHash;
    } else if (user.pass) {
      // Temporary compatibility for accounts created by the old demo.
      valid = password === user.pass;
      if (valid) {
        const users = getUsers();
        const salt = randomSalt();
        const passwordHash = await hashPassword(password, salt);
        const index = users.findIndex(item => item.name?.toLowerCase() === name);
        if (index >= 0) {
          delete users[index].pass;
          users[index].salt = toBase64(salt);
          users[index].passwordHash = passwordHash;
          saveUsers(users);
        }
      }
    }

    if (!valid) return $('err3').textContent = 'Name or password is incorrect.';
    $('si-pass').value = '';
    $('err3').textContent = '';
    show('home');
  } catch (error) {
    $('err3').textContent = error.message || 'Unable to sign in.';
  }
};

/* ================= LIVELY LAYER (advanced JS) ================= */
const app = document.querySelector('.app');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Staggered entrance of each screen's elements */
function stagger(s){
  s.querySelectorAll('.form>*,#welcome .pill,.home-body h2,.vision,.page-body>*').forEach((e,i)=>{
    e.classList.remove('rise'); void e.offsetWidth;
    e.style.animationDelay = (.15 + i*.08) + 's'; e.classList.add('rise');
  });
}

/* Split the welcome title into letters that drop in and bob */
function splitTitle(){
  let i = 0;
  document.querySelectorAll('#welcome h1>span').forEach(sp=>{
    const t = sp.dataset.t || (sp.dataset.t = sp.textContent);
    sp.innerHTML = [...t].map(c=>`<span class="ch" style="--i:${i++}">${c}</span>`).join('');
  });
}

/* Typewriter effect for the vision text */
function type(el){
  const t = el.dataset.t || (el.dataset.t = el.textContent);
  clearInterval(el._t); el.textContent = ''; el.classList.add('typing'); let i = 0;
  el._t = setInterval(()=>{ el.textContent = t.slice(0, ++i); if (i >= t.length){ clearInterval(el._t); el.classList.remove('typing'); } }, 28);
}

/* Toast message */
const toastEl = document.createElement('div'); toastEl.className = 'toast'; app.appendChild(toastEl);
function toast(m){ toastEl.textContent = m; toastEl.classList.add('on'); setTimeout(()=>toastEl.classList.remove('on'), 2200); }

/* Ripple on buttons */
document.addEventListener('click', e=>{
  const b = e.target.closest('button.pill'); if (!b) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height), s = document.createElement('span');
  s.className = 'rip';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
  b.appendChild(s); setTimeout(()=>s.remove(), 600);
});

/* Shake the form whenever an error message appears */
document.querySelectorAll('.error').forEach(el=>new MutationObserver(()=>{
  if (!el.textContent) return;
  const f = el.closest('.form'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
}).observe(el,{childList:true,characterData:true,subtree:true}));

/* 3D tilt on the image boxes and vision card */
document.querySelectorAll('.img-box,.vision').forEach(el=>{
  el.addEventListener('pointermove', e=>{
    const r = el.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
    el.style.transform = `perspective(500px) rotateY(${x*14}deg) rotateX(${-y*14}deg) scale(1.03)`;
  });
  el.addEventListener('pointerleave', ()=>el.style.transform = '');
});

/* Back buttons + menu link order */
[['signup1','welcome'],['signup2','signup1'],['signin','welcome']].forEach(([a,b])=>{
  const x = document.createElement('button'); x.className = 'back'; x.textContent = '‹ Back'; x.onclick = ()=>show(b); $(a).appendChild(x);
});
document.querySelectorAll('.menu nav a').forEach((a,i)=>a.style.setProperty('--i', i));

/* Floating bubbles that dodge your finger/mouse, plus confetti */
const cv = document.createElement('canvas'); cv.id = 'fx'; app.prepend(cv);
const cx = cv.getContext('2d'); let W, H, P = [], mouse = {x:-999, y:-999};
function size(){ W = cv.width = app.clientWidth; H = cv.height = app.clientHeight; }
size(); addEventListener('resize', size);
for (let i = 0; i < 26; i++) P.push({x:Math.random()*W, y:Math.random()*H, r:6+Math.random()*26, vy:.2+Math.random()*.6, vx:(Math.random()-.5)*.3, a:.06+Math.random()*.12});
app.addEventListener('pointermove', e=>{ const b = app.getBoundingClientRect(); mouse.x = e.clientX-b.left; mouse.y = e.clientY-b.top; });
app.addEventListener('pointerleave', ()=>mouse.x = -999);
function burst(x, y){
  if (reduce) return;
  for (let i = 0; i < 60; i++){ const a = Math.random()*6.28, s = 3+Math.random()*6;
    P.push({x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s-4, r:3+Math.random()*4, conf:1, life:90, h:Math.random()*360}); }
}
function loop(){
  cx.clearRect(0, 0, W, H);
  for (let i = P.length-1; i >= 0; i--){
    const p = P[i];
    if (p.conf){
      p.vy += .18; p.x += p.vx; p.y += p.vy; p.vx *= .99;
      if (--p.life <= 0){ P.splice(i,1); continue; }
      cx.fillStyle = `hsla(${p.h},90%,70%,${p.life/90})`;
    } else {
      const dx = p.x-mouse.x, dy = p.y-mouse.y, d = Math.hypot(dx, dy) || 1;
      if (d < 90){ p.x += dx/d*2.5; p.y += dy/d*2.5; }
      p.x += p.vx; p.y -= p.vy;
      if (p.y < -p.r){ p.y = H+p.r; p.x = Math.random()*W; }
      cx.fillStyle = `rgba(255,255,255,${p.a})`;
    }
    cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
  }
  requestAnimationFrame(loop);
}
if (!reduce) loop();

/* Start-up: animate the welcome screen */
splitTitle(); stagger($('welcome'));

/* Allow Enter to submit password screens */
['su-email','su-pass','su-pass2'].forEach(id => $(id).addEventListener('keydown', event => {
  if (event.key === 'Enter') $('do-signup').click();
}));
['si-name','si-pass'].forEach(id => $(id).addEventListener('keydown', event => {
  if (event.key === 'Enter') $('do-signin').click();
}));
