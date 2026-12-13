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

  // hero demo: three example questions with a trace, rotates gently, stops on any interaction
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
    demo.querySelectorAll('details').forEach(function(x){x.addEventListener('toggle',function(){if(x.open)held=1;});});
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


  // leads go to the same Google Sheet as the AI readiness check
  var LEADS='https://script.google.com/macros/s/AKfycbzvniupormXFQse4lDe3dAZfqmWnQ6B7do6706KLXuLzWVaDwlR7_lRiJHQxLQi6sf2bA/exec';
  var sendLead=function(p){p.Page=location.href.split('#')[0].slice(0,300);
    try{fetch(LEADS,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)}).catch(function(){});}catch(e){}};
  var okMail=function(v){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);};
  var inr=function(x){var neg=x<0;x=Math.abs(x);var t;
    if(x>=1e7)t='₹'+(x/1e7).toFixed(2)+' crore';else if(x>=1e5)t='₹'+(x/1e5).toFixed(2)+' lakh';else t='₹'+Math.round(x).toLocaleString('en-IN');
    return (neg?'minus ':'')+t;};

  // ROI calculator: indicative productivity value, all maths in the browser
  d.querySelectorAll('[data-roi]').forEach(function(box){
    var sec=box.closest('section')||d;
    var ranges=box.querySelectorAll('.sl-r'), nums=box.querySelectorAll('.sl-num');
    var get=function(k){var el=box.querySelector('.sl-num[data-k="'+k+'"]')||box.querySelector('input[data-k="'+k+'"]');var n=parseFloat(el&&el.value);return isFinite(n)&&n>0?n:0;};
    var days=function(){var r=box.querySelector('input[data-k="days"]:checked');return r?+r.value:312;};
    var o=function(k,t){var el=box.querySelector('[data-o="'+k+'"]');if(el&&el.textContent!==t){el.textContent=t;}};
    var fill=function(r){var mn=+r.min,mx=+r.max,v=Math.min(Math.max(+r.value,mn),mx);r.style.setProperty('--p',((v-mn)/(mx-mn)*100)+'%');};
    var last={};
    var calc=function(){
      var emp=get('emp'),hrs=get('hrs'),rate=get('rate'),cut=Math.min(get('cut'),100),dy=days();
      var monthHrs=emp*hrs*dy/12, saved=emp*hrs*dy*cut/100;
      var year=saved*rate, month=year/12, setup=get('setup'), mon=get('month');
      var net=year-setup-12*mon, gain=month-mon;
      o('year',inr(year));o('hours',Math.round(saved).toLocaleString('en-IN'));o('month',inr(month));
      o('fte',(saved/(8*dy)).toFixed(1));
      o('now',Math.round(monthHrs).toLocaleString('en-IN'));o('after',Math.round(monthHrs*(1-cut/100)).toLocaleString('en-IN'));
      var a=box.querySelector('[data-w="after"]');if(a)a.style.width=Math.max(2,100-cut)+'%';
      var pay=box.querySelector('[data-pay]');
      if(pay){pay.hidden=!(setup||mon);o('net',inr(net));
        o('pay',gain<=0?'Running cost is higher':(setup?(Math.ceil(setup/gain*10)/10)+' months':'From month one'));}
      var yb=box.querySelector('[data-o="year"]');if(yb&&last.y!==undefined&&Math.round(last.y)!==Math.round(year)){yb.classList.remove('bump');void yb.offsetWidth;yb.classList.add('bump');}
      last={y:year,emp:emp,hrs:hrs,rate:rate,cut:cut,days:dy,setup:setup,mon:mon,saved:saved,monthHrs:monthHrs};
    };
    ranges.forEach(function(r){fill(r);r.addEventListener('input',function(){var n=box.querySelector('.sl-num[data-k="'+r.dataset.k+'"]');if(n)n.value=r.value;fill(r);clearPreset();calc();});});
    nums.forEach(function(n){n.addEventListener('input',function(){var r=box.querySelector('.sl-r[data-k="'+n.dataset.k+'"]');if(r&&n.value!==''){r.value=n.value;fill(r);}clearPreset();calc();});});
    var clearPreset=function(){box.querySelectorAll('[data-preset]').forEach(function(b){b.setAttribute('aria-pressed','false');});};
    box.querySelectorAll('[data-preset]').forEach(function(b){b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){
      var v=b.dataset.preset.split(','),ks=['emp','hrs','rate','cut'];
      ks.forEach(function(k,i){var n=box.querySelector('.sl-num[data-k="'+k+'"]'),r=box.querySelector('.sl-r[data-k="'+k+'"]');if(n)n.value=v[i];if(r){r.value=v[i];fill(r);}});
      clearPreset();b.setAttribute('aria-pressed','true');calc();});});
    box.addEventListener('change',calc);box.addEventListener('input',function(e){if(e.target.matches('[data-k="setup"],[data-k="month"]'))calc();});
    calc();
    // optional: send the estimate to the team
    var lf=sec.querySelector('[data-lead="roi"]');
    if(lf){lf.addEventListener('submit',function(e){e.preventDefault();
      var em=lf.querySelector('[name=email]'),err=lf.querySelector('.cl-err'),v=em.value.trim();
      if(!okMail(v)){em.setAttribute('aria-invalid','true');err.textContent='Please add a valid email so we can reply.';em.focus();return;}
      em.setAttribute('aria-invalid','false');err.textContent='';
      var L=last;
      sendLead({Name:lf.querySelector('[name=name]').value.trim(),Email:v,Business:lf.querySelector('[name=org]').value.trim(),
        Industry:'ROI calculator','Team size':String(L.emp),Goals:'ROI estimate',
        'Est. money a year':inr(L.y),'Est. hours a month':String(Math.round(L.saved/12)),
        'All answers':'people='+L.emp+', hours a day='+L.hrs+', cost an hour='+L.rate+', share saved='+L.cut+'%, working days='+L.days+', set-up='+L.setup+', running a month='+L.mon,
        hp:lf.querySelector('[name=hp]').value});
      lf.classList.add('sent');var dn=lf.querySelector('.cl-done');if(dn){dn.hidden=false;}
    });
    lf.addEventListener('input',function(e){if(e.target.getAttribute('aria-invalid')==='true'&&okMail(e.target.value.trim())){e.target.setAttribute('aria-invalid','false');lf.querySelector('.cl-err').textContent='';}});}
  });
  // copy email
  d.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.preventDefault(); var t=btn.getAttribute('data-copy'), o=btn.textContent;
      var done=function(){btn.textContent='Copied';setTimeout(function(){btn.textContent=o;},1600);};
      try{navigator.clipboard.writeText(t).then(done,function(){btn.textContent=t;});}catch(err){btn.textContent=t;}
    });
  });

  // contact form: saves the request for the team, and can also open WhatsApp or email with it written out
  var form=d.getElementById('cform');
  if(form){
    var WA='918058888814', MAIL='saksham@aasvaalabs.com';
    var q=function(id){return d.getElementById(id);};
    var topic=new URLSearchParams(location.search).get('topic');
    var INTENT={
      'Government':['Request a workshop','A workshop for your department.','Tell us the department and the work you want to improve. We will run a use-case workshop on your own records.','Governance OS'],
      'Enterprise':['Book a technical demo','See Manthaan on your own systems.','Tell us which systems you run and what you want to solve. We will show it working on data like yours, with your IT team in the room.','Manthaan Enterprise and Factory OS'],
      'Growing business (AARI)':['Start with your free AI score','Find your first AI workflow.','Take the free AI score, or tell us what you want to solve and we will suggest the first workflow for Manthaan Lite.','Manthaan Lite'],
      'Partner or SI':['Discuss partnership','Build, sell or deploy Manthaan with us.','Tell us about your clients and the projects you run. We will come back with where Manthaan fits first.','A partnership'],
      'Other':['Book a demo','See Manthaan on your own use case.','Tell us what you want to solve. We will set up a demo around it, or a workshop for government departments.','Not sure yet']
    };
    var setIntent=function(t){var m=INTENT[t];if(!m)return;
      if(q('c-k'))q('c-k').textContent=m[0];if(q('c-h'))q('c-h').textContent=m[1];if(q('c-l'))q('c-l').textContent=m[2];
      var sel=q('f-demo');if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===m[3]){sel.selectedIndex=i;break;}}}};
    if(topic){var r=form.querySelector('input[name=type][value="'+topic.replace(/"/g,'')+'"]'); if(r){r.checked=true;setIntent(r.value);}}
    form.addEventListener('change',function(e){if(e.target.name==='type')setIntent(e.target.value);});
    var fields=[['f-name','e-name','Please add your name.'],['f-org','e-org','Please add your organisation.'],['f-email','e-email','Please add a valid email.'],['f-msg','e-msg','Tell us briefly what you want to solve.']];
    var check=function(show){var first=null;fields.forEach(function(f){var el=q(f[0]),v=el.value.trim(),ok=v.length>1;
      if(f[0]==='f-email')ok=okMail(v);
      if(show){el.setAttribute('aria-invalid',ok?'false':'true');q(f[1]).textContent=ok?'':f[2];}
      if(!ok&&!first)first=el;});return first;};
    var type=function(){return (form.querySelector('input[name=type]:checked')||{}).value||'';};
    var compose=function(){
      var lines=['Hello Aasvaa team,','',q('f-msg').value.trim(),'','Name: '+q('f-name').value.trim(),'Organisation: '+q('f-org').value.trim()];
      if(type())lines.push('I am from: '+type());
      if(q('f-demo'))lines.push('I would like to see: '+q('f-demo').value);
      lines.push('Email: '+q('f-email').value.trim());
      if(q('f-phone').value.trim())lines.push('Phone: '+q('f-phone').value.trim());
      return lines.join('\n');
    };
    var openWa=function(){window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(compose()),'_blank','noopener');};
    var go=function(kind){var bad=check(true);if(bad){bad.focus();return;}
      if(kind==='wa')openWa();
      else if(kind==='mail')location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Demo request from '+q('f-org').value.trim()+' via aasvaalabs.com')+'&body='+encodeURIComponent(compose());
      else{
        sendLead({Name:q('f-name').value.trim(),Email:q('f-email').value.trim(),Mobile:q('f-phone').value.trim(),Business:q('f-org').value.trim(),
          Industry:'Demo request: '+type(),'Suggested product':q('f-demo').value,Goals:q('f-msg').value.trim().slice(0,1500),hp:q('f-hp').value});
        form.classList.add('sent');var dn=q('f-done');dn.hidden=false;dn.focus();
        var top=form.getBoundingClientRect().top+window.scrollY-90;if(window.scrollY>top)window.scrollTo({top:top,behavior:'smooth'});
      }
    };
    form.addEventListener('submit',function(e){e.preventDefault();go('save');});
    q('send-wa').addEventListener('click',function(){go('wa');});
    q('send-mail').addEventListener('click',function(){go('mail');});
    if(q('done-wa'))q('done-wa').addEventListener('click',openWa);
    form.addEventListener('input',function(e){if(e.target.getAttribute('aria-invalid')==='true')check(true);});
  }

  d.querySelectorAll('[data-year]').forEach(function(el){el.textContent=new Date().getFullYear();});
})();
