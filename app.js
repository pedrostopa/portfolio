{
  const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const toastEl=$('#toast');let tt;
  const toast=m=>{toastEl.textContent=m;toastEl.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('show'),2600)};
  const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}};
  const clone=o=>o==null?null:JSON.parse(JSON.stringify(o));
  const okUrl=u=>typeof u==='string'&&(u.startsWith('/_blob/')||u.startsWith('https://'));

  /* ---------- chave de perfil ---------- */
  const sw=$('#sw'),lab=$('#sw-l'),cri=$('.side.cri'),adm=$('.side.adm');
  const pick=a=>{
    if((sw.getAttribute('aria-checked')==='true')!==a)buzz();
    sw.setAttribute('aria-checked',a);
    cri.classList.toggle('on',!a);adm.classList.toggle('on',a);
    lab.textContent=a?'Administrativo':'Criativo';
    $('.home').dataset.pick=a?'a':'c';
  };
  // entrar: o lado escolhido desliza e cobre a tela, depois o portfólio entra vindo do mesmo lado
  let sliding=false,slideIn='';
  $$('.home .enter').forEach(b=>b.addEventListener('click',e=>{
    if(reduce||sliding)return;
    e.preventDefault();sliding=true;
    const a=b.closest('.side').classList.contains('adm'),home=$('.home'),href=b.getAttribute('href');
    home.classList.add(a?'go-a':'go-c');
    setTimeout(()=>{slideIn=a?'in-r':'in-l';location.hash=href;setTimeout(()=>{home.classList.remove('go-a','go-c');sliding=false},50)},560);
  }));
  sw.addEventListener('click',e=>{e.stopPropagation();pick(sw.getAttribute('aria-checked')!=='true')});
  sw.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')pick(false);if(e.key==='ArrowRight')pick(true)});
  const sideClick=(el,a)=>el.addEventListener('click',()=>pick(a));
  sideClick(cri,false);sideClick(adm,true);

  /* ---------- rotas ---------- */
  let current=null;
  const showView=id=>{
    const v=document.getElementById(id);
    $$('.view').forEach(x=>x.hidden=x!==v);
    $$('.tabbar').forEach(t=>t.hidden=!t.dataset.for.split(' ').includes(id));
    document.body.dataset.view=id;current=v;
  };
  const route=()=>{
    let h='inicio';try{h=decodeURIComponent(location.hash.slice(1))||h}catch{/* link com # inválido: abre o início */}
    const el=document.getElementById(h)||document.getElementById('inicio');
    const v=el.closest('.view');
    const prev=current&&current.id;
    if(el.dataset.panel){
      $$('[data-panel="'+el.dataset.panel+'"]',v).forEach(x=>x.hidden=x!==el);
      $$('.wp-tabs a',v).forEach(a=>a.setAttribute('aria-selected',a.dataset.tab===el.id));
    }
    showView(v.id);
    if(v.id==='experiencia'&&prev==='administrativo')slideIn=slideIn||'in-r';if(prev==='experiencia'&&v.id==='administrativo')slideIn=slideIn||'in-l';
    if(!reduce&&prev&&prev!==v.id){
      const SUB=['design','video','social'];
      const cls=slideIn||(SUB.includes(v.id)?(SUB.includes(prev)?(SUB.indexOf(v.id)>SUB.indexOf(prev)?'in-r':'in-l'):'in-r'):SUB.includes(prev)?'in-l':v.id==='inicio'?(prev==='administrativo'?'in-r':'in-l'):v.id==='administrativo'?'in-r':'in-l');
      v.classList.remove('in-l','in-r');void v.offsetWidth;v.classList.add(cls);
      v.addEventListener('animationend',()=>v.classList.remove(cls),{once:true});
    }
    slideIn='';
    fitBig();
    if(el.dataset.panel&&prev===v.id){const t=$('.wp-tabs',v);if(!t)scrollTo(0,0);else if(t.getBoundingClientRect().top<0)t.scrollIntoView({block:'start'})}
    else if(el===v||el.dataset.panel)scrollTo(0,0);else el.scrollIntoView();
    revealCasc(v);
    tick();
  };
  addEventListener('hashchange',route);
  // imagens dos projetos entram em cascata ao rolar
  var cascIO=null;
  // imagens dos projetos entram em cascata ao rolar
  function checkCasc(){for(const f of $$('.view:not([hidden]) .casc figure:not(.in)')){const c=f.closest('.case');if(c&&!c.classList.contains('open'))continue;if(reduce||f.getBoundingClientRect().top<innerHeight*.92)f.classList.add('in')}}
  let cascRaf=0;addEventListener('scroll',()=>{if(!cascRaf)cascRaf=requestAnimationFrame(()=>{cascRaf=0;checkCasc()})},{passive:true});
  function revealCasc(){setTimeout(checkCasc,60)}
  // faixas de identidade: abrir e fechar
  function toggleCase(c,open){
    c.classList.toggle('open',open);c.querySelector('.case-bar').setAttribute('aria-expanded',open);
    if(open){setTimeout(checkCasc,120);setTimeout(checkCasc,650)}
  }
  $$('.case').forEach(c=>{
    c.querySelector('.case-bar').addEventListener('click',()=>{toggleCase(c,!c.classList.contains('open'))});
    c.querySelector('.case-close').addEventListener('click',()=>{toggleCase(c,false);c.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'})});
  });
  // cards de serviço abrem a página de cada um
  $$('.svc-go').forEach(c=>c.addEventListener('click',ev=>{if(ev.target.closest('a'))return;location.hash=c.dataset.go}));

  /* ---------- botões: ripple + vibração ---------- */
  document.addEventListener('pointerdown',e=>{
    const b=e.target.closest('.btn,.ways a,.tabbar a,.links a');
    if(!b)return;
    if(e.pointerType==='touch')buzz();
    if(reduce)return;
    const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,sp=document.createElement('span');
    sp.className='ripple';sp.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
    b.appendChild(sp);setTimeout(()=>sp.remove(),600);
  });

  /* ---------- animação de rolagem + aba ativa ---------- */
  let ticking=false;
  function tick(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{
      ticking=false;
      const H=innerHeight;
      if(!reduce&&current)for(const el of current.querySelectorAll('[data-par]')){
        const r=el.getBoundingClientRect();
        if(r.bottom<-100||r.top>H+100)continue;
        const p=Math.max(-1,Math.min(1,(r.top+r.height/2-H/2)/H));
        el.style.setProperty('--p',p.toFixed(3));
        el.style.setProperty('--a',Math.abs(p).toFixed(3));
      }
      const tb=$('.tabbar:not([hidden])');
      if(tb){
        let on=null;
        for(const a of tb.querySelectorAll('a[data-sec]')){
          const sec=document.getElementById(a.dataset.sec);
          if(sec&&!sec.hidden&&sec.closest('.view')===current&&sec.getBoundingClientRect().top<H*.45)on=a;
        }
        tb.querySelectorAll('a').forEach(a=>a.toggleAttribute('aria-current',a===on));
      }
    });
  }
  addEventListener('scroll',tick,{passive:true});
  addEventListener('resize',tick);
  const atTop=()=>document.documentElement.classList.toggle('at-top',scrollY<240);
  addEventListener('scroll',atTop,{passive:true});atTop();

  /* ---------- toque: puxar para atualizar, elástico, deslizar perfis ---------- */
  const ptr=$('#ptr');
  let sx=0,sy=0,mode=null,dist=0,busy=false;
  const rub=d=>140*(1-Math.exp(-d/220));
  const atBottom=()=>innerHeight+scrollY>=document.documentElement.scrollHeight-2;
  const setPull=(y,anim)=>{
    if(!current)return;
    current.style.transition=ptr.style.transition=anim?'transform .45s cubic-bezier(.2,1.4,.4,1)':'none';
    current.style.transform=y?`translateY(${y}px)`:'';
  };
  addEventListener('touchstart',e=>{
    if(e.touches.length>1||busy||e.target.closest?.('#zv,#pv'))return;
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;mode=null;dist=0;
  },{passive:true});
  addEventListener('touchmove',e=>{
    if(busy||e.target.closest?.('#zv,#pv'))return;
    const dx=e.touches[0].clientX-sx,dy=e.touches[0].clientY-sy;
    if(!mode){
      if(Math.abs(dx)>Math.abs(dy))return;
      if(dy>4&&scrollY<=0)mode='top';
      else if(dy<-4&&atBottom()&&current.id!=='inicio')mode='bottom';
      else return;
    }
    if(e.cancelable)e.preventDefault();
    if(mode==='top'){
      dist=rub(Math.max(0,dy));setPull(dist*.6);
      ptr.style.transform=`translate(-50%,${dist-56}px) rotate(${dist*2}deg)`;
      ptr.classList.toggle('ready',dist>80);
    }else{dist=rub(Math.max(0,-dy));setPull(-dist*.5)}
  },{passive:false});
  addEventListener('touchend',e=>{
    const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
    if(current&&current.id==='inicio'&&!mode&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){pick(dx<0);return}
    if(mode==='top'&&dist>80){
      busy=true;buzz();
      ptr.classList.add('spin');ptr.style.transition='transform .3s';ptr.style.transform='translate(-50%,24px)';
      setPull(56,true);
      refresh().finally(()=>{
        busy=false;ptr.classList.remove('spin','ready');
        ptr.style.transform='translate(-50%,-80px)';setPull(0,true);toast('Página atualizada');
      });
    }else if(mode){
      ptr.style.transition='transform .3s';ptr.style.transform='translate(-50%,-80px)';ptr.classList.remove('ready');
      setPull(0,true);
    }
    mode=null;
  },{passive:true});

  /* ---------- palavra gigante ocupa a largura toda ---------- */
  const fitBig=()=>{for(const el of $$('.big')){if(!el.offsetParent)continue;el.style.fontSize='100px';el.style.width='max-content';const w=el.offsetWidth;el.style.width='';const t=el.parentElement.clientWidth;if(w)el.style.fontSize=Math.floor(100*t/w*.995)+'px';el.parentElement.style.setProperty('--bigh',el.offsetHeight+'px')}fitWho()};
  // foto cresce até encostar no bloco de baixo (sem vão), mantendo a cabeça na frente do MAIA
  function fitWho(){for(const w of $$('.who')){if(!w.offsetParent)continue;w.style.setProperty('--k','1');const k=innerWidth<760?1:Math.min(1.6,Math.max(1,w.clientHeight/(w.clientWidth*.795)));w.style.setProperty('--k',k.toFixed(3))}}
  if(window.ResizeObserver){const ro=new ResizeObserver(()=>requestAnimationFrame(fitWho));$$('.pcol').forEach(x=>ro.observe(x))}
  addEventListener('resize',fitBig);
  document.fonts&&document.fonts.ready.then(fitBig);
  /* ---------- imagens em tela cheia: zoom, arrastar, miniaturas ---------- */
  {
    const zv=$('#zv'),stage=$('.zv-stage',zv),img=$('.zv-img',zv),thumbs=$('.zv-thumbs',zv),cnt=$('.zv-count',zv),cap=$('.zv-cap',zv),pct=$('.zv-pct',zv);
    const prevB=$('.zv-prev',zv),nextB=$('.zv-next',zv);
    let list=[],idx=0,z=1,tx=0,ty=0,bw=0,bh=0,back=null;
    const MAX=5;
    const base=()=>{const r=stage.getBoundingClientRect();return {W:r.width,H:r.height,L:r.left,T:r.top}};
    function clamp(){
      const {W,H}=base(),w=bw*z,h=bh*z;
      const mx=Math.max(0,(w-W)/2),my=Math.max(0,(h-H)/2);
      tx=Math.min(mx,Math.max(-mx,tx));ty=Math.min(my,Math.max(-my,ty));
      if(z<=1){tx=0;ty=0}
    }
    function apply(anim){
      clamp();
      stage.classList.toggle('anim',!!anim);
      img.style.width=bw*z+'px';img.style.height=bh*z+'px';img.style.transform=`translate(${tx-bw*z/2}px,${ty-bh*z/2}px)`;
      stage.classList.toggle('zoomed',z>1.01);
      pct.textContent=Math.round(z*100)+'%';
    }
    function measure(){const st=img.style;st.transform='none';st.width=st.height=st.maxWidth=st.maxHeight='';const r=img.getBoundingClientRect();bw=r.width;bh=r.height;st.maxWidth=st.maxHeight='none'}
    function zoomAt(nz,cx,cy,anim){
      nz=Math.min(MAX,Math.max(1,nz));
      const {W,H,L,T}=base();
      const px=cx==null?0:cx-L-W/2,py=cy==null?0:cy-T-H/2;
      tx=px-(px-tx)*nz/z;ty=py-(py-ty)*nz/z;z=nz;apply(anim);
    }
    function show(i){
      idx=(i+list.length)%list.length;const src=list[idx];
      z=1;tx=ty=0;img.style.transform='none';
      let first=true;
      img.onload=()=>{if(first){first=false;measure();apply(false)}};
      img.src=src.currentSrc||src.src;img.alt=src.alt||'';
      if(img.complete&&img.naturalWidth){first=false;measure();apply(false)}
      // versão em alta resolução para o zoom
      const hd=src.dataset.hd;if(hd){const k=idx,pre=new Image();pre.decoding='async';pre.onload=()=>{if(k===idx&&!zv.hidden)img.src=hd};pre.src=hd}
      cnt.textContent=(idx+1)+' / '+list.length;cap.textContent=src.alt||'';
      prevB.disabled=idx===0;nextB.disabled=idx===list.length-1;
      $$('.zv-t',thumbs).forEach((t,k)=>{t.setAttribute('aria-current',k===idx);t.setAttribute('aria-selected',k===idx);t.tabIndex=k===idx?0:-1});
      const t=thumbs.children[idx];if(t)thumbs.scrollLeft=t.offsetLeft-thumbs.clientWidth/2+t.offsetWidth/2;
    }
    function open(fig){
      const box=fig.closest('.casc');list=$$('figure img',box);
      thumbs.textContent='';
      list.forEach((im,k)=>{const b=document.createElement('button');b.type='button';b.className='zv-t';b.setAttribute('role','tab');b.setAttribute('aria-label','Imagem '+(k+1)+(im.alt?': '+im.alt:''));const t=document.createElement('img');t.src=im.currentSrc||im.src;t.alt='';t.loading='lazy';b.append(t);b.addEventListener('click',()=>show(k));thumbs.append(b)});
      back=document.activeElement;
      zv.hidden=false;zv.classList.add('show');document.documentElement.style.overflow='hidden';
      show(list.indexOf(fig.querySelector('img')));
      $('.zv-x',zv).focus();
    }
    function close(){
      zv.hidden=true;zv.classList.remove('show');document.documentElement.style.overflow='';img.removeAttribute('src');
      if(back&&back.focus)back.focus({preventScroll:true});
    }
    document.addEventListener('click',e=>{
      const f=e.target.closest?.('.casc figure');if(!f||!e.target.closest('img'))return;
      const c=f.closest('.case');if(c&&!c.classList.contains('open'))return;
      e.preventDefault();open(f);
    });
    // imagens acessíveis pelo teclado
    $$('.casc figure img').forEach(im=>{im.tabIndex=0;im.setAttribute('role','button');im.setAttribute('aria-label','Abrir em tela cheia'+(im.alt?': '+im.alt:''))});
    document.addEventListener('keydown',e=>{
      if(zv.hidden){if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.casc figure img')){e.preventDefault();open(e.target.closest('figure'))}return}
      if(e.key==='Escape'){e.preventDefault();close()}
      else if(e.key==='ArrowRight'&&idx<list.length-1)show(idx+1);
      else if(e.key==='ArrowLeft'&&idx>0)show(idx-1);
      else if(e.key==='+'||e.key==='=')zoomAt(z*1.5,null,null,true);
      else if(e.key==='-')zoomAt(z/1.5,null,null,true);
      else if(e.key==='0')zoomAt(1,null,null,true);
      else if(e.key==='Tab'){const f=$$('button:not([disabled])',zv).filter(b=>b.offsetParent);const a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}
    });
    $('.zv-x',zv).addEventListener('click',close);
    prevB.addEventListener('click',()=>show(idx-1));nextB.addEventListener('click',()=>show(idx+1));
    $$('.zv-zoom button',zv).forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.z;zoomAt(k==='in'?z*1.5:k==='out'?z/1.5:1,null,null,true)}));
    stage.addEventListener('wheel',e=>{e.preventDefault();zoomAt(z*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0025)),e.clientX,e.clientY,false)},{passive:false});
    stage.addEventListener('dblclick',e=>{if(e.target.closest('button'))return;zoomAt(z>1.01?1:2.5,e.clientX,e.clientY,true)});
    // arrastar, pinça e deslizar para trocar de imagem
    const pts=new Map();let start=null,pinch=null,moved=false,lastTap=0;
    stage.addEventListener('pointerdown',e=>{
      if(e.target.closest('button'))return;
      stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;
      if(pts.size===1){start={x:e.clientX,y:e.clientY,tx,ty,t:Date.now()};if(z>1.01)stage.classList.add('drag')}
      if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};start=null}
    });
    stage.addEventListener('pointermove',e=>{
      if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pinch&&pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt(pinch.z*d/pinch.d,(a.x+b.x)/2,(a.y+b.y)/2,false);moved=true;return}
      if(!start)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
      if(z>1.01){tx=start.tx+dx;ty=start.ty+dy;apply(false)}
      else{img.style.transform=`translate(${dx-bw/2}px,${-bh/2}px)`}
    });
    const end=e=>{
      if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);stage.classList.remove('drag');
      if(pinch){if(pts.size<2)pinch=null;start=null;return}
      if(!start)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;
      if(z<=1.01&&moved&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)){if(dx<0&&idx<list.length-1)show(idx+1);else if(dx>0&&idx>0)show(idx-1);else apply(true)}
      else if(z<=1.01)apply(true);
      if(!moved&&e.pointerType==='touch'){const now=Date.now();if(now-lastTap<300){zoomAt(z>1.01?1:2.5,e.clientX,e.clientY,true);lastTap=0}else lastTap=now}
      start=null;
    };
    stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
    addEventListener('resize',()=>{if(!zv.hidden){const k=z;z=1;tx=ty=0;measure();z=1;zoomAt(k,null,null,false)}});
  }

  
  /* WhatsApp flutuante: 1º toque expande, 2º abre a conversa */
  {const f=document.getElementById('waFab'),b=f.querySelector('.wa-fab-b'),g=f.querySelector('.wa-fab-go');let t;
   const set=o=>{f.classList.toggle('open',o);b.setAttribute('aria-expanded',o);g.tabIndex=o?0:-1;clearTimeout(t);if(o)t=setTimeout(()=>set(false),7000)};
   b.addEventListener('click',e=>{e.stopPropagation();set(!f.classList.contains('open'))});
   g.addEventListener('click',()=>setTimeout(()=>set(false),300));
   document.addEventListener('click',e=>{if(!f.contains(e.target))set(false)});}
  
  /* mensagem pronta do WhatsApp flutuante segue o perfil aberto */
  {const g=document.getElementById('waFabGo'),A='https://wa.me/5582987286934?text=Ol%C3%A1%2C%20Pedro%21%20Vi%20seu%20portf%C3%B3lio%20administrativo%20e%20gostaria%20de%20conversar%20sobre%20uma%20oportunidade.',C='https://wa.me/5582987286934?text=Ol%C3%A1%2C%20Pedro%21%20Vi%20seu%20portf%C3%B3lio%20criativo%20e%20gostaria%20de%20conversar%20sobre%20um%20projeto%20de%20design%2C%20v%C3%ADdeo%20ou%20social%20media.';
   const upd=()=>{const v=document.body.dataset.view||'';g.href=(v==='administrativo'||v==='experiencia')?A:C};
   addEventListener('hashchange',()=>setTimeout(upd,50));g.addEventListener('pointerdown',upd);upd();}
  
  /* e-mail montado aqui para robôs de spam não lerem no HTML */
  {const u='resolvestudiodesign',d=['gmail','com'].join('.'),a=u+String.fromCharCode(64)+d;
   document.querySelectorAll('[data-mq]').forEach(l=>{l.href='mai'+'lto:'+(l.dataset.mu?l.dataset.mu+String.fromCharCode(64)+d:a)+'?'+l.dataset.mq.replace(/&amp;/g,'&')});
   document.querySelectorAll('.em-d').forEach(x=>x.textContent=String.fromCharCode(64)+d);}
  /* botão "Copiar e-mail" ao lado de cada botão do Gmail */
  {const d=['gmail','com'].join('.');
   document.querySelectorAll('a.mail-btn[data-mq]').forEach(l=>{const addr=(l.dataset.mu||'resolvestudiodesign')+String.fromCharCode(64)+d;
    const b=document.createElement('button');b.type='button';b.className='copy-em';b.setAttribute('aria-label','Copiar e-mail');
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>Copiar e-mail</span>';
    b.addEventListener('click',async()=>{let ok=false;try{await navigator.clipboard.writeText(addr);ok=true}catch(_){const ta=document.createElement('textarea');ta.value=addr;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{ok=document.execCommand('copy')}catch(_){}ta.remove()}
     toast(ok?'E-mail copiado: '+addr:'Não deu para copiar. O e-mail é '+addr)});
    l.insertAdjacentElement('afterend',b)});}
  /* skeleton: bloco cinza com brilho enquanto a imagem carrega */
  document.querySelectorAll('.casc figure img,.yt-s img').forEach(img=>{if(img.complete&&img.naturalWidth)return;const f=img.closest('figure,.yt-s');f.classList.add('sk');
    const done=()=>f.classList.remove('sk');img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true})});
  /* tooltip nos botões que só têm ícone (computador) */
  document.querySelectorAll('.hs-prev,.hs-next,.zv-prev,.zv-next,.zv-x,.pv-x,#zv [data-z]').forEach(b=>{const t=b.getAttribute('title')||b.getAttribute('aria-label');if(!t)return;b.dataset.tip=t;b.removeAttribute('title')});
  /* experiências: o cartão inteiro abre a página da experiência; menu marca a atual */
  document.querySelectorAll('.exp .xp-card').forEach(c=>{const l=c.querySelector('.xp-more');if(!l)return;c.addEventListener('click',e=>{if(e.target.closest('a'))return;location.hash=l.getAttribute('href')})});
  {const mark=()=>{const h=location.hash.slice(1);document.querySelectorAll('#experiencia [data-xp]').forEach(a=>a.toggleAttribute('aria-current',a.dataset.xp===h))};addEventListener('hashchange',mark);mark();}
  /* TCC: gráficos interativos (marcadores, categorias e abas) */
  document.querySelectorAll('.tx').forEach(t=>{
    const own=e=>e.closest('.tx')===t;
    const bs=[...t.querySelectorAll('[data-k]')].filter(own),ds=[...t.querySelectorAll('[data-d]')].filter(own);
    const sel=k=>{t.dataset.cur=k;bs.forEach(b=>{const on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});ds.forEach(d=>d.hidden=d.dataset.d!==k)};
    bs.forEach(b=>{if(b.tagName!=='BUTTON'){b.setAttribute('tabindex','0');b.setAttribute('role','button')}
      b.addEventListener('click',()=>sel(b.dataset.k));
      b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sel(b.dataset.k)}})});
    const go=[...t.querySelectorAll('.tc-go')].find(own);
    if(go&&t.dataset.seq){const q=t.dataset.seq.split(' ');go.addEventListener('click',()=>sel(q[(q.indexOf(t.dataset.cur)+1)%q.length]))}
    sel(t.dataset.first||bs[0]?.dataset.k);
  });
  document.querySelectorAll('.tv').forEach(v=>{
    const bs=v.querySelectorAll('[data-tv]'),ps=v.querySelectorAll('[data-tp]');
    const sel=k=>{bs.forEach(b=>b.setAttribute('aria-selected',b.dataset.tv===k));ps.forEach(p=>p.hidden=p.dataset.tp!==k)};
    bs.forEach(b=>b.addEventListener('click',()=>sel(b.dataset.tv)));sel(bs[0].dataset.tv);
  });
  /* proteção leve das imagens: sem menu de salvar, sem arrastar */
  {const sel='img,.casc,.case-thumb,#zv,.photo,.poster';
   document.addEventListener('contextmenu',e=>{if(e.target.closest(sel))e.preventDefault()});
   document.addEventListener('dragstart',e=>{if(e.target.closest('img'))e.preventDefault()});}

  /* ---------- Projetos: carrossel lateral guiado pelo scroll + detalhe ---------- */
  {const sec=document.getElementById('projetos');
   if(sec){
    const track=sec.querySelector('.hs-track'),head=sec.querySelector('.hs-head'),view=sec.querySelector('.hs-view'),
          cards=[...track.querySelectorAll('.proj')],cnt=sec.querySelector('.hs-count b'),n=cards.length,
          prev=sec.querySelector('.hs-prev'),next=sec.querySelector('.hs-next');
    let step=0;
    const layout=()=>{
      if(sec.closest('.view').hidden)return;
      const hr=head.getBoundingClientRect(),pl=parseFloat(getComputedStyle(head).paddingLeft);
      const pad=hr.left+pl,mob=innerWidth<=760,gap=mob?16:24,vis=innerWidth-pad;
      const w=Math.min(mob?(vis-gap)/1.3:(vis-2*gap)/2.5,560);
      sec.style.setProperty('--hs-pad',pad+'px');sec.style.setProperty('--hs-gap',gap+'px');sec.style.setProperty('--hs-cw',w+'px');
      step=w+gap;upd();
    };
    const idx=()=>Math.max(0,Math.min(n-1,Math.round(view.scrollLeft/(step||1))));
    const upd=()=>{
      const max=view.scrollWidth-view.clientWidth,i=idx();
      cnt.textContent=String(i+1).padStart(2,'0');
      prev.disabled=view.scrollLeft<=2;next.disabled=view.scrollLeft>=max-2;
      if(next.disabled)cnt.textContent=String(n).padStart(2,'0');
      sec.style.setProperty('--hs-p',(max>0?Math.max(.2,view.scrollLeft/max):1).toFixed(3));
    };
    const go=d=>{view.scrollTo({left:Math.max(0,(idx()+d)*step),behavior:reduce?'auto':'smooth'})};
    prev.addEventListener('click',()=>go(-1));next.addEventListener('click',()=>go(1));
    view.addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});
    addEventListener('resize',()=>requestAnimationFrame(layout));
    addEventListener('hashchange',()=>setTimeout(layout,80));
    setTimeout(layout,60);addEventListener('load',layout);

    /* prévia do vídeo no card: toca sem som ao passar o mouse */
    cards.forEach(c=>{const v=c.querySelector('.mv video');if(!v)return;
      c.addEventListener('mouseenter',()=>{if(reduce)return;v.play().then(()=>v.parentElement.classList.add('playing')).catch(()=>{})});
      c.addEventListener('mouseleave',()=>{v.pause();v.parentElement.classList.remove('playing')});});
    /* detalhe */
    const pv=document.getElementById('pv'),card=pv.querySelector('.pv-card'),inn=pv.querySelector('.pv-in'),x=pv.querySelector('.pv-x');
    let from=null,busyPv=false,lastFocus=null;
    const flip=(el,a,b)=>{ // posiciona b (estado final) sobre a
      el.style.transform=`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`;
    };
    const open=c=>{
      if(busyPv)return;busyPv=true;from=c;lastFocus=document.activeElement;
      inn.innerHTML='';[...c.children].forEach(ch=>inn.appendChild(ch.cloneNode(true)));
      inn.querySelectorAll('[data-e]').forEach(e=>e.removeAttribute('data-e'));inn.querySelectorAll('img[loading]').forEach(i=>i.loading='eager');inn.querySelectorAll('video').forEach(v=>{v.muted=false;v.loop=false;v.controls=true;v.preload='auto';v.currentTime=0;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})});c.querySelectorAll('video').forEach(v=>v.pause());
      inn.setAttribute('aria-label',c.querySelector('h3')?.textContent||'Projeto');
      pv.hidden=false;document.documentElement.style.overflow='hidden';card.scrollTop=0;
      const a=c.getBoundingClientRect(),b=card.getBoundingClientRect();
      card.classList.remove('anim');flip(card,a,b);c.style.visibility='hidden';
      requestAnimationFrame(()=>requestAnimationFrame(()=>{card.classList.add('anim');card.style.transform='';pv.classList.add('on');
        setTimeout(()=>{busyPv=false;x.focus({preventScroll:true})},reduce?0:500)}));
    };
    const close=()=>{
      if(busyPv||pv.hidden)return;busyPv=true;
      const c=from,a=c.getBoundingClientRect(),b=card.getBoundingClientRect();
      inn.querySelectorAll('video').forEach(v=>v.pause());
      card.classList.add('anim');pv.classList.remove('on');flip(card,a,b);
      setTimeout(()=>{pv.hidden=true;card.classList.remove('anim');card.style.transform='';c.style.visibility='';
        document.documentElement.style.overflow='';busyPv=false;(lastFocus||c).focus?.({preventScroll:true})},reduce?0:500);
    };
    cards.forEach(c=>{
      c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label','Ver projeto: '+(c.querySelector('h3')?.textContent||''));
      c.addEventListener('click',e=>{if(e.target.closest('a'))return;open(c)});
      c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(c)}});
    });
    x.addEventListener('click',close);
    pv.querySelector('.pv-bg').addEventListener('click',close);
    inn.addEventListener('click',e=>{const l=e.target.closest('a.pj-link');if(l){e.preventDefault();const h=l.getAttribute('href'),cid=l.dataset.case;close();setTimeout(()=>{location.hash=h;if(cid)setTimeout(()=>{const c=document.getElementById(cid);if(!c)return;if(!c.classList.contains('open'))c.querySelector('.case-bar')?.click();setTimeout(()=>c.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'}),350)},250)},520)}});
    addEventListener('keydown',e=>{const z=document.getElementById('zv');e.zvOpen=!!z&&!z.hidden},true);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pv.hidden&&!e.zvOpen)close()});
    addEventListener('hashchange',()=>{if(!pv.hidden){inn.querySelectorAll('video').forEach(v=>v.pause());pv.hidden=true;pv.classList.remove('on');card.style.transform='';if(from)from.style.visibility='';document.documentElement.style.overflow='';busyPv=false}});
   }}

  /* navbar some ao descer e volta ao subir; logo volta ao topo */
  {let ly=scrollY,nr=0;const de=document.documentElement;
   addEventListener('scroll',()=>{if(nr)return;nr=requestAnimationFrame(()=>{nr=0;const y=scrollY;
     if(y<96||de.style.overflow==='hidden'){de.classList.remove('nav-up')}
     else if(y>ly+8){de.classList.add('nav-up')}else if(y<ly-8){de.classList.remove('nav-up')}
     de.classList.toggle('nav-shadow',y>8);ly=y})},{passive:true});
   addEventListener('hashchange',()=>de.classList.remove('nav-up'));
   document.addEventListener('focusin',e=>{if(e.target.closest?.('nav'))de.classList.remove('nav-up')});
   document.addEventListener('click',e=>{const a=e.target.closest?.('a.logo');if(!a)return;const h=a.getAttribute('href');
     if(h===location.hash||(h==='#topo'&&location.hash==='#criativo')||(h==='#a-topo'&&location.hash==='#administrativo')){e.preventDefault();scrollTo({top:0,behavior:reduce?'auto':'smooth'})}});}
  const refresh=()=>new Promise(r=>setTimeout(r,700));

  {const nv=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type;if(location.hash&&nv!=='reload'&&nv!=='back_forward')history.replaceState(null,'',location.pathname+location.search)}route();fitBig();
}
