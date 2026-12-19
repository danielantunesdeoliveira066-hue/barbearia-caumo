/* =========================================================
   Barbearia Caumo — menu do celular e animações (GSAP)
   Não mexe no agendamento: isso fica todo no script.js
   ========================================================= */
(function(){
  const html=document.documentElement;
  const header=document.getElementById("top");
  const menu=document.getElementById("mmenu");
  const burger=document.getElementById("burger");
  const bar=document.querySelector(".bar");

  /* ---------- menu hambúrguer ---------- */
  function abrirMenu(abrir){
    menu.classList.toggle("open",abrir);
    burger.setAttribute("aria-expanded",abrir);
    burger.setAttribute("aria-label",abrir?"Fechar menu":"Abrir menu");
    document.body.classList.toggle("menu-on",abrir);
    if(abrir)header.classList.remove("hide");
  }
  burger.addEventListener("click",()=>abrirMenu(!menu.classList.contains("open")));
  menu.addEventListener("click",e=>{if(e.target.closest("a"))abrirMenu(false)}); // fecha ao escolher uma seção
  addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.classList.contains("open")){abrirMenu(false);burger.focus()}});
  matchMedia("(min-width:980px)").addEventListener("change",e=>{if(e.matches)abrirMenu(false)});

  /* ---------- animações ---------- */
  const poucoMovimento=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(poucoMovimento||!window.gsap||!window.ScrollTrigger){html.classList.remove("anim");return} // sem GSAP: tudo visível, sem animação
  gsap.registerPlugin(ScrollTrigger);

  // hero: entrada do texto, da foto e do cabeçalho
  gsap.timeline({defaults:{ease:"power3.out"}})
    .from(".hero-bg img",{scale:1.18,duration:2.2,ease:"power2.out"},0)
    .from(header,{autoAlpha:0,duration:1,clearProps:"opacity,visibility"},.3) // só opacidade: o transform fica livre para o "esconder ao rolar"
    .fromTo("[data-hero]",{y:50,autoAlpha:0},{y:0,autoAlpha:1,duration:1.2,stagger:.14},.35)
    .from("h1 .h1-l",{yPercent:30,duration:1.4,stagger:.18},.4);

  // parallax leve na foto do hero
  gsap.to(".hero-bg img",{yPercent:10,ease:"none",scrollTrigger:{trigger:".hero",start:"top top",end:"bottom top",scrub:true}});

  // cabeçalho: some ao descer e volta ao subir
  ScrollTrigger.create({start:0,end:"max",onUpdate:s=>{
    const esconder=s.direction===1&&s.scroll()>500&&!menu.classList.contains("open");
    header.classList.toggle("hide",esconder);
  }});

  // barra de agendamento: escondida enquanto o hero está na tela (volta se houver serviço escolhido)
  ScrollTrigger.create({trigger:".hero",start:"top bottom",end:"bottom 70%",toggleClass:{targets:bar,className:"away"}});

  // elementos que aparecem ao rolar
  gsap.utils.toArray("[data-reveal]").forEach(el=>{
    gsap.from(el,{y:40,autoAlpha:0,duration:1.1,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%",once:true}});
  });

  // parallax leve nas fotos da galeria
  gsap.utils.toArray("[data-parallax]").forEach(img=>{
    gsap.fromTo(img,{yPercent:-5},{yPercent:5,ease:"none",scrollTrigger:{trigger:img.parentElement,start:"top bottom",end:"bottom top",scrub:true}});
  });

  /* ---------- o ritual ---------- */
  const ritual=document.querySelector(".ritual");
  const passos=gsap.utils.toArray(".ritual .step");
  const imgs=passos.map(p=>p.querySelector(".step-img"));
  const textos=passos.map(p=>p.querySelector(".step-t"));
  const contador=document.querySelector(".ritual-count b");
  const mm=gsap.matchMedia();

  // computador: seção fixa; cada foto sobe por cima da anterior e o texto troca
  mm.add("(min-width:980px)",()=>{
    ritual.classList.add("pin");
    imgs.forEach(f=>f.querySelector("img").loading="eager"); // fotos empilhadas: carrega todas
    gsap.set(imgs.slice(1),{clipPath:"inset(100% 0% 0% 0% round 18px)"});
    gsap.set(textos.slice(1),{autoAlpha:0,y:60});
    const n=passos.length;
    const tl=gsap.timeline({defaults:{ease:"none"},scrollTrigger:{
      trigger:ritual,start:"top top",end:"+="+(n-1)*110+"%",pin:true,scrub:.8,refreshPriority:1,
      snap:{snapTo:"labels",inertia:false,delay:.15,duration:{min:.2,max:.6},ease:"power1.inOut"},
      onUpdate:s=>{contador.textContent=String(Math.min(n,Math.round(s.progress*(n-1))+1)).padStart(2,"0")}
    }});
    tl.addLabel("p0");
    for(let i=1;i<n;i++){
      tl.to(textos[i-1],{autoAlpha:0,y:-60,duration:.35})
        .to(imgs[i-1].querySelector("img"),{scale:1.12,duration:1},"<")
        .to(imgs[i],{clipPath:"inset(0% 0% 0% 0% round 18px)",duration:1},"<")
        .fromTo(imgs[i].querySelector("img"),{scale:1.25},{scale:1,duration:1},"<")
        .to(textos[i],{autoAlpha:1,y:0,duration:.45},"<.5")
        .addLabel("p"+i);
    }
    gsap.fromTo(".ritual-bar i",{scaleX:1/n},{scaleX:1,ease:"none",scrollTrigger:{trigger:ritual,start:"top top",end:"+="+(n-1)*110+"%",scrub:true}});
    return()=>ritual.classList.remove("pin"); // volta ao layout em lista se a tela diminuir
  });

  // celular e tablet: lista; cada foto se revela de baixo para cima ao rolar
  mm.add("(max-width:979px)",()=>{
    imgs.forEach(f=>{
      gsap.fromTo(f,{clipPath:"inset(18% 6% 18% 6% round 18px)"},{clipPath:"inset(0% 0% 0% 0% round 18px)",ease:"none",scrollTrigger:{trigger:f,start:"top 95%",end:"top 35%",scrub:true}});
      gsap.fromTo(f.querySelector("img"),{scale:1.2},{scale:1,ease:"none",scrollTrigger:{trigger:f,start:"top bottom",end:"bottom top",scrub:true}});
    });
    textos.forEach(t=>gsap.from(t,{y:40,autoAlpha:0,duration:1,ease:"power3.out",scrollTrigger:{trigger:t,start:"top 90%",once:true}}));
  });

  // recalcula posições quando as fotos (lazy) terminam de carregar
  addEventListener("load",()=>ScrollTrigger.refresh());
})();
