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

  // recalcula posições quando as fotos (lazy) terminam de carregar
  addEventListener("load",()=>ScrollTrigger.refresh());
})();
