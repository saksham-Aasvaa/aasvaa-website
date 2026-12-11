/* Aasvaa Innovation Labs · site behaviour v3. Everything on the page works without this file. */
(function(){
  var d=document, root=d.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // mobile menu
  var nav=d.querySelector('.nav'), burger=nav&&nav.querySelector('.burger');
  var setMenu=function(open){
    nav.classList.toggle('open',open);
    d.body.classList.toggle('lock',open);
    burger.setAttribute('aria-expanded',String(open));
  };
  if(burger){
    burger.addEventListener('click',function(){setMenu(!nav.classList.contains('open'));});
    nav.querySelectorAll('.mob a').forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
    d.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);burger.focus();}});
    window.addEventListener('resize',function(){if(window.innerWidth>1260&&nav.classList.contains('open'))setMenu(false);});
  }

  // gentle entrance on scroll (the js class is set in the page head; CSS keeps everything visible with reduced motion)
  var hasIO='IntersectionObserver' in window;
  var rv=d.querySelectorAll('[data-rv],[data-anim]');
  if(hasIO && !reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px',threshold:.06});
    rv.forEach(function(el){io.observe(el);});
    setTimeout(function(){rv.forEach(function(el){el.classList.add('in');});},2500);
  } else { rv.forEach(function(el){el.classList.add('in');}); }

  // pause looping animations while they are off screen
  if(hasIO){
    var lo=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('paused',!e.isIntersecting);});});
    d.querySelectorAll('[data-loop]').forEach(function(el){lo.observe(el);});
  }

  // numbers count up once, without shifting the layout
  var count=function(el){var end=+el.getAttribute('data-count'),suf=el.getAttribute('data-suffix')||'',t0=0;
    el.style.minWidth=el.offsetWidth+'px';
    var f=function(t){if(!t0)t0=t;var p=Math.min((t-t0)/1400,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3))).toLocaleString('en-IN')+suf;if(p<1)requestAnimationFrame(f);};
    requestAnimationFrame(f);};
  if(hasIO && !reduce){
    var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target);}});},{threshold:.4});
    d.querySelectorAll('[data-count]').forEach(function(el){co.observe(el);});
  }

  // hero demo: three example questions, rotates gently, stops on any interaction
  var demo=d.querySelector('[data-demo]');
  if(demo){
    var sc=demo.querySelectorAll('.scn'),tb=demo.querySelectorAll('[role=tab]'),cur=0,held=0,hov=0,plays=1;
    var show=function(n,focus){
      sc[cur].classList.remove('on','run');sc[cur].setAttribute('aria-hidden','true');tb[cur].setAttribute('aria-selected','false');tb[cur].tabIndex=-1;
      cur=n;var s=sc[n];s.classList.remove('run');void s.offsetWidth;s.classList.add('on');if(!reduce)s.classList.add('run');
      s.removeAttribute('aria-hidden');tb[n].setAttribute('aria-selected','true');tb[n].tabIndex=0;if(focus)tb[n].focus();
    };
    tb.forEach(function(b,i){
      b.addEventListener('click',function(){held=1;show(i);});
      b.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowRight')n=(cur+1)%tb.length;if(k==='ArrowLeft')n=(cur-1+tb.length)%tb.length;if(n!==null){e.preventDefault();held=1;show(n,true);}});
    });
    demo.addEventListener('mouseenter',function(){hov=1;});demo.addEventListener('mouseleave',function(){hov=0;});
    demo.addEventListener('focusin',function(){hov=1;});demo.addEventListener('focusout',function(){hov=0;});
    if(!reduce){var t=setInterval(function(){if(held||hov||d.hidden||demo.classList.contains('paused'))return;if(++plays>6){clearInterval(t);return;}show((cur+1)%sc.length);},9000);}
  }

  // module catalogue switch
  d.querySelectorAll('[data-fams][data-start=off]').forEach(function(f){f.hidden=true;});
  d.querySelectorAll('.seg').forEach(function(seg){
    var scope=seg.parentElement;
    seg.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        var k=b.getAttribute('data-cat');
        seg.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
        scope.querySelectorAll('[data-fams]').forEach(function(f){f.hidden=(f.getAttribute('data-fams')!==k);});
      });
    });
  });

  // try-a-command playground: tabs, commands and an audience filter. Without this file every tab shows its first result.
  d.querySelectorAll('[data-pg]').forEach(function(pg){
    var tabs=[].slice.call(pg.querySelectorAll('[role=tab]')),panels=[].slice.call(pg.querySelectorAll('.pg-p')),aud='all';
    var run=function(r){r.classList.remove('run');void r.offsetWidth;if(!reduce)r.classList.add('run');};
    var pick=function(p,btn){
      p.querySelectorAll('.pg-c').forEach(function(b){b.setAttribute('aria-pressed',String(b===btn));});
      var c=btn.getAttribute('data-c');
      p.querySelectorAll('.pg-r').forEach(function(r){var on=r.getAttribute('data-c')===c;r.hidden=!on;r.classList.toggle('on',on);if(on)run(r);});
    };
    var show=function(i,focus){
      tabs.forEach(function(t,k){t.setAttribute('aria-selected',String(k===i));t.tabIndex=k===i?0:-1;});
      panels.forEach(function(p,k){p.classList.toggle('on',k===i);});
      if(focus)tabs[i].focus();
      var p=panels[i],cur=p.querySelector('.pg-c[aria-pressed=true]');
      if(cur&&!cur.hidden)run(p.querySelector('.pg-r.on'));
    };
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){show(i);});
      t.addEventListener('keydown',function(e){var n=null,k=tabs.indexOf(t);if(e.key==='ArrowRight')n=(k+1)%tabs.length;if(e.key==='ArrowLeft')n=(k-1+tabs.length)%tabs.length;if(n!==null){e.preventDefault();show(n,true);}});
    });
    panels.forEach(function(p){p.querySelectorAll('.pg-c').forEach(function(b){b.addEventListener('click',function(){pick(p,b);});});});
    var filter=function(){
      panels.forEach(function(p){
        var first=null,keep=false;
        p.querySelectorAll('.pg-c').forEach(function(b){var ok=aud==='all'||b.getAttribute('data-aud')===aud;b.hidden=!ok;if(ok&&!first)first=b;if(ok&&b.getAttribute('aria-pressed')==='true')keep=true;});
        if(!keep&&first)pick(p,first);
      });
    };
    pg.querySelectorAll('.pg-aud button').forEach(function(b){
      b.addEventListener('click',function(){aud=b.getAttribute('data-a');pg.querySelectorAll('.pg-aud button').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});filter();});
    });
  });

  // Manthaan Lite sample desk: side menu switches the view. Without this file the first view shows.
  d.querySelectorAll('[data-desk]').forEach(function(dk){
    var bs=[].slice.call(dk.querySelectorAll('.side button')),vs=[].slice.call(dk.querySelectorAll('.dv'));
    bs.forEach(function(b){b.addEventListener('click',function(){
      var v=b.getAttribute('data-v');
      bs.forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});
      vs.forEach(function(x){var on=x.getAttribute('data-v')===v;x.hidden=!on;if(on&&!reduce){x.classList.remove('run');void x.offsetWidth;x.classList.add('run');}});
    });});
  });


  // ROI calculator: indicative productivity value, all maths in the browser
  d.querySelectorAll('[data-roi]').forEach(function(box){
    var v=function(k){var el=box.querySelector('[data-k="'+k+'"]');var n=parseFloat(el&&el.value);return isFinite(n)&&n>0?n:0;};
    var o=function(k,t){var el=box.querySelector('[data-o="'+k+'"]');if(el)el.textContent=t;};
    var inr=function(x){var neg=x<0;x=Math.abs(x);var t;
      if(x>=1e7)t='\u20B9'+(x/1e7).toFixed(2)+' crore';else if(x>=1e5)t='\u20B9'+(x/1e5).toFixed(2)+' lakh';else t='\u20B9'+Math.round(x).toLocaleString('en-IN');
      return (neg?'minus ':'')+t;};
    var calc=function(){
      var hours=v('emp')*v('hrs')*v('days')*Math.min(v('cut'),100)/100;
      var year=hours*v('rate'), month=year/12, setup=v('setup'), mon=v('month');
      var net=year-setup-12*mon, gain=month-mon;
      o('hours',Math.round(hours).toLocaleString('en-IN'));o('month',inr(month));o('year',inr(year));o('net',inr(net));
      o('pay',!setup&&!mon?'Add your costs':(gain<=0?'Running cost is higher than the value':(setup?(Math.ceil(setup/gain*10)/10)+' months':'From month one')));
    };
    box.addEventListener('input',calc);calc();
  });
  // copy email
  d.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.preventDefault(); var t=btn.getAttribute('data-copy'), o=btn.textContent;
      var done=function(){btn.textContent='Copied';setTimeout(function(){btn.textContent=o;},1600);};
      try{navigator.clipboard.writeText(t).then(done,function(){btn.textContent=t;});}catch(err){btn.textContent=t;}
    });
  });

  // contact form: composes a WhatsApp or email message. Nothing is sent until the visitor presses send there.
  var form=d.getElementById('cform');
  if(form){
    var WA='918058888814', MAIL='saksham@aasvaalabs.com';
    var q=function(id){return d.getElementById(id);};
    var topic=new URLSearchParams(location.search).get('topic');
    // each buyer gets its own next step
    var INTENT={
      'Government':['Request a workshop','A workshop for your department.','Tell us the department and the work you want to improve. We will run a use-case workshop on your own records.','Governance OS'],
      'Enterprise':['Book a technical demo','See Manthaan on your own systems.','Tell us which systems you run and what you want to solve. We will show it working on data like yours, with your IT team in the room.','Manthaan Enterprise and Factory OS'],
      'Growing business (AARI)':['Free AI assessment','Start with your free AI score.','Take the free AI score first, or tell us what you want to solve and we will suggest the first workflow for Manthaan Lite.','Manthaan Lite'],
      'Partner or SI':['Discuss partnership','Build, sell or deploy Manthaan with us.','Tell us about your clients and the projects you run. We will come back with where Manthaan fits first.','A partnership']
    };
    var setIntent=function(t){var m=INTENT[t];if(!m)return;
      if(q('c-k'))q('c-k').textContent=m[0];if(q('c-h'))q('c-h').textContent=m[1];if(q('c-l'))q('c-l').textContent=m[2];
      var sel=q('f-demo');if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===m[3]){sel.selectedIndex=i;break;}}}};
    if(topic){var r=form.querySelector('input[name=type][value="'+topic.replace(/"/g,'')+'"]'); if(r){r.checked=true;setIntent(r.value);}}
    form.addEventListener('change',function(e){if(e.target.name==='type')setIntent(e.target.value);});
    var fields=[['f-name','e-name','Please add your name.'],['f-org','e-org','Please add your organisation.'],['f-email','e-email','Please add a valid email.'],['f-msg','e-msg','Tell us briefly what you want to solve.']];
    var check=function(show){var first=null;fields.forEach(function(f){var el=q(f[0]),v=el.value.trim(),ok=v.length>1;
      if(f[0]==='f-email')ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      if(show){el.setAttribute('aria-invalid',ok?'false':'true');q(f[1]).textContent=ok?'':f[2];}
      if(!ok&&!first)first=el;});return first;};
    var compose=function(){
      var type=(form.querySelector('input[name=type]:checked')||{}).value||'';
      var lines=['Hello Aasvaa team,','',q('f-msg').value.trim(),'','Name: '+q('f-name').value.trim(),'Organisation: '+q('f-org').value.trim()];
      if(type)lines.push('I am from: '+type);
      if(q('f-demo'))lines.push('I would like to see: '+q('f-demo').value);
      if(q('f-role').value.trim())lines.push('Role: '+q('f-role').value.trim());
      lines.push('Email: '+q('f-email').value.trim());
      if(q('f-phone').value.trim())lines.push('Phone: '+q('f-phone').value.trim());
      return lines.join('\n');
    };
    var go=function(kind){var bad=check(true);if(bad){bad.focus();return;}
      var text=compose();
      if(kind==='wa'){window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(text),'_blank','noopener');}
      else{location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Demo request from '+q('f-org').value.trim()+' via aasvaalabs.com')+'&body='+encodeURIComponent(text);}
    };
    q('send-wa').addEventListener('click',function(){go('wa');});
    q('send-mail').addEventListener('click',function(){go('mail');});
    form.addEventListener('submit',function(e){e.preventDefault();go('wa');});
    form.addEventListener('input',function(e){if(e.target.getAttribute('aria-invalid')==='true')check(true);});
  }

  d.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear();});
})();
