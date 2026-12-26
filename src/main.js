import "./style.css";

// Fade sections in as they appear. Without JavaScript, or when the visitor asks
// for less motion, everything is simply visible.
if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          seen.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  document.querySelectorAll(".reveal").forEach((el) => seen.observe(el));
}

// The demo video plays only for visitors who have not asked for less motion.
// They see the poster image instead, and the video is not downloaded.
const demo = document.getElementById("demo");
if (demo) {
  const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const syncDemo = () => (lessMotion.matches ? demo.pause() : demo.play().catch(() => {}));
  lessMotion.addEventListener("change", syncDemo);
  syncDemo();
}

// Show the top bar once the hero's "Get the Shortcut" button has scrolled out of
// view upwards. While hidden it is inert, so it cannot be tabbed to.
const bar = document.getElementById("bar");
const heroCta = document.getElementById("hero-cta");
if (bar && heroCta && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => {
    const show = !e.isIntersecting && e.boundingClientRect.top < 0;
    bar.classList.toggle("is-shown", show);
    bar.inert = !show;
  }).observe(heroCta);
}

// A carousel of slides with arrows, dots and a counter, given the ids of its parts
function carousel(ids,noun){
  var cr=document.getElementById(ids[0]),n=cr.children.length,prev=document.getElementById(ids[1]),next=document.getElementById(ids[2]),dots=document.getElementById(ids[3]),count=document.getElementById(ids[4]),d=[],i,touch=matchMedia('(hover: none)').matches,hint=true,seen=false;
  function cur(){return Math.round(cr.scrollLeft/cr.clientWidth)}
  function go(k){k=Math.max(0,Math.min(n-1,k));cr.scrollTo({left:k*cr.clientWidth,behavior:'smooth'})}
  function sync(){var c=cur();if(c>0)hint=false;d.forEach(function(b,k){b.style.opacity=k===c?'1':'.3'});prev.disabled=c===0;
  for(i=0;i<n;i++)cr.children[i].classList.toggle('is-active',seen&&i===c);next.disabled=c===n-1;
  count.textContent=(c+1)+' / '+n+(hint?(touch?' · Swipe for the next '+noun:' · Use the arrows for the next '+noun):'')}
  for(i=0;i<n;i++){(function(k){var b=document.createElement('button');b.type='button';b.className='size-2 rounded-full bg-base-content';b.setAttribute('aria-label',noun[0].toUpperCase()+noun.slice(1)+' '+(k+1));b.onclick=function(){go(k)};dots.appendChild(b);d.push(b)})(i)}
  prev.onclick=function(){hint=false;go(cur()-1)};next.onclick=function(){hint=false;go(cur()+1)};
  cr.addEventListener('scroll',sync,{passive:true});
  cr.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){e.preventDefault();go(cur()-1)}else if(e.key==='ArrowRight'){e.preventDefault();go(cur()+1)}});
  // Mark the shown slide active (its tap ring pulses) only once the carousel is on screen
  new IntersectionObserver(function(e,o){if(e[0].isIntersecting){seen=true;o.disconnect();sync()}},{threshold:0.6}).observe(cr);
  sync();
}
carousel(['cr','prev','next','dots','count'],'step');
carousel(['rcr','rprev','rnext','rdots','rcount'],'screenshot');
