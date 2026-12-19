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

  const poucoMovimento=matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- vídeo de fundo do hero (loop, sem som) ---------- */
  // não carrega para quem pede menos movimento ou está economizando dados: fica a foto
  const video=document.querySelector(".hero-video");
  const economia=navigator.connection&&navigator.connection.saveData;
  if(video&&!poucoMovimento&&!economia){
    // iPhone/Safari só toca sozinho se o vídeo estiver mudo e "inline"
    video.muted=true;video.defaultMuted=true;video.playsInline=true;
    video.setAttribute("muted","");video.setAttribute("playsinline","");video.setAttribute("autoplay","");
    video.preload="auto";
    // tela em pé (celular/tablet) usa o vídeo vertical; tela deitada (computador) o horizontal
    const emPe=matchMedia("(orientation: portrait)").matches;
    video.poster=emPe?"img/tratadas/hero-close-v.webp":"img/tratadas/hero-close.webp";
    video.src=emPe?"img/hero-close-v.mp4":"img/hero-close.mp4";
    video.addEventListener("loadedmetadata",()=>{video.playbackRate=.85}); // um pouco mais lento, mais elegante
    video.addEventListener("playing",()=>html.classList.add("video-on"),{once:true});

    let naTela=true;
    const tocar=()=>{if(naTela)video.play().catch(()=>esperarToque())};
    // se o iPhone bloquear (ex.: Modo de Pouca Energia), começa no primeiro toque do cliente
    // (rolar não conta como toque para o iPhone; por isso só toque, clique e teclado)
    const gestos=["touchend","click","keydown"];let esperando=false;
    function esperarToque(){
      if(esperando)return;esperando=true;
      const ir=()=>video.play().then(()=>{esperando=false;gestos.forEach(t=>removeEventListener(t,ir,true))}).catch(()=>{}); // continua esperando se falhar
      gestos.forEach(t=>addEventListener(t,ir,{capture:true,passive:true}));
    }
    tocar();
    // só toca quando o hero está na tela (economiza bateria)
    new IntersectionObserver(([e])=>{naTela=e.isIntersecting;naTela?tocar():video.pause()}).observe(video);
  }

  /* ---------- animações ---------- */
  if(poucoMovimento||!window.gsap||!window.ScrollTrigger){html.classList.remove("anim");return} // sem GSAP: tudo visível, sem animação
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ignoreMobileResize:true}); // evita "pulos" quando a barra do navegador do celular aparece/some

  // hero: entrada do texto, da foto e do cabeçalho
  gsap.timeline({defaults:{ease:"power3.out"}})
    .from(".hero-bg",{scale:1.15,duration:2.2,ease:"power2.out"},0)
    .from(header,{autoAlpha:0,duration:1,clearProps:"opacity,visibility"},.3) // só opacidade: o transform fica livre para o "esconder ao rolar"
    .fromTo("[data-hero]",{y:50,autoAlpha:0},{y:0,autoAlpha:1,duration:1.2,stagger:.14},.35)
    .from("h1 .h1-l",{yPercent:30,duration:1.4,stagger:.18},.4);

  // cabeçalho: some ao descer e volta ao subir
  ScrollTrigger.create({start:0,end:"max",onUpdate:s=>{
    const esconder=s.direction===1&&s.scroll()>500&&!menu.classList.contains("open");
    header.classList.toggle("hide",esconder);
  }});

  // barra de agendamento: escondida enquanto o hero ocupa a tela (volta se houver serviço escolhido)
  ScrollTrigger.create({trigger:".hero",start:"top bottom",end:"bottom 70%",toggleClass:{targets:bar,className:"away"}});

  // elementos que aparecem ao rolar (não prendem a tela)
  gsap.utils.toArray("[data-reveal]").forEach(el=>{
    gsap.from(el,{y:40,autoAlpha:0,duration:1.1,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%",once:true}});
  });

  // parallax leve nas fotos da galeria
  gsap.utils.toArray("[data-parallax]").forEach(img=>{
    gsap.fromTo(img,{yPercent:-5},{yPercent:5,ease:"none",scrollTrigger:{trigger:img.parentElement,start:"top bottom",end:"bottom top",scrub:true}});
  });

  /* ---------- o ritual: cada foto se revela ao rolar (sem prender a tela) ---------- */
  gsap.utils.toArray(".ritual .step").forEach(p=>{
    const f=p.querySelector(".step-img");
    gsap.fromTo(f,{clipPath:"inset(18% 6% 18% 6% round 18px)"},{clipPath:"inset(0% 0% 0% 0% round 18px)",ease:"none",scrollTrigger:{trigger:f,start:"top 95%",end:"top 40%",scrub:true}});
    gsap.fromTo(f.querySelector("img"),{scale:1.2},{scale:1,ease:"none",scrollTrigger:{trigger:f,start:"top bottom",end:"bottom top",scrub:true}});
    gsap.from(p.querySelector(".step-t"),{y:40,autoAlpha:0,duration:1,ease:"power3.out",scrollTrigger:{trigger:p.querySelector(".step-t"),start:"top 90%",once:true}});
  });

  // recalcula posições quando as fotos (lazy) terminam de carregar
  addEventListener("load",()=>ScrollTrigger.refresh());
})();
