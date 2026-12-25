/* Shared helpers: theme toggle, category filters, hero background */
(function(){
  var root=document.documentElement;
  function setTheme(t){root.setAttribute('data-theme',t);try{localStorage.setItem('vpl-theme',t)}catch(e){}
    var b=document.getElementById('themeBtn');if(b)b.textContent=t==='dark'?'☀':'☾'}
  var saved='dark';try{saved=localStorage.getItem('vpl-theme')||'dark'}catch(e){}
  setTheme(saved);
  var tb=document.getElementById('themeBtn');
  if(tb)tb.addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='dark'?'light':'dark')});
  var chips=document.querySelectorAll('.chip');
  chips.forEach(function(c){c.addEventListener('click',function(){
    chips.forEach(function(x){x.setAttribute('aria-pressed','false')});
    c.setAttribute('aria-pressed','true');
    var f=c.dataset.filter;
    document.querySelectorAll('.card[data-cat]').forEach(function(k){k.hidden=!(f==='all'||k.dataset.cat===f)});
  })});
  var cv=document.getElementById('heroCanvas');
  if(cv){var ctx=cv.getContext('2d'),w,h,t=0,reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size(){var d=window.devicePixelRatio||1;w=cv.clientWidth;h=cv.clientHeight;cv.width=w*d;cv.height=h*d;ctx.setTransform(d,0,0,d,0,0)}
    function draw(){ctx.clearRect(0,0,w,h);
      for(var k=0;k<5;k++){ctx.beginPath();ctx.strokeStyle=['#2563ff','#06b6d4','#7c3aed','#06b6d4','#2563ff'][k];ctx.globalAlpha=.35;
        for(var x=0;x<=w;x+=6){var y=h*(.3+.1*k)+Math.sin(x/90+t+k)*28*Math.cos(x/300+k);x?ctx.lineTo(x,y):ctx.moveTo(x,y)}
        ctx.stroke()}
      t+=.012;if(!reduce)requestAnimationFrame(draw)}
    size();draw();window.addEventListener('resize',function(){size();if(reduce)draw()})}
})();