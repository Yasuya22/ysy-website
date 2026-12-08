/* YSY motion layer — smooth scroll, text reveals, pinned works, magnetic buttons, cursor */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var base=(document.currentScript&&document.currentScript.src||'').replace(/js\/motion-plus\.js.*$/,'');
  function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=base+src;s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  var FINE=matchMedia('(hover:hover) and (pointer:fine)').matches, WIDE=matchMedia('(min-width:1000px)');
  load('motion/lib/gsap.min.js').then(function(){return load('motion/lib/ScrollTrigger.min.js')}).then(function(){return FINE?load('motion/lib/lenis.min.js'):null}).then(init).catch(function(){});

  function init(){
    var g=window.gsap; g.registerPlugin(ScrollTrigger); document.documentElement.classList.add('mp-on');

    /* smooth scroll (mouse / trackpad only) */
    var lenis=null;
    if(FINE&&window.Lenis){
      lenis=new Lenis({lerp:.1,smoothWheel:true,anchors:{offset:-10}});
      lenis.on('scroll',ScrollTrigger.update); g.ticker.add(function(t){lenis.raf(t*1000)}); g.ticker.lagSmoothing(0);
      window.ysyLenis=lenis;
      // let inner scrollers (chat, tables, horizontal lists) scroll natively
      document.querySelectorAll('.mt-wrap,.wgrid,.ychat-body,.ychat-log,[data-lenis-prevent],textarea,select').forEach(function(el){el.setAttribute('data-lenis-prevent','')});
    }

    /* top progress bar */
    var bar=document.createElement('div');bar.className='mp-bar';document.body.appendChild(bar);
    g.to(bar,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}});

    /* headings: letters rise from a mask */
    document.querySelectorAll('.head h2, .svc-box > h3, #moves .move h3').forEach(function(h){
      if(h.dataset.mp) return; h.dataset.mp=1;
      var walk=function(node){[].slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType===3){var f=document.createDocumentFragment();[].slice.call(n.textContent).forEach(function(ch){
          if(/\s/.test(ch)){f.appendChild(document.createTextNode(ch));return}
          var o=document.createElement('span');o.className='mp-c';var i=document.createElement('span');i.textContent=ch;o.appendChild(i);f.appendChild(o)});n.replaceWith(f)}
        else if(n.nodeType===1&&n.tagName!=='BR'&&!n.classList.contains('ico'))walk(n)})};
      walk(h);
      g.fromTo(h.querySelectorAll('.mp-c > span'),{yPercent:110,rotate:6},{yPercent:0,rotate:0,duration:.9,ease:'power4.out',stagger:.025,
        scrollTrigger:{trigger:h,start:'top 88%',once:true}});
    });

    /* labels: wipe in */
    document.querySelectorAll('.head .label').forEach(function(l){
      g.fromTo(l,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.8,ease:'power3.inOut',scrollTrigger:{trigger:l,start:'top 90%',once:true}})});

    /* hero: content drifts and fades as you leave */
    var hero=document.querySelector('.hero');
    if(hero){
      g.fromTo('.hero .title-row, .hero .tag',{yPercent:0,opacity:1},{yPercent:-25,opacity:.55,ease:'none',immediateRender:false,scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
      g.fromTo('.hero .sub, .hero .btns, .hero .scroll-cue',{y:0,opacity:1},{y:-80,opacity:0,ease:'none',immediateRender:false,scrollTrigger:{trigger:hero,start:'20% top',end:'80% top',scrub:true}});
      g.fromTo('.hero .hero-stage',{y:0,scale:1},{y:60,scale:.95,ease:'none',immediateRender:false,scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
    }

    /* side characters float on scroll */
    document.querySelectorAll('.side-chara').forEach(function(im){
      g.fromTo(im,{y:60},{y:-60,ease:'none',scrollTrigger:{trigger:im,start:'top bottom',end:'bottom top',scrub:true}})});

    /* plan cards: stagger up + 3D tilt */
    g.utils.toArray('#moves .moves').forEach(function(wrap){
      g.from(wrap.children,{y:80,opacity:0,rotateX:-12,transformPerspective:900,duration:1,ease:'power3.out',stagger:.12,clearProps:'transform,opacity',
        scrollTrigger:{trigger:wrap,start:'top 82%',once:true}})});
    if(FINE) document.querySelectorAll('#moves .move, .mc, .scg a, #feature .panel').forEach(function(c){
      c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();g.to(c,{rotateY:((e.clientX-r.left)/r.width-.5)*8,rotateX:-((e.clientY-r.top)/r.height-.5)*8,transformPerspective:900,duration:.4})});
      c.addEventListener('pointerleave',function(){g.to(c,{rotateX:0,rotateY:0,duration:.6,ease:'power3.out'})})});

    /* works: pinned horizontal gallery on wide screens */
    var grid=document.querySelector('#works .wgrid');
    ScrollTrigger.matchMedia({'(min-width:1000px)':function(){
      if(!grid) return;
      var wrap=grid.parentNode.classList.contains('mp-hz')?grid.parentNode:null;
      if(!wrap){wrap=document.createElement('div');wrap.className='mp-hz';grid.parentNode.insertBefore(wrap,grid);wrap.appendChild(grid);
        var hd=document.createElement('div');hd.className='mp-hz-hd';hd.innerHTML='<span>SCROLL → WORKS</span><b class="mp-hz-n">01</b><i>/ '+String(grid.children.length).padStart(2,'0')+'</i><span class="mp-hz-p"><i></i></span>';wrap.insertBefore(hd,grid)}
      grid.classList.add('mp-row');
      var n=wrap.querySelector('.mp-hz-n'),p=wrap.querySelector('.mp-hz-p i'),cards=[].slice.call(grid.children);
      var tw=g.to(grid,{x:function(){return -(grid.scrollWidth-wrap.clientWidth)},ease:'none',scrollTrigger:{trigger:wrap,start:'center center',end:function(){return '+='+(grid.scrollWidth-wrap.clientWidth)},pin:true,scrub:.8,invalidateOnRefresh:true,anticipatePin:1,
        onUpdate:function(s){n.textContent=String(Math.min(cards.length,1+Math.floor(s.progress*(cards.length-.01)))).padStart(2,'0');p.style.transform='scaleX('+s.progress+')';
          var v=g.utils.clamp(-8,8,s.getVelocity()/-400);g.to(cards,{skewX:v,duration:.35,overwrite:'auto'})}}});
      cards.forEach(function(c){var im=c.querySelector('figure img');if(im)g.fromTo(im,{xPercent:-6,scale:1.12},{xPercent:6,scale:1.12,ease:'none',scrollTrigger:{trigger:c,containerAnimation:tw,start:'left right',end:'right left',scrub:true}})});
      return function(){grid.classList.remove('mp-row');g.set(grid,{clearProps:'transform'});cards.forEach(function(c){g.set(c,{clearProps:'transform'});var im=c.querySelector('figure img');if(im)g.set(im,{clearProps:'transform'})})};
    }});

    /* magnetic buttons */
    if(FINE) document.querySelectorAll('.btn, .cta-bar a, .mp-mag').forEach(function(b){
      b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();g.to(b,{x:(e.clientX-r.left-r.width/2)*.25,y:(e.clientY-r.top-r.height/2)*.35,duration:.35})});
      b.addEventListener('pointerleave',function(){g.to(b,{x:0,y:0,duration:.7,ease:'elastic.out(1,.45)'})})});

    /* custom cursor */
    if(FINE){
      var c1=document.createElement('div'),c2=document.createElement('div');c1.className='mp-cur';c2.className='mp-cur2';document.body.append(c1,c2);
      var x1=g.quickTo(c1,'x',{duration:.08}),y1=g.quickTo(c1,'y',{duration:.08}),x2=g.quickTo(c2,'x',{duration:.4,ease:'power3'}),y2=g.quickTo(c2,'y',{duration:.4,ease:'power3'});
      addEventListener('pointermove',function(e){x1(e.clientX);y1(e.clientY);x2(e.clientX);y2(e.clientY)});
      document.addEventListener('pointerover',function(e){c2.classList.toggle('big',!!(e.target.closest&&e.target.closest('a,button,.wcard,.move,[role=button],summary,label')))});
    }

    /* section labels count-up numbers */
    document.querySelectorAll('.st b[data-n]').forEach(function(){});


    /* ===== ADVANCED PACK ===== */
    var heroEl=document.querySelector('.hero');

    /* A. hero particles (WebGL) */
    if(heroEl&&window.WebGLRenderingContext){
      import(base+'motion/lib/three.module.min.js').then(function(THREE){
        var cv=document.createElement('canvas');cv.className='mp-gl';cv.setAttribute('aria-hidden','true');var sp=heroEl.querySelector('.speed');if(sp)sp.after(cv);else heroEl.insertBefore(cv,heroEl.firstChild);
        var N=FINE?6000:2600,rd=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false});rd.setPixelRatio(Math.min(devicePixelRatio,1.75));
        var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.1,100);cam.position.z=9;
        var A=new Float32Array(N*3),B=new Float32Array(N*3),Rn=new Float32Array(N);
        for(var i=0;i<N;i++){var u=Math.random()*2-1,t=Math.random()*6.283,r=3.2+Math.random()*2.6,q=Math.sqrt(1-u*u);A.set([r*q*Math.cos(t),r*u*.7,r*q*Math.sin(t)],i*3);
          var a=Math.random()*6.283,k=Math.sqrt(Math.random());B.set([16*Math.pow(Math.sin(a),3)*.16*k,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.16*k+.3,(Math.random()-.5)*.8],i*3);Rn[i]=Math.random()}
        var geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(A,3));geo.setAttribute('pB',new THREE.BufferAttribute(B,3));geo.setAttribute('rn',new THREE.BufferAttribute(Rn,1));
        var mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:{value:0},uM:{value:0},uMo:{value:new THREE.Vector2()},uPR:{value:rd.getPixelRatio()}},
          vertexShader:'attribute vec3 pB;attribute float rn;uniform float uT,uM,uPR;uniform vec2 uMo;varying float vR;void main(){float k=clamp((uM-rn*.4)/.6,0.,1.);k=k*k*(3.-2.*k);vec3 p=mix(position,pB,k);p+=vec3(sin(uT*.7+rn*30.),cos(uT*.6+rn*20.),0.)*.06;vec4 mv=modelViewMatrix*vec4(p,1.);vec2 d=mv.xy-uMo*vec2(5.,3.);float f=exp(-dot(d,d)*.5)*.9;mv.xy+=normalize(d+.0001)*f;gl_Position=projectionMatrix*mv;gl_PointSize=(1.6+rn*2.4)*uPR*(9./-mv.z);vR=rn;}',
          fragmentShader:'varying float vR;void main(){vec2 c=gl_PointCoord-.5;float d=length(c);if(d>.5)discard;vec3 col=vR>.7?vec3(1.,.82,.12):(vR>.4?vec3(.95,.16,.1):vec3(1.,.95,.85));gl_FragColor=vec4(col,smoothstep(.5,0.,d)*.75);}'});
        var pts=new THREE.Points(geo,mat);pts.frustumCulled=false;sc.add(pts);
        var mo=new THREE.Vector2(9,9),tm=new THREE.Vector2(9,9),st={m:0},vis=true;
        heroEl.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();tm.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1))});
        heroEl.addEventListener('pointerleave',function(){tm.set(9,9)});
        new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(heroEl);
        function size(){var w=cv.clientWidth,h=cv.clientHeight;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}size();addEventListener('resize',size);
        g.to(st,{m:1,ease:'none',scrollTrigger:{trigger:heroEl,start:'top top',end:'70% top',scrub:1}});
        g.ticker.add(function(t){if(!vis)return;mo.lerp(tm,.08);mat.uniforms.uT.value=t;mat.uniforms.uM.value=st.m;mat.uniforms.uMo.value.copy(mo);pts.rotation.y=t*.08*(1-st.m*.8);rd.render(sc,cam)});
        g.from(cv,{opacity:0,duration:2,delay:.4});
      }).catch(function(){});
    }

    /* D. hero character leans toward the cursor */
    var stage=document.querySelector('.hero .hero-stage');
    if(FINE&&stage&&heroEl){var sx=g.quickTo(stage,'x',{duration:.9,ease:'power3'}),sr=g.quickTo(stage,'rotation',{duration:.9,ease:'power3'});
      heroEl.addEventListener('pointermove',function(e){var dx=e.clientX/innerWidth-.5;sx(dx*40);sr(dx*6)});heroEl.addEventListener('pointerleave',function(){sx(0);sr(0)})}

    /* B. count-up numbers */
    function countUp(el){if(el.dataset.mpc)return;el.dataset.mpc=1;var txt=el.firstChild.nodeValue,m=txt.match(/[\d,]+/);if(!m)return;var to=+m[0].replace(/,/g,'');if(!to||to<2)return;
      var pre=txt.slice(0,m.index),post=txt.slice(m.index+m[0].length),o={v:0};
      ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:function(){g.to(o,{v:to,duration:1.4,ease:'power3.out',onUpdate:function(){el.firstChild.nodeValue=pre+Math.round(o.v).toLocaleString('ja-JP')+post}})}})}
    document.querySelectorAll('#moves .price .now, .mc-p, .mt .mt-price td').forEach(function(el){if(el.firstChild&&el.firstChild.nodeType===3)countUp(el)});

    /* E. marquee bands react to scroll speed */
    var bands=[].slice.call(document.querySelectorAll('.band-in'));
    if(bands.length){var lastY=scrollY,vel=0;g.ticker.add(function(){var y=lenis?lenis.scroll:scrollY;vel+=((y-lastY)-vel)*.15;lastY=y;var rate=1+Math.min(6,Math.abs(vel)*.12);
      bands.forEach(function(b){b.getAnimations&&b.getAnimations().forEach(function(an){an.playbackRate=vel<-.5?-rate:rate});b.style.transform='skewX('+g.utils.clamp(-12,12,-vel*.25)+'deg)'})})}

    /* F. image reveal wipes */
    document.querySelectorAll('.bcard img, .koma4 img, #about img:not(.side-chara), .fstep .fpose').forEach(function(im){
      g.fromTo(im,{clipPath:'inset(0 0 100% 0)',scale:1.15},{clipPath:'inset(0 0 0% 0)',scale:1,duration:1.2,ease:'power4.out',scrollTrigger:{trigger:im,start:'top 88%',once:true}})});
    ScrollTrigger.matchMedia({'(max-width:999px)':function(){document.querySelectorAll('#works .wcard figure img').forEach(function(im){g.fromTo(im,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:1,ease:'power3.inOut',scrollTrigger:{trigger:im,start:'top 90%',once:true}})})}});

    /* H. label text scramble */
    var GL='YSY01#*!?/<>+=';
    document.querySelectorAll('.head .label').forEach(function(l){var fin=l.textContent;ScrollTrigger.create({trigger:l,start:'top 90%',once:true,onEnter:function(){var f=0,id=setInterval(function(){f++;l.textContent=fin.split('').map(function(ch,i){return i<f/2?ch:(ch===' '?' ':GL[Math.floor(Math.random()*GL.length)])}).join('');if(f/2>=fin.length){clearInterval(id);l.textContent=fin}},28)}})});

    /* G. flow steps cascade + track draw */
    g.utils.toArray('.flow').forEach(function(f){g.from(f.children,{y:60,opacity:0,rotate:-3,duration:.9,ease:'back.out(1.6)',stagger:.15,clearProps:'transform,opacity',scrollTrigger:{trigger:f,start:'top 82%',once:true}})});

    /* J. spotlight glow following the cursor on cards */
    if(FINE)document.querySelectorAll('.panel, .move, .wcard, .mc, .bcard').forEach(function(c){c.classList.add('mp-spot');c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});

    /* M. comic POW burst on button press */
    var POW=['POW!','BAM!','ドン！','GO!','バシッ！'];
    document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.btn, .cta-bar a, .est-go, .f-send');if(!b)return;
      var s=document.createElement('span');s.className='mp-pow';s.textContent=POW[Math.floor(Math.random()*POW.length)];s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';document.body.appendChild(s);
      g.fromTo(s,{scale:.2,rotate:-20,opacity:1},{scale:1.3,rotate:8,duration:.35,ease:'back.out(3)'});g.to(s,{opacity:0,y:-40,duration:.4,delay:.35,onComplete:function(){s.remove()}});
      for(var i=0;i<8;i++){var d=document.createElement('i');d.className='mp-spark';d.style.left=e.clientX+'px';d.style.top=e.clientY+'px';document.body.appendChild(d);var a=i/8*6.283;
        g.to(d,{x:Math.cos(a)*70,y:Math.sin(a)*70,opacity:0,scale:.3,duration:.6,ease:'power3.out',onComplete:(function(n){return function(){n.remove()}})(d)})}},true);

    /* L. star trail on fast cursor moves */
    if(FINE){var lx=0,ly=0,lt=0;addEventListener('pointermove',function(e){var now=performance.now(),dx=e.clientX-lx,dy=e.clientY-ly;if(now-lt>45&&dx*dx+dy*dy>900){lt=now;var st=document.createElement('i');st.className='mp-star';st.style.left=e.clientX+'px';st.style.top=e.clientY+'px';document.body.appendChild(st);g.to(st,{y:20+Math.random()*20,x:(Math.random()-.5)*30,rotate:180,scale:0,opacity:0,duration:.8,ease:'power2.out',onComplete:function(){st.remove()}})}lx=e.clientX;ly=e.clientY})}

    /* C. page transition wipe */
    var wipe=document.createElement('div');wipe.className='mp-wipe';wipe.innerHTML='<span>YSY<b>出動！</b></span>';document.body.appendChild(wipe);
    g.fromTo(wipe,{yPercent:0},{yPercent:-100,duration:.8,ease:'power4.inOut',delay:.05});
    document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('download'))return;
      var u;try{u=new URL(a.href,location.href)}catch(x){return}if(u.origin!==location.origin||u.hash&&u.pathname===location.pathname||/^(mailto|tel):/.test(a.href))return;
      e.preventDefault();g.fromTo(wipe,{yPercent:100},{yPercent:0,duration:.55,ease:'power4.in',onComplete:function(){location.href=u.href}})});
    addEventListener('pageshow',function(ev){if(ev.persisted)g.set(wipe,{yPercent:-100})});
    addEventListener('load',function(){ScrollTrigger.refresh()});
    setTimeout(function(){ScrollTrigger.refresh()},1500);
  }
})();
