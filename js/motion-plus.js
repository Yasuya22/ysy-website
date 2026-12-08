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

    addEventListener('load',function(){ScrollTrigger.refresh()});
    setTimeout(function(){ScrollTrigger.refresh()},1500);
  }
})();
