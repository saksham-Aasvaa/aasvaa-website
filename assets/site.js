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

  // Manthaan Desk sample desk: side menu switches the view. Without this file the first view shows.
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
    // money in rupees on the India site; boxes marked data-cur="USD" (global site) show US dollars in the page's language
    var usdBox=box.getAttribute('data-cur')==='USD';
    var lg=(d.documentElement.lang||'en').slice(0,2), loc=usdBox?({fr:'fr-FR',de:'de-DE',it:'it-IT',es:'es-ES',pt:'pt-BR',zh:'zh-CN',ja:'ja-JP',ru:'ru-RU',ko:'ko-KR',th:'th-TH',id:'id-ID',ar:'ar-AE'}[lg]||'en-US'):'en-IN';
    // global site: the visitor picks a currency. Each currency has its own example hourly cost and slider range; nothing is converted.
    var CUR={USD:[30,5,200,1],EUR:[30,5,200,1],GBP:[25,5,180,1],CHF:[50,10,300,1],AED:[100,20,800,5],SAR:[100,20,800,5],QAR:[100,20,800,5],OMR:[10,2,80,1],KWD:[8,2,60,1],BHD:[10,2,80,1],
      JPY:[4000,500,30000,100],CNY:[150,20,1500,10],KRW:[40000,5000,300000,1000],SGD:[40,5,250,1],MYR:[80,10,600,5],IDR:[150000,20000,1500000,5000],THB:[600,100,6000,50],
      AUD:[45,5,300,1],NZD:[45,5,300,1],CAD:[40,5,250,1],BRL:[100,10,1000,5],MXN:[500,50,4000,10],ZAR:[350,50,3000,10],RUB:[1500,200,15000,100]};
    var cur='USD',curSel=box.querySelector('[data-cur-sel]');
    if(usdBox&&curSel){
      var EU='AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' '),REG={US:'USD',GB:'GBP',CH:'CHF',AE:'AED',SA:'SAR',QA:'QAR',OM:'OMR',KW:'KWD',BH:'BHD',JP:'JPY',CN:'CNY',KR:'KRW',SG:'SGD',MY:'MYR',ID:'IDR',TH:'THB',AU:'AUD',NZ:'NZD',CA:'CAD',BR:'BRL',MX:'MXN',ZA:'ZAR',RU:'RUB'};
      var byLang={fr:'EUR',de:'EUR',it:'EUR',es:'EUR',pt:'BRL',ar:'AED',zh:'CNY',ja:'JPY',ko:'KRW',th:'THB',id:'IDR',ru:'RUB'};
      var pick=null;try{pick=localStorage.getItem('aasvaa-cur');}catch(e){}
      if(!CUR[pick]){pick=null;(navigator.languages||[navigator.language||'']).some(function(l){var r=(String(l).split(/[-_]/)[1]||'').toUpperCase();if(r){pick=EU.indexOf(r)>-1?'EUR':(REG[r]||null);}return !!pick;});}
      cur=CUR[pick]?pick:(byLang[lg]||'USD');
      var dn=null;try{dn=new Intl.DisplayNames([d.documentElement.lang||'en'],{type:'currency'});}catch(e){}
      curSel.innerHTML='';
      Object.keys(CUR).forEach(function(c){var o=d.createElement('option');o.value=c;var n='';try{n=dn?dn.of(c):'';}catch(e){}o.textContent=n&&n!==c?c+' · '+n:c;curSel.appendChild(o);});
      curSel.value=cur;
    }
    var money=usdBox?function(x){try{return new Intl.NumberFormat(loc,{style:'currency',currency:cur,currencyDisplay:'narrowSymbol',maximumFractionDigits:0}).format(Math.round(x));}catch(e){try{return new Intl.NumberFormat(loc,{style:'currency',currency:cur,maximumFractionDigits:0}).format(Math.round(x));}catch(e2){return cur+' '+Math.round(x).toLocaleString('en-US');}}}:inr;
    var symOf=function(c){try{var p=new Intl.NumberFormat(loc,{style:'currency',currency:c,currencyDisplay:'narrowSymbol'}).formatToParts(1).filter(function(x){return x.type==='currency';})[0];return p?p.value:c;}catch(e){return c;}};
    var num=function(x,f){return f?x.toLocaleString(usdBox?loc:'en-US',{minimumFractionDigits:f,maximumFractionDigits:f}):Math.round(x).toLocaleString(loc);};
    var tw=function(k,v){return box.getAttribute('data-t-'+k)||v;};
    var ranges=box.querySelectorAll('.sl-r'), nums=box.querySelectorAll('.sl-num');
    var get=function(k){var el=box.querySelector('.sl-num[data-k="'+k+'"]')||box.querySelector('input[data-k="'+k+'"]');var n=parseFloat(el&&el.value);return isFinite(n)&&n>0?n:0;};
    var days=function(){var r=box.querySelector('input[data-k="days"]:checked');return r?+r.value:(usdBox?260:312);};
    var o=function(k,t){var el=box.querySelector('[data-o="'+k+'"]');if(el&&el.textContent!==t){el.textContent=t;}};
    var fill=function(r){var mn=+r.min,mx=+r.max,v=Math.min(Math.max(+r.value,mn),mx);r.style.setProperty('--p',((v-mn)/(mx-mn)*100)+'%');};
    var last={};
    var calc=function(){
      var emp=get('emp'),hrs=get('hrs'),rate=get('rate'),cut=Math.min(get('cut'),100),dy=days();
      var monthHrs=emp*hrs*dy/12, saved=emp*hrs*dy*cut/100;
      var year=saved*rate, month=year/12, setup=get('setup'), mon=get('month');
      var net=year-setup-12*mon, gain=month-mon;
      o('year',money(year));o('hours',num(saved));o('month',money(month));
      o('fte',usdBox?num(saved/(8*dy),1):(saved/(8*dy)).toFixed(1));
      o('now',num(monthHrs));o('after',num(monthHrs*(1-cut/100)));
      var a=box.querySelector('[data-w="after"]');if(a)a.style.width=Math.max(2,100-cut)+'%';
      var pay=box.querySelector('[data-pay]');
      if(pay){pay.hidden=!(setup||mon);o('net',money(net));
        o('pay',gain<=0?tw('higher','Running cost is higher'):(setup?(usdBox?num(Math.ceil(setup/gain*10)/10,1):(Math.ceil(setup/gain*10)/10))+' '+tw('months','months'):tw('first','From month one')));}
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
    box.addEventListener('change',function(e){if(e.target===curSel)return;calc();});box.addEventListener('input',function(e){if(e.target.matches('[data-k="setup"],[data-k="month"]'))calc();});
    var setCur=function(c,first){
      if(!CUR[c])return;cur=c;var v=CUR[c],k=v[0]/30;
      var r=box.querySelector('.sl-r[data-k="rate"]'),n=box.querySelector('.sl-num[data-k="rate"]');
      if(r){r.min=v[1];r.max=v[2];r.step=v[3];r.value=v[0];fill(r);}
      if(n){n.min=v[1];n.step=v[3];n.value=v[0];}
      box.querySelectorAll('[data-cur-sym]').forEach(function(x){x.textContent=symOf(c);});
      box.querySelectorAll('[data-preset]').forEach(function(b){var p=b.getAttribute('data-p0');if(!p){p=b.dataset.preset;b.setAttribute('data-p0',p);}
        var a=p.split(','),st=v[3];a[2]=String(Math.max(v[1],Math.round(+a[2]*k/st)*st));b.dataset.preset=a.join(',');});
      if(!first){box.querySelectorAll('input[data-k="setup"],input[data-k="month"]').forEach(function(x){x.value='';});clearPreset();
        try{localStorage.setItem('aasvaa-cur',c);}catch(e){}}
      calc();
    };
    if(usdBox&&curSel){curSel.addEventListener('change',function(){setCur(curSel.value);});setCur(cur,true);}
    calc();
    // optional: send the estimate to the team
    var lf=sec.querySelector('[data-lead="roi"]');
    if(lf){lf.addEventListener('submit',function(e){e.preventDefault();
      var em=lf.querySelector('[name=email]'),err=lf.querySelector('.cl-err'),v=em.value.trim();
      if(!okMail(v)){em.setAttribute('aria-invalid','true');err.textContent=tw('err','Please add a valid email so we can reply.');em.focus();return;}
      em.setAttribute('aria-invalid','false');err.textContent='';
      var L=last;
      sendLead({Name:lf.querySelector('[name=name]').value.trim(),Email:v,Business:lf.querySelector('[name=org]').value.trim(),
        Industry:'ROI calculator','Team size':String(L.emp),Goals:'ROI estimate',
        'Est. money a year':money(L.y),'Est. hours a month':String(Math.round(L.saved/12)),
        'All answers':(usdBox?'edition=global, currency='+cur+', ':'')+'people='+L.emp+', hours a day='+L.hrs+', cost an hour='+L.rate+', share saved='+L.cut+'%, working days='+L.days+', set-up='+L.setup+', running a month='+L.mon,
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

  // country or region list in the page's language (global contact form); value is the ISO code
  d.querySelectorAll('select[data-countries]').forEach(function(sel){
    var C='AD AE AF AG AL AM AO AR AT AU AZ BA BB BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DM DO DZ EC EE EG ER ES ET FI FJ FM FR GA GB GD GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KI KM KN KP KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MH MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NR NZ OM PA PE PG PH PK PL PS PT PW PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SM SN SO SR SS ST SV SY SZ TD TG TH TJ TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VN VU WS YE ZA ZM ZW'.split(' ');
    var lang=d.documentElement.lang||'en';
    var nm=function(l){try{var dn=new Intl.DisplayNames([l],{type:'region'});return function(c){try{return dn.of(c)||c;}catch(e){return c;}};}catch(e){return function(c){return c;};}};
    var loc=nm(lang), en=nm('en'), other=sel.querySelector('option[value=OTHER]');
    C.map(function(c){return [c,loc(c)];}).sort(function(a,b){return a[1].localeCompare(b[1],lang);}).forEach(function(r){
      var o=d.createElement('option');o.value=r[0];o.textContent=r[1];o.setAttribute('data-en',en(r[0]));sel.insertBefore(o,other);});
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
      'Growing business (AI Fit Check)':['Start with the free AI Fit Check','Find your first AI workflow.','Take the free AI Fit Check, or tell us what you want to solve and we will suggest the first workflow for Manthaan Desk.','Manthaan Desk'],
      'Partner or SI':['Discuss partnership','Build, sell or deploy Manthaan with us.','Tell us about your clients and the projects you run. We will come back with where Manthaan fits first.','A partnership'],
      'Other':['Book a demo','See Manthaan on your own use case.','Tell us what you want to solve. We will set up a demo around it, or a workshop for government departments.','Not sure yet']
    };
    var EN=(d.documentElement.lang||'en').slice(0,2)==='en';
    var setIntent=function(t){var m=INTENT[t];if(!m)return;
      if(EN&&q('c-k'))q('c-k').textContent=m[0];if(EN&&q('c-h'))q('c-h').textContent=m[1];if(EN&&q('c-l'))q('c-l').textContent=m[2];
      var sel=q('f-demo');if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].value===m[3]){sel.selectedIndex=i;break;}}}};
    if(topic){var r=form.querySelector('input[name=type][value="'+topic.replace(/"/g,'')+'"]'); if(r){r.checked=true;setIntent(r.value);}}
    var prod=new URLSearchParams(location.search).get('product'), ps=q('f-demo');
    if(prod&&ps){for(var pi=0;pi<ps.options.length;pi++){if((ps.options[pi].value||ps.options[pi].text)===prod){ps.selectedIndex=pi;break;}}}
    var cty=function(){var s=q('f-country');if(!s||!s.value)return '';if(s.value==='OTHER')return 'Other';var o=s.options[s.selectedIndex];return s.value+' '+(o.getAttribute('data-en')||o.textContent);};
    form.addEventListener('change',function(e){if(e.target.name==='type')setIntent(e.target.value);});
    var fields=[['f-name','e-name','Please add your name.'],['f-org','e-org','Please add your organisation.'],['f-email','e-email','Please add a valid email.'],['f-msg','e-msg','Tell us briefly what you want to solve.']];
    var check=function(show){var first=null;fields.forEach(function(f){var el=q(f[0]),v=el.value.trim(),ok=v.length>1;
      if(f[0]==='f-email')ok=okMail(v);
      if(show){el.setAttribute('aria-invalid',ok?'false':'true');q(f[1]).textContent=ok?'':(el.getAttribute('data-err')||f[2]);}
      if(!ok&&!first)first=el;});return first;};
    var type=function(){return (form.querySelector('input[name=type]:checked')||{}).value||'';};
    var compose=function(){
      var lines=['Hello Aasvaa team,','',q('f-msg').value.trim(),'','Name: '+q('f-name').value.trim(),'Organisation: '+q('f-org').value.trim()];
      if(type())lines.push('I am from: '+type());
      if(q('f-demo'))lines.push('I would like to see: '+q('f-demo').value);
      if(cty())lines.push('Country: '+cty());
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
          Industry:'Demo request: '+type(),'Suggested product':q('f-demo').value,Goals:q('f-msg').value.trim().slice(0,1500),Country:cty(),Language:d.documentElement.lang||'',hp:q('f-hp').value});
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

// India | Global and language menu: remember the choice; offer the other edition once
(function(){
  var d=document, KEY='aasvaa-site';
  // the cookie tells the server not to send this visitor to their country's edition again (vercel.json geo redirects)
  var ck=function(v){try{d.cookie=KEY+'='+encodeURIComponent(v)+';path=/;max-age=31536000;SameSite=Lax';}catch(e){}};
  var get=function(){try{return localStorage.getItem(KEY);}catch(e){return null;}};
  var set=function(v){try{localStorage.setItem(KEY,v);}catch(e){}ck(v);};
  if(get()&&d.cookie.indexOf(KEY+'=')<0)ck(get());
  d.querySelectorAll('[data-site-pref]').forEach(function(a){a.addEventListener('click',function(){set(a.getAttribute('data-site-pref'));
    var f=d.getElementById('cform');
    if(f&&/\/contact(\.html)?$/.test(a.pathname)){var p=new URLSearchParams(),t=(f.querySelector('input[name=type]:checked')||{}).value,s=d.getElementById('f-demo');
      if(t)p.set('topic',t);if(s&&s.value)p.set('product',s.value);var qs=p.toString();if(qs)a.href=a.pathname+'?'+qs+location.hash;}
  });});
  d.addEventListener('click',function(e){d.querySelectorAll('details.sm[open]').forEach(function(m){if(!m.contains(e.target))m.removeAttribute('open');});});
  d.addEventListener('keydown',function(e){if(e.key==='Escape')d.querySelectorAll('details.sm[open]').forEach(function(m){m.removeAttribute('open');});});
  var menu=d.querySelector('details.sm'); if(!menu||get())return;
  var cur=(menu.querySelector('a[aria-current]')||{}).getAttribute?menu.querySelector('a[aria-current]').getAttribute('data-site-pref'):'';
  var LANGS=['fr','de','it','es','pt','id','ru','ar','zh','ja','ko','th'], tz='',lang=(navigator.language||'').slice(0,2).toLowerCase();
  try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  var inIndia=/^Asia\/(Kolkata|Calcutta)$/.test(tz);
  var want=null;
  if(cur==='india'&&tz&&!inIndia)want=(LANGS.indexOf(lang)>-1?lang:'en');
  else if(cur!=='india'&&inIndia)want='india';
  else if(cur==='en'&&LANGS.indexOf(lang)>-1)want=lang;
  if(!want||want===cur)return;
  var link=menu.querySelector('a[data-site-pref="'+want+'"]'); if(!link)return;
  var T={india:['In India? Our India site has prices in rupees, Manthaan Desk and the free AI Fit Check.','Go to the India site'],
    en:['Visiting from outside India? See Aasvaa Global.','Open the global site'],
    de:['Diese Seite gibt es auch auf Deutsch.','Auf Deutsch lesen'],
    it:['Questa pagina è disponibile anche in italiano.','Leggi in italiano'],
    ar:['هذه الصفحة متاحة أيضًا باللغة العربية.','اقرأ بالعربية'],
    fr:['Cette page existe aussi en français.','Lire en français'],
    es:['Esta página también está disponible en español.','Leer en español'],
    pt:['Esta página também está disponível em português.','Ler em português'],
    zh:['本页面也提供简体中文版本。','阅读中文版'],
    ja:['このページは日本語でもご覧いただけます。','日本語で読む'],
    ru:['Эта страница есть и на русском языке.','Читать на русском'],
    ko:['이 페이지는 한국어로도 볼 수 있습니다.','한국어로 보기'],
    th:['หน้านี้มีภาษาไทยด้วย','อ่านเป็นภาษาไทย'],
    id:['Halaman ini juga tersedia dalam bahasa Indonesia.','Baca dalam bahasa Indonesia']};
  var t=T[want], bar=d.createElement('div');
  bar.className='geo-bar'; bar.setAttribute('role','region'); bar.setAttribute('aria-label','Site suggestion');
  if(want!=='india'&&want!=='en'){bar.setAttribute('lang',want==='zh'?'zh-Hans':want);if(want==='ar')bar.setAttribute('dir','rtl');}
  var p=d.createElement('p'); p.textContent=t[0];
  var a=d.createElement('a'); a.className='btn btn-y'; a.href=link.getAttribute('href'); a.textContent=t[1];
  a.addEventListener('click',function(){set(want);});
  var x=d.createElement('button'); x.type='button'; x.setAttribute('aria-label','Close'); x.textContent='×';
  x.addEventListener('click',function(){set(cur||'stay');bar.remove();});
  bar.appendChild(p);bar.appendChild(a);bar.appendChild(x);d.body.appendChild(bar);
})();
/* global edition: working hours compared with Jaipur, and the Factory OS sample approval. Without this file both show their plain text. */
(function(){
  var d=document,lang=d.documentElement.lang||'en';
  d.querySelectorAll('[data-clock]').forEach(function(ck){
    var tz='',IST=330,q=function(k){return ck.querySelector('[data-ck="'+k+'"]');};
    var off=function(z){var now=new Date();if(!z)return -now.getTimezoneOffset();
      try{var p=new Intl.DateTimeFormat('en-US',{timeZone:z,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(now);
        var g=function(t){var x=p.filter(function(y){return y.type===t;})[0];return x?+x.value:0;};
        return Math.round((Date.UTC(g('year'),g('month')-1,g('day'),g('hour')%24,g('minute'))-Math.floor(now.getTime()/60000)*60000)/60000);}catch(e){return -now.getTimezoneOffset();}};
    var fmt=function(z){try{return new Intl.DateTimeFormat(lang,z?{hour:'numeric',minute:'2-digit',timeZone:z}:{hour:'numeric',minute:'2-digit'}).format(new Date());}catch(e){return '';}};
    var seg=function(bar,a,b,cls){var e=d.createElement('em');if(cls)e.className=cls;e.style.left=(a/1440*100)+'%';e.style.width=((b-a)/1440*100)+'%';bar.appendChild(e);};
    var draw=function(){
      var o=off(tz),s=((9*60-(IST-o))%1440+1440)%1440,ours=s+540>1440?[[s,1440],[0,s+540-1440]]:[[s,s+540]],ov=0;
      var yb=ck.querySelector('[data-ck-bar=you]'),ob=ck.querySelector('[data-ck-bar=us]');
      [yb,ob].forEach(function(b){[].slice.call(b.querySelectorAll('em')).forEach(function(e){e.remove();});});
      seg(yb,540,1080);ours.forEach(function(r){seg(ob,r[0],r[1]);var a=Math.max(r[0],540),b=Math.min(r[1],1080);if(b>a){ov+=b-a;seg(ob,a,b,'ov');}});
      q('you').textContent=fmt(tz);q('us').textContent=fmt('Asia/Kolkata');
      var h=Math.round(ov/30)/2,sum=q('sum');
      sum.textContent=h>=1?(ck.getAttribute('data-t-shared')||'{n}').replace('{n}',h.toLocaleString(lang)):(ck.getAttribute('data-t-none')||'');
    };
    ck.querySelectorAll('[data-tz]').forEach(function(b){b.addEventListener('click',function(){
      tz=b.getAttribute('data-tz');ck.querySelectorAll('[data-tz]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});
      var lab=ck.querySelector('[data-ck-lab]');if(lab)lab.textContent=b.textContent;draw();});});
    draw();setInterval(function(){if(!d.hidden)draw();},30000);
  });
  d.querySelectorAll('[data-fix]').forEach(function(f){
    var b=f.querySelector('[data-fix-btn]'),m=f.querySelector('[data-fix-msg]'),li=f.querySelector('[data-fix-step]');if(!b)return;
    b.hidden=false;b.addEventListener('click',function(){m.textContent=b.getAttribute('data-t-done')||'';li.classList.remove('wait');li.classList.add('done','just');b.remove();m.setAttribute('role','status');});
  });
})();
