/* Max Atelier Skin v1.0.0 by Max Kim - https://maxworld7070.tistory.com */
(function(){
"use strict";
var root=document.documentElement;

/* Theme: auto -> light -> dark, saved per reader */
var btn=document.querySelector(".theme-toggle");
function label(mode){return mode==="auto"?"자동":mode==="dark"?"어둡게":"밝게";}
function apply(mode){
  var dark=mode==="dark"||(mode==="auto"&&window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.setAttribute("data-theme",dark?"dark":"light");
  root.setAttribute("data-theme-mode",mode);
  if(btn){btn.textContent=(dark?"☾ ":"☀ ")+label(mode);btn.setAttribute("aria-label","화면 테마: "+label(mode)+". 눌러서 전환");}
}
var mode="auto";try{mode=localStorage.getItem("max-atelier-theme")||"auto";}catch(e){}
apply(mode);
if(btn){btn.addEventListener("click",function(){
  mode=mode==="auto"?"light":mode==="light"?"dark":"auto";
  try{localStorage.setItem("max-atelier-theme",mode);}catch(e){}
  apply(mode);
});}
var mq=window.matchMedia("(prefers-color-scheme: dark)");
if(mq.addEventListener)mq.addEventListener("change",function(){if(mode==="auto")apply("auto");});

/* Reader font size: 16-22px, saved per reader */
var fontSize=18;try{fontSize=parseInt(localStorage.getItem("max-atelier-font")||"18",10)||18;}catch(e){}
function applyFont(){
  fontSize=Math.min(22,Math.max(16,fontSize));
  root.style.setProperty("--article-size",fontSize+"px");
  try{localStorage.setItem("max-atelier-font",String(fontSize));}catch(e){}
}
var down=document.querySelector(".font-down"),up=document.querySelector(".font-up");
if(down)down.addEventListener("click",function(){fontSize-=1;applyFont();});
if(up)up.addEventListener("click",function(){fontSize+=1;applyFont();});
applyFont();

/* Reading progress + back to top */
var bar=document.querySelector(".reading-progress i");
var topBtn=document.querySelector(".back-to-top");
var ticking=false;
function onScroll(){
  var h=document.documentElement;
  var max=h.scrollHeight-h.clientHeight;
  var p=max>0?(h.scrollTop/max):0;
  if(bar)bar.style.transform="scaleX("+p+")";
  if(topBtn)topBtn.classList.toggle("show",h.scrollTop>600);
  ticking=false;
}
window.addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll);}},{passive:true});
onScroll();
if(topBtn)topBtn.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});

/* Ctrl/Cmd + K focuses search (works during Korean IME composition too) */
document.addEventListener("keydown",function(e){
  if((e.ctrlKey||e.metaKey)&&(e.key==="k"||e.key==="K"||e.code==="KeyK")){
    var input=document.querySelector(".widget-search input[type='text'],.widget-search input:not([type])");
    if(input){e.preventDefault();input.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(function(){input.focus();},250);}
  }
});

/* Article enhancements */
var body=document.querySelector(".article-body");
if(body){
  var text=(body.textContent||"").replace(/\s+/g,"");
  var mins=Math.max(1,Math.round(text.length/600));
  var meta=document.querySelector(".article .meta");
  if(meta){var s=document.createElement("span");s.className="reading-time";s.textContent=" · 약 "+mins+"분 읽기";meta.appendChild(s);}

  /* Auto TOC from h2/h3, excluding Tistory's own category box */
  var heads=Array.prototype.slice.call(body.querySelectorAll("h2,h3")).filter(function(h){
    return h.textContent.trim()&&!h.closest(".another_category");
  });
  if(heads.length>=2){
    var toc=document.createElement("details");toc.className="toc";toc.open=window.innerWidth>900;
    var sum=document.createElement("summary");sum.textContent="목차";toc.appendChild(sum);
    var ul=document.createElement("ul");
    heads.forEach(function(h,i){
      if(!h.id)h.id="section-"+(i+1);
      var li=document.createElement("li");li.className=h.tagName==="H3"?"toc-h3":"toc-h2";
      var a=document.createElement("a");a.href="#"+h.id;a.textContent=h.textContent.trim();
      a.addEventListener("click",function(ev){ev.preventDefault();h.scrollIntoView({behavior:"smooth"});history.replaceState(null,"","#"+h.id);});
      li.appendChild(a);ul.appendChild(li);
    });
    toc.appendChild(ul);
    body.parentNode.insertBefore(toc,body);
    if("IntersectionObserver" in window){
      var links=toc.querySelectorAll("a");
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(en.isIntersecting){
            links.forEach(function(l){l.classList.toggle("active",l.getAttribute("href")==="#"+en.target.id);});
          }
        });
      },{rootMargin:"-15% 0px -70% 0px"});
      heads.forEach(function(h){io.observe(h);});
    }
  }

  /* Code copy buttons */
  body.querySelectorAll("pre").forEach(function(pre){
    var wrap=document.createElement("div");wrap.className="code-wrap";
    pre.parentNode.insertBefore(wrap,pre);wrap.appendChild(pre);
    var copy=document.createElement("button");copy.type="button";copy.className="code-copy";copy.textContent="복사";
    copy.addEventListener("click",function(){
      var code=pre.innerText;
      function done(){copy.textContent="복사됨";setTimeout(function(){copy.textContent="복사";},1600);}
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(code).then(done).catch(function(){});}
      else{var ta=document.createElement("textarea");ta.value=code;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(e){}ta.remove();}
    });
    wrap.appendChild(copy);
  });

  body.querySelectorAll("img").forEach(function(img){if(!img.getAttribute("loading"))img.setAttribute("loading","lazy");});
  body.querySelectorAll("a[href^='http']").forEach(function(a){
    if(a.hostname&&a.hostname!==location.hostname){a.setAttribute("rel","noopener noreferrer");}
  });
}
})();
