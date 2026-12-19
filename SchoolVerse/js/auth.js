// Protect inner pages: add data-protected="1" on <body> of those pages
if(document.body.dataset.protected && !sessionStorage.getItem('vpmUser')){
  location.href='../index.html';
}

const $=id=>document.getElementById(id);

// ===== BOOT SCREEN =====
(function(){
  const boot=$('boot'); if(!boot) return;
  document.body.classList.add('locked');
  const msgs=['Initializing system...','Loading modules...','Connecting database...','Securing connection...','Launching SchoolVerse...'];
  let p=0;
  const t=setInterval(()=>{
    p+=Math.random()*9+4; if(p>100)p=100;
    $('bootBar').style.width=p+'%';
    $('bootLine').textContent=msgs[Math.min(msgs.length-1,Math.floor(p/20))];
    if(p>=100){clearInterval(t);
      setTimeout(()=>{boot.classList.add('done');document.body.classList.remove('locked');runCounters();},350);
      setTimeout(()=>boot.remove(),1200);}
  },110);
})();

// ===== CLOCK + GREETING =====
(function(){
  if(!$('clock')) return;
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const mon=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function tick(){
    const d=new Date(),h=d.getHours(),z=n=>String(n).padStart(2,'0');
    $('clock').textContent=z(h)+':'+z(d.getMinutes())+':'+z(d.getSeconds());
    $('date').textContent=days[d.getDay()]+', '+d.getDate()+' '+mon[d.getMonth()]+' '+d.getFullYear();
    
  }
  tick();setInterval(tick,1000);
})();

// ===== COUNTERS =====
function runCounters(){
  document.querySelectorAll('[data-to]').forEach(el=>{
    const to=+el.dataset.to,suf=el.dataset.suffix||'';let n=0;const step=Math.max(1,to/60);
    const t=setInterval(()=>{n+=step;if(n>=to){n=to;clearInterval(t)}el.textContent=Math.floor(n)+suf},30);
  });
}

// ===== TYPING EFFECT =====
(function(){
  const el=$('typed'); if(!el) return;
  const lines=['Welcome to SchoolVerse','Smart. Secure. Futuristic.','Empowering V.P.M. Students'];
  let l=0,i=0,del=false;
  function tick(){
    const t=lines[l];el.textContent=t.substring(0,i);
    if(!del&&i<t.length){i++;setTimeout(tick,70);}
    else if(!del){del=true;setTimeout(tick,1400);}
    else if(i>0){i--;setTimeout(tick,35);}
    else{del=false;l=(l+1)%lines.length;setTimeout(tick,300);}
  }
  tick();
})();

// ===== 3D TILT =====
(function(){
  const t=$('tilt'); if(!t||matchMedia('(max-width:900px)').matches) return;
  addEventListener('mousemove',e=>{
    const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);
    t.style.transform='rotateY('+(x*14)+'deg) rotateX('+(-y*14)+'deg)';
  });
})();

// ===== LOGIN LOGIC =====
(function(){
  const form=$('loginForm'); if(!form) return;
  const card=$('card'),err=$('error'),pass=$('pass'),user=$('user'),btn=$('btn');
  const USERS={
    admin:  {p:'vpm@123',    name:'Admin'},
    teacher:{p:'teacher@123',name:'Teacher'},
    student:{p:'student@123',name:'Student'},
    parent: {p:'parent@123', name:'Parent'}
  };
  try{const o=JSON.parse(localStorage.getItem('vpmPasswords'))||{};Object.keys(o).forEach(k=>{if(USERS[k])USERS[k].p=o[k]})}catch(e){}
  const roleBtns=[...document.querySelectorAll('.role')];

  function pick(u){
    roleBtns.forEach((b,i)=>{
      const on=b.dataset.u===u;b.classList.toggle('active',on);
      if(on)$('roleGlow').style.transform='translateX('+(i*100)+'%)';
    });
    user.value=u;user.dispatchEvent(new Event('input'));
    {let o={};try{o=JSON.parse(localStorage.getItem('vpmPasswords'))||{}}catch(e){} $('hint').innerHTML=o[u]?'':'Demo: <b>'+u+'</b> / <b>'+USERS[u].p+'</b>';}
    err.textContent='';
  }
  roleBtns.forEach(b=>b.addEventListener('click',()=>pick(b.dataset.u)));

  // remember me
  const saved=localStorage.getItem('vpmRemember');
  if(saved&&USERS[saved]){pick(saved);$('remember').checked=true;} else {pick('admin');}

  $('eye').addEventListener('click',()=>{pass.type=pass.type==='password'?'text':'password'});
  pass.addEventListener('keyup',e=>{$('caps').classList.toggle('show',e.getModifierState&&e.getModifierState('CapsLock'))});
  $('forgot').addEventListener('click',e=>{e.preventDefault();err.className='error ok';err.textContent='Please contact the school administrator to reset your password.'});

  // ripple
  btn.addEventListener('click',e=>{
    const r=btn.getBoundingClientRect(),s=document.createElement('span'),d=Math.max(r.width,r.height);
    s.className='ripple';s.style.width=s.style.height=d+'px';
    s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';
    btn.appendChild(s);setTimeout(()=>s.remove(),600);
  });

  form.addEventListener('submit',e=>{
    e.preventDefault();
    const u=user.value.trim().toLowerCase(),p=pass.value;
    if(USERS[u]&&USERS[u].p===p){
      err.className='error ok';err.textContent='Identity verified';
      btn.querySelector('span').textContent='ACCESS GRANTED';
      sessionStorage.setItem('vpmUser',u);
      sessionStorage.setItem('vpmRole',USERS[u].name);
      if($('remember').checked)localStorage.setItem('vpmRemember',u);else localStorage.removeItem('vpmRemember');
      card.classList.add('success');
      setTimeout(()=>{
        $('wText').textContent='WELCOME, '+USERS[u].name.toUpperCase();
        $('welcome').classList.add('show');
        let w=0;const t=setInterval(()=>{w+=4;$('wBar').style.width=w+'%';
          if(w>=100){clearInterval(t);location.href='pages/dashboard.html';}},45);
      },700);
    }else{
      err.className='error';err.textContent='Incorrect username or password!';
      card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');
    }
  });
})();



