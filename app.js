/* ===== G — creative OS PWA — fully working spaces (client-side) ===== */
(function () {
  'use strict';
  var os = document.getElementById('os');
  var STORE = 'goo.v1';
  function $(id){ return document.getElementById(id); }
  function load(){ try{ return JSON.parse(localStorage.getItem(STORE))||{}; }catch(e){ return {}; } }
  function save(s){ try{ localStorage.setItem(STORE, JSON.stringify(s)); }catch(e){} }
  var state = load();
  state.data = state.data || {}; // per-room saved data

  function persist(){ save(state); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  /* ---------- theme ---------- */
  function setFont(f, silent){ os.style.setProperty('--display',"'"+f+"'"); var s=$('fontsel'); if(s) s.value=f; if(!silent){ state.font=f; persist(); } }
  function setAccent(c, silent){ os.style.setProperty('--accent',c); var d=document.querySelectorAll('.dot'); for(var i=0;i<d.length;i++) d[i].classList.toggle('on', d[i].dataset.c===c); if(!silent){ state.accent=c; persist(); } }
  if(state.font) setFont(state.font,true);
  if(state.accent) setAccent(state.accent,true);
  if(state.text){ Object.keys(state.text).forEach(function(k){ var el=document.querySelector('[data-key="'+k+'"]'); if(el) el.innerHTML=state.text[k]; }); }
  $('fontsel').addEventListener('change', function(){ setFont(this.value); });
  $('dots').addEventListener('click', function(e){ var d=e.target.closest('.dot'); if(d) setAccent(d.dataset.c); });

  /* ---------- edit mode ---------- */
  var editing=false, editBtn=$('editBtn');
  editBtn.addEventListener('click', function(){
    editing=!editing; os.classList.toggle('editing',editing);
    var eds=document.querySelectorAll('[data-edit]'); for(var i=0;i<eds.length;i++) eds[i].contentEditable=editing;
    editBtn.classList.toggle('on',editing); $('editTxt').textContent=editing?'Done':'Edit';
    if(editing){ var h=os.querySelector('.hero h1'); if(h) h.focus(); }
    else{ state.text=state.text||{}; var k=document.querySelectorAll('[data-key]'); for(var j=0;j<k.length;j++) state.text[k[j].dataset.key]=k[j].innerHTML; persist(); toast('Saved on this device'); }
  });

  /* ---------- toast ---------- */
  var toastEl=$('toast'), toastT;
  function toast(m){ toastEl.textContent=m; toastEl.hidden=false; clearTimeout(toastT); toastT=setTimeout(function(){toastEl.hidden=true;},1800); }

  /* ---------- generator vocab ---------- */
  var W={
    adj:['Pocket','Tiny','Glow','Dreamy','Daily','Hype','Mini','Soft','Bright','Lucky','Cosmic','Velvet'],
    noun:['Drop','Club','Era','Moment','Crush','Wave','Fix','Pick','Edit','Kit','Society','Lab'],
    hooks:['Not a want. A need.','The one your FYP keeps showing you.','Cheap thrill, big feeling.','Add to cart energy.','It\u2019s giving main character.','Small price. Loud flex.','Sold out is a vibe.','Your sign to treat yourself.','Built to be screenshotted.','The glow-up nobody saw coming.','Trust us, you\u2019ll keep it.','Tiny haul, huge serotonin.','Main feed material.','Cheaper than therapy.'],
    capStart:['POV:','No bc','Running, not walking, to','Obsessed isn\u2019t the word for','This is your sign to grab','Tell me why I need'],
    capEnd:['\u2014 link in bio \u2728','\u2014 before it\u2019s gone fr','\u2014 out now, go go go','\u2014 tag who needs this','\u2014 restock alert on rn'],
    palettes:[['#FF4D9D','#FFD23F','#FFF6E9'],['#2D6BFF','#9BE015','#FFFFFF'],['#9B6BFF','#2FD7C2','#FFF6E9'],['#FF6B2C','#FF4D9D','#9BE015'],['#C0C0C0','#9B6BFF','#A9D6FF']],
    palNames:['sun-bleached coral','electric pop','lavender haze','tangerine punch','Y2K chrome'],
    type:['Chunky rounded display + playful sticker captions','Bold condensed type over glossy shots','Soft bubbly headlines + hand-drawn doodles','Retro groovy script + clean grotesk'],
    shot:['Float against a flat color block, hard outline, faux shadow','Hand holding product mid-air with confetti','Flat-lay on textured pastel + scattered stickers','Macro close-up with droplets & glossy highlight'],
    lessons:['Hooks that stop the scroll','Pricing a drop so it feels like a steal','Shooting product on a $0 budget','Writing captions people screenshot','Building hype before a launch','Color combos that pop on feed']
  };
  function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
  function tc(s){ return String(s).replace(/\b\w/g,function(c){return c.toUpperCase();}); }
  function genConcept(input){
    var core=(input||'').split(/,|\./)[0].trim(), kw=core.split(' ').slice(-1)[0]||'thing';
    var name=Math.random()>0.5?(pick(W.adj)+' '+tc(kw)):(tc(kw)+' '+pick(W.noun));
    var heads=[],u={}; while(heads.length<3){var h=pick(W.hooks); if(!u[h]){u[h]=1;heads.push(h);}}
    var cap=pick(W.capStart)+' '+(core||'this')+' '+pick(W.capEnd);
    var pi=Math.floor(Math.random()*W.palettes.length);
    return {name:name,heads:heads,cap:cap,palette:W.palettes[pi],palName:W.palNames[pi],type:pick(W.type),shot:pick(W.shot)};
  }

  /* ---------- home AI bar ---------- */
  function renderHomeResult(input){
    var r=genConcept(input), box=$('aiResult'), h='';
    h+='<h4>Drop name</h4><div class="drop-name">'+esc(r.name)+'</div>';
    h+='<h4>Headlines</h4><ul>';
    r.heads.forEach(function(x){ h+='<li><span>'+esc(x)+'</span><button class="cp" data-copy="'+esc(x)+'" aria-label="Copy"><i class="ti ti-copy"></i></button></li>'; });
    h+='</ul>';
    h+='<h4>Caption</h4><div class="cap">'+esc(r.cap)+' <button class="cp" data-copy="'+esc(r.cap)+'" aria-label="Copy" style="margin-left:6px"><i class="ti ti-copy"></i></button></div>';
    h+='<h4>Design direction</h4><div class="look"><b>'+esc(r.palName)+'</b> \u00b7 '+esc(r.type)+'. '+esc(r.shot)+'.</div>';
    box.innerHTML=h; box.hidden=false; box.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  var aiIn=$('aiIn');
  $('aiSend').addEventListener('click', function(){ renderHomeResult(aiIn.value.trim()||'a cheap viral gen-z product'); });
  aiIn.addEventListener('keydown', function(e){ if(e.key==='Enter') renderHomeResult(aiIn.value.trim()||'a cheap viral gen-z product'); });
  var chips=document.querySelectorAll('.ai-chip');
  for(var ci=0;ci<chips.length;ci++){ (function(c){ c.addEventListener('click',function(){ aiIn.value=c.textContent; renderHomeResult(c.textContent); }); })(chips[ci]); }
  $('aiResult').addEventListener('click', function(e){ var b=e.target.closest('[data-copy]'); if(!b) return; if(navigator.clipboard) navigator.clipboard.writeText(b.getAttribute('data-copy')); toast('Copied'); });

  /* =========================================================
     ROOMS — each returns interactive HTML + a mount() function
     ========================================================= */
  var modalWrap=$('modalWrap'), modalBody=$('modalBody');
  function dget(room,def){ return state.data[room]!==undefined?state.data[room]:def; }
  function dset(room,val){ state.data[room]=val; persist(); }

  var ROOMS = {

    'Idea Pop': { icon:'ti-bulb', blurb:'Brainstorm drops, hooks and viral concepts. Type a product or trend and generate a batch.',
      render:function(){ return ''+
        '<div class="rm-row"><input class="rm-input" id="ip-in" placeholder="Type a product or trend, e.g. claw clips"><button class="rm-btn" id="ip-go"><i class="ti ti-bolt"></i> Generate 6</button></div>'+
        '<div class="rm-list" id="ip-out"></div>';
      },
      mount:function(){
        var out=$('ip-out'), inp=$('ip-in');
        function run(){
          var seed=inp.value.trim()||'viral gen-z product'; var html='';
          for(var i=0;i<6;i++){ var c=genConcept(seed); html+='<div class="idea"><div class="idea-name">'+esc(c.name)+'</div><div class="idea-hook">'+esc(c.heads[0])+'</div><button class="cp" data-copy="'+esc(c.name+' — '+c.heads[0])+'"><i class="ti ti-copy"></i></button></div>'; }
          out.innerHTML=html;
        }
        $('ip-go').addEventListener('click',run); inp.addEventListener('keydown',function(e){if(e.key==='Enter')run();});
        run();
        out.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(b){if(navigator.clipboard)navigator.clipboard.writeText(b.getAttribute('data-copy'));toast('Copied');}});
      }
    },

    'Copy Desk': { icon:'ti-pencil', blurb:'Write, rewrite and polish copy. Generate options, edit any line, copy what you love. Saves automatically.',
      render:function(){
        var saved=dget('Copy Desk',{tag:'',heads:[],cap:''});
        return ''+
        '<div class="rm-row"><input class="rm-input" id="cd-in" placeholder="What are you selling?"><button class="rm-btn" id="cd-go"><i class="ti ti-sparkles"></i> Draft</button></div>'+
        '<div class="cd-field"><label>Tagline</label><div class="editable" id="cd-tag" contenteditable="true">'+esc(saved.tag||'')+'</div></div>'+
        '<div class="cd-field"><label>Headlines</label><div id="cd-heads"></div></div>'+
        '<div class="cd-field"><label>Caption <span id="cd-count" class="count"></span></label><div class="editable cap-ed" id="cd-cap" contenteditable="true">'+esc(saved.cap||'')+'</div></div>'+
        '<button class="rm-cta" id="cd-save"><i class="ti ti-device-floppy"></i> Save to device</button>';
      },
      mount:function(){
        var saved=dget('Copy Desk',{tag:'',heads:[],cap:''});
        var headsBox=$('cd-heads');
        function renderHeads(arr){ headsBox.innerHTML=arr.map(function(h){return '<div class="line"><div class="editable" contenteditable="true">'+esc(h)+'</div><button class="cp" data-copy="'+esc(h)+'"><i class="ti ti-copy"></i></button></div>';}).join(''); }
        renderHeads(saved.heads&&saved.heads.length?saved.heads:['']);
        function count(){ var n=$('cd-cap').innerText.length; $('cd-count').textContent=n+' chars'; $('cd-count').classList.toggle('over',n>220); }
        $('cd-cap').addEventListener('input',count); count();
        $('cd-go').addEventListener('click',function(){
          var c=genConcept($('cd-in').value.trim()||'this product');
          $('cd-tag').textContent=c.name+' — '+pick(W.hooks);
          renderHeads(c.heads); $('cd-cap').textContent=c.cap; count();
        });
        headsBox.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(b){if(navigator.clipboard)navigator.clipboard.writeText(b.getAttribute('data-copy'));toast('Copied');}});
        $('cd-save').addEventListener('click',function(){
          var heads=[].map.call(headsBox.querySelectorAll('.editable'),function(e){return e.innerText;});
          dset('Copy Desk',{tag:$('cd-tag').innerText,heads:heads,cap:$('cd-cap').innerText}); toast('Saved on this device');
        });
      }
    },

    'Design Lab': { icon:'ti-palette', blurb:'Turn a product into a visual direction — palette, type and a hero-shot recipe. Click a swatch to copy its hex.',
      render:function(){ return ''+
        '<div class="rm-row"><input class="rm-input" id="dl-in" placeholder="Describe the product / vibe"><button class="rm-btn" id="dl-go"><i class="ti ti-color-swatch"></i> Generate look</button></div>'+
        '<div id="dl-out"></div>';
      },
      mount:function(){
        function run(){ var c=genConcept($('dl-in').value.trim()||'pastel product');
          var sw=c.palette.map(function(h){return '<button class="swatch-chip" data-copy="'+h+'" style="background:'+h+'"><span>'+h+'</span></button>';}).join('');
          $('dl-out').innerHTML='<div class="dl-card"><div class="dl-pal-name">'+esc(c.palName)+'</div><div class="swatches">'+sw+'</div>'+
            '<div class="dl-meta"><b>Type:</b> '+esc(c.type)+'</div><div class="dl-meta"><b>Hero shot:</b> '+esc(c.shot)+'</div></div>';
        }
        $('dl-go').addEventListener('click',run); run();
        $('dl-out').addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(b){if(navigator.clipboard)navigator.clipboard.writeText(b.getAttribute('data-copy'));toast('Copied '+b.getAttribute('data-copy'));}});
      }
    },

    'SKU Stories': { icon:'ti-package', blurb:'Add your products, give each a tiny selling story, and keep them organized. Everything saves on device.',
      render:function(){ return ''+
        '<div class="rm-row"><input class="rm-input" id="sk-name" placeholder="Product name"><input class="rm-input" id="sk-price" placeholder="$" style="max-width:90px"><button class="rm-btn" id="sk-add"><i class="ti ti-plus"></i></button></div>'+
        '<div class="rm-list" id="sk-list"></div>';
      },
      mount:function(){
        var list=dget('SKU Stories',[]);
        function story(n){ return pick(['The one everyone asks about.','Quietly your new favorite.','Small but mighty.','The repeat-buy.','Carts love this one.'])+' '+n+' '+pick(['sells itself.','steals the show.','is the move.']); }
        function draw(){
          $('sk-list').innerHTML = list.length? list.map(function(s,i){
            return '<div class="sku"><div class="sku-top"><b>'+esc(s.name)+'</b><span class="sku-price">'+esc(s.price||'')+'</span><button class="sku-x" data-i="'+i+'"><i class="ti ti-x"></i></button></div><div class="sku-story">'+esc(s.story)+'</div></div>';
          }).join('') : '<div class="rm-empty">No products yet — add one above.</div>';
        }
        draw();
        $('sk-add').addEventListener('click',function(){
          var n=$('sk-name').value.trim(); if(!n) return;
          list.push({name:n,price:$('sk-price').value.trim(),story:story(n)});
          dset('SKU Stories',list); $('sk-name').value='';$('sk-price').value=''; draw();
        });
        $('sk-list').addEventListener('click',function(e){var x=e.target.closest('[data-i]');if(x){list.splice(+x.dataset.i,1);dset('SKU Stories',list);draw();}});
      }
    },

    'Wireframe': { icon:'ti-layout-2', blurb:'Stack landing-page sections, reorder them, and preview the flow. Add blocks, drag with the arrows.',
      render:function(){ return ''+
        '<div class="wf-palette" id="wf-pal">'+
          ['Hero','Product grid','Big quote','Feature row','Email signup','Footer CTA'].map(function(b){return '<button class="wf-add" data-block="'+b+'">+ '+b+'</button>';}).join('')+
        '</div><div class="wf-canvas" id="wf-canvas"></div>';
      },
      mount:function(){
        var blocks=dget('Wireframe',['Hero','Product grid','Footer CTA']);
        var ICON={'Hero':'ti-photo','Product grid':'ti-grid-dots','Big quote':'ti-quote','Feature row':'ti-layout-columns','Email signup':'ti-mail','Footer CTA':'ti-rocket'};
        function draw(){
          $('wf-canvas').innerHTML=blocks.length?blocks.map(function(b,i){
            return '<div class="wf-block"><span class="wf-ic"><i class="ti '+(ICON[b]||'ti-square')+'"></i></span><span class="wf-name">'+esc(b)+'</span>'+
              '<span class="wf-ctrls"><button data-up="'+i+'" '+(i===0?'disabled':'')+'><i class="ti ti-chevron-up"></i></button>'+
              '<button data-down="'+i+'" '+(i===blocks.length-1?'disabled':'')+'><i class="ti ti-chevron-down"></i></button>'+
              '<button data-del="'+i+'"><i class="ti ti-x"></i></button></span></div>';
          }).join(''):'<div class="rm-empty">Add a section to start your page.</div>';
          dset('Wireframe',blocks);
        }
        draw();
        $('wf-pal').addEventListener('click',function(e){var b=e.target.closest('[data-block]');if(b){blocks.push(b.dataset.block);draw();}});
        $('wf-canvas').addEventListener('click',function(e){
          var u=e.target.closest('[data-up]'),d=e.target.closest('[data-down]'),x=e.target.closest('[data-del]');
          if(u){var i=+u.dataset.up;var t=blocks[i-1];blocks[i-1]=blocks[i];blocks[i]=t;draw();}
          else if(d){var j=+d.dataset.down;var t2=blocks[j+1];blocks[j+1]=blocks[j];blocks[j]=t2;draw();}
          else if(x){blocks.splice(+x.dataset.del,1);draw();}
        });
      }
    },

    'Launch Pad': { icon:'ti-rocket', blurb:'A launch checklist with approvals. Tick tasks off — progress saves automatically.',
      render:function(){ return '<div class="lp-prog"><div class="lp-bar" id="lp-bar"></div></div><div id="lp-list"></div>'+
        '<div class="rm-row" style="margin-top:10px"><input class="rm-input" id="lp-in" placeholder="Add a launch task"><button class="rm-btn" id="lp-add"><i class="ti ti-plus"></i></button></div>';
      },
      mount:function(){
        var tasks=dget('Launch Pad',[{t:'Lock the product & price',d:true},{t:'Write & approve copy',d:false},{t:'Shoot / design creative',d:false},{t:'Build landing page',d:false},{t:'Schedule teaser posts',d:false},{t:'Go live \u{1F680}',d:false}]);
        function draw(){
          $('lp-list').innerHTML=tasks.map(function(t,i){return '<label class="lp-task"><input type="checkbox" data-i="'+i+'" '+(t.d?'checked':'')+'><span class="'+(t.d?'done':'')+'">'+esc(t.t)+'</span></label>';}).join('');
          var done=tasks.filter(function(t){return t.d;}).length; $('lp-bar').style.width=Math.round(done/tasks.length*100)+'%';
          dset('Launch Pad',tasks);
        }
        draw();
        $('lp-list').addEventListener('change',function(e){var c=e.target.closest('[data-i]');if(c){tasks[+c.dataset.i].d=c.checked;draw();}});
        $('lp-add').addEventListener('click',function(){var v=$('lp-in').value.trim();if(v){tasks.push({t:v,d:false});$('lp-in').value='';draw();}});
      }
    },

    'Academy': { icon:'ti-school', blurb:'Bite-size lessons. Mark them complete to track your streak — saved on device.',
      render:function(){ return '<div class="ac-prog" id="ac-prog"></div><div class="rm-list" id="ac-list"></div>'; },
      mount:function(){
        var done=dget('Academy',{});
        function draw(){
          $('ac-list').innerHTML=W.lessons.map(function(l,i){var c=!!done[i];
            return '<div class="lesson"><span class="les-ic"><i class="ti '+(c?'ti-circle-check':'ti-player-play')+'"></i></span><span class="les-t">'+esc(l)+'</span><button class="les-btn" data-i="'+i+'">'+(c?'Done':'Start')+'</button></div>';
          }).join('');
          var n=Object.keys(done).filter(function(k){return done[k];}).length;
          $('ac-prog').innerHTML='<b>'+n+'/'+W.lessons.length+'</b> lessons complete';
        }
        draw();
        $('ac-list').addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(b){var i=b.dataset.i;done[i]=!done[i];dset('Academy',done);draw();}});
      }
    },

    'Auto Flows': { icon:'ti-bolt', blurb:'Chain steps into an automation. Add, reorder and remove steps to design your flow.',
      render:function(){ return '<div class="wf-palette" id="af-pal">'+
          ['Draft copy','AI design','Team review','Approve','Schedule','Launch','Notify team'].map(function(b){return '<button class="wf-add" data-step="'+b+'">+ '+b+'</button>';}).join('')+
        '</div><div class="af-flow" id="af-flow"></div>';
      },
      mount:function(){
        var steps=dget('Auto Flows',['Draft copy','AI design','Approve','Launch']);
        function draw(){
          $('af-flow').innerHTML=steps.length?steps.map(function(s,i){
            return (i?'<span class="af-arrow"><i class="ti ti-arrow-down"></i></span>':'')+'<div class="af-step"><span>'+esc(s)+'</span><span class="wf-ctrls"><button data-up="'+i+'" '+(i===0?'disabled':'')+'><i class="ti ti-chevron-up"></i></button><button data-del="'+i+'"><i class="ti ti-x"></i></button></span></div>';
          }).join(''):'<div class="rm-empty">Add steps to build a flow.</div>';
          dset('Auto Flows',steps);
        }
        draw();
        $('af-pal').addEventListener('click',function(e){var b=e.target.closest('[data-step]');if(b){steps.push(b.dataset.step);draw();}});
        $('af-flow').addEventListener('click',function(e){var u=e.target.closest('[data-up]'),x=e.target.closest('[data-del]');if(u){var i=+u.dataset.up;var t=steps[i-1];steps[i-1]=steps[i];steps[i]=t;draw();}else if(x){steps.splice(+x.dataset.del,1);draw();}});
      }
    },

    'Swipe Vault': { icon:'ti-bookmark', blurb:'Save copy, ideas and references you want to keep. Your personal stash — saved on device.',
      render:function(){ return '<div class="rm-row"><input class="rm-input" id="sv-in" placeholder="Paste a line, idea or link to save"><button class="rm-btn" id="sv-add"><i class="ti ti-bookmark"></i></button></div><div class="rm-list" id="sv-list"></div>'; },
      mount:function(){
        var items=dget('Swipe Vault',[]);
        function draw(){ $('sv-list').innerHTML=items.length?items.map(function(s,i){return '<div class="swipe"><span>'+esc(s)+'</span><span class="swipe-acts"><button class="cp" data-copy="'+esc(s)+'"><i class="ti ti-copy"></i></button><button class="sku-x" data-i="'+i+'"><i class="ti ti-x"></i></button></span></div>';}).join(''):'<div class="rm-empty">Nothing saved yet.</div>'; }
        draw();
        $('sv-add').addEventListener('click',function(){var v=$('sv-in').value.trim();if(v){items.unshift(v);dset('Swipe Vault',items);$('sv-in').value='';draw();}});
        $('sv-list').addEventListener('click',function(e){var c=e.target.closest('[data-copy]'),x=e.target.closest('[data-i]');if(c){if(navigator.clipboard)navigator.clipboard.writeText(c.getAttribute('data-copy'));toast('Copied');}else if(x){items.splice(+x.dataset.i,1);dset('Swipe Vault',items);draw();}});
      }
    }
  };

  /* ---------- open/close room ---------- */
  function openRoom(name){
    var r=ROOMS[name]; if(!r){ toast('Opening '+name+'\u2026'); return; }
    $('modalIco').innerHTML='<i class="ti '+r.icon+'"></i>';
    $('modalTitle').textContent=name;
    $('modalBlurb').textContent=r.blurb;
    modalBody.innerHTML='<div class="rm-tool">'+r.render()+'</div>';
    modalWrap.hidden=false; document.body.style.overflow='hidden';
    if(r.mount) try{ r.mount(); }catch(e){ console.error(e); }
  }
  function closeRoom(){ modalWrap.hidden=true; document.body.style.overflow=''; }
  $('modalX').addEventListener('click',closeRoom);
  modalWrap.addEventListener('click',function(e){ if(e.target===modalWrap) closeRoom(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeRoom(); });

  var roomEls=document.querySelectorAll('[data-room]');
  for(var ri=0;ri<roomEls.length;ri++){ (function(el){ el.addEventListener('click',function(ev){ if(editing) return; ev.preventDefault(); openRoom(el.getAttribute('data-room')); }); })(roomEls[ri]); }
  $('tourBtn').addEventListener('click',function(){ if(!editing) openRoom('Idea Pop'); });

  /* ---------- install ---------- */
  var deferred=null, installBar=$('install'), installLabel=installBar.querySelector('span'), installBtn=$('installBtn');
  function isStandalone(){ return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone===true; }
  function isiOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream; }
  window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); deferred=e; if(!localStorage.getItem('goo.installDismissed')&&!isStandalone()){ installLabel.textContent='Add G to your home screen'; installBtn.style.display=''; installBar.hidden=false; } });
  installBtn.addEventListener('click',function(){ if(deferred){ deferred.prompt(); deferred.userChoice.then(function(){ deferred=null; installBar.hidden=true; }); } });
  $('installX').addEventListener('click',function(){ installBar.hidden=true; localStorage.setItem('goo.installDismissed','1'); });
  window.addEventListener('appinstalled',function(){ installBar.hidden=true; toast('Installed \u2014 find G on your home screen'); });
  if(isiOS()&&!isStandalone()&&!localStorage.getItem('goo.installDismissed')){ installLabel.textContent='Install: tap Share, then \u201CAdd to Home Screen\u201D'; installBtn.style.display='none'; installBar.hidden=false; }

  /* ---------- service worker ---------- */
  if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){ window.addEventListener('load',function(){ navigator.serviceWorker.register('./sw.js').catch(function(){}); }); }
})();
