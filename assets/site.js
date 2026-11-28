/* ToolNest shared helpers — loaded on every page as window.TN */
(function(){
  'use strict';
  function resolveEl(elOrId){
    return typeof elOrId === 'string' ? document.getElementById(elOrId) : elOrId;
  }
  /* Don't show validation errors until the user has interacted with the page —
     tool pages run their calc() on load, and we don't want a red error banner
     greeting the user before they've typed anything. */
  var _touched = false;
  function _markTouched(){ _touched = true; }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('input', _markTouched, { capture: true, passive: true });
    document.addEventListener('change', _markTouched, { capture: true, passive: true });
    document.addEventListener('click', _markTouched, { capture: true, passive: true });
  }
  const TN = {
    el: function(id){ return document.getElementById(id); },
    qs: function(sel, root){ return (root||document).querySelector(sel); },
    qsa: function(sel, root){ return Array.prototype.slice.call((root||document).querySelectorAll(sel)); },
    on: function(elOrId, evt, fn){
      const el = resolveEl(elOrId);
      if(el) el.addEventListener(evt, fn);
      return el;
    },
    show: function(elOrId){ const el = resolveEl(elOrId); if(el) el.classList.remove('hidden'); },
    hide: function(elOrId){ const el = resolveEl(elOrId); if(el) el.classList.add('hidden'); },
    setErr: function(elOrId, msg){
      if(!_touched) return; /* suppress pre-interaction errors on initial load */
      const el = resolveEl(elOrId);
      if(!el) return;
      el.textContent = msg;
      el.classList.add('show');
    },
    clearErr: function(elOrId){
      const el = resolveEl(elOrId);
      if(!el) return;
      el.textContent = '';
      el.classList.remove('show');
    },
    copy: function(text){
      if(navigator.clipboard && navigator.clipboard.writeText){
        return navigator.clipboard.writeText(text).then(function(){return true;}).catch(function(){return fallback();});
      }
      return Promise.resolve(fallback());
      function fallback(){
        try{
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
          document.body.appendChild(ta); ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          return ok;
        }catch(e){ return false; }
      }
    },
    download: function(blob, filename){
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename || 'download';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);
    },
    downloadText: function(text, filename, mime){
      TN.download(new Blob([text], {type: mime || 'text/plain;charset=utf-8'}), filename);
    },
    readAsDataURL: function(file){
      return new Promise(function(res, rej){
        const r = new FileReader();
        r.onload = function(){ res(r.result); };
        r.onerror = function(){ rej(r.error); };
        r.readAsDataURL(file);
      });
    },
    readAsArrayBuffer: function(file){
      return new Promise(function(res, rej){
        const r = new FileReader();
        r.onload = function(){ res(r.result); };
        r.onerror = function(){ rej(r.error); };
        r.readAsArrayBuffer(file);
      });
    },
    loadImage: function(src){
      return new Promise(function(res, rej){
        const img = new Image();
        img.onload = function(){ res(img); };
        img.onerror = function(){ rej(new Error('Could not load image')); };
        img.src = src;
      });
    },
    fmtBytes: function(n){
      if(!n && n !== 0) return '—';
      const u = ['B','KB','MB','GB'];
      let i = 0;
      while(n >= 1024 && i < u.length-1){ n /= 1024; i++; }
      return n.toFixed(n < 10 && i > 0 ? 1 : 0) + ' ' + u[i];
    },
    debounce: function(fn, ms){
      let t;
      return function(){ clearTimeout(t); const a=arguments, s=this; t=setTimeout(function(){ fn.apply(s,a); }, ms||300); };
    },
    esc: function(s){
      return String(s==null?'':s).replace(/[&<>"']/g, function(c){
        return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
      });
    }
  };
  window.TN = TN;

  /* ---------- hamburger menu ---------- */
  (function(){
    var btn = document.getElementById('menuBtn');
    var panel = document.getElementById('menuPanel');
    if(!btn || !panel) return;
    function close(){
      panel.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Open menu');
    }
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      var willOpen = !panel.classList.contains('open');
      if(willOpen){
        panel.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        btn.setAttribute('aria-label', 'Close menu');
      }else{
        close();
      }
    });
    document.addEventListener('click', function(e){
      if(panel.classList.contains('open') && !panel.contains(e.target)) close();
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape') close();
    });
    panel.addEventListener('click', function(e){
      if(e.target.closest('a')) close();
    });
  })();

  /* ---------- favorites + recently used (localStorage) ---------- */
  function lsGet(key, dflt){
    try{ var v = JSON.parse(localStorage.getItem(key) || 'null'); return v == null ? dflt : v; }catch(e){ return dflt; }
  }
  function lsSet(key, v){ try{ localStorage.setItem(key, JSON.stringify(v)); }catch(e){} }
  function favs(){ return lsGet('tn-favs', []); }
  function isFav(slug){ return favs().indexOf(slug) !== -1; }
  function toggleFav(slug){
    var f = favs(); var i = f.indexOf(slug);
    if(i === -1) f.push(slug); else f.splice(i, 1);
    lsSet('tn-favs', f);
    return i === -1;
  }
  function currentSlug(){
    var m = location.pathname.match(/\/tools\/([a-z0-9-]+)\//);
    return m ? m[1] : null;
  }
  function paintStars(){
    var f = favs();
    TN.qsa('.fav-btn').forEach(function(b){
      var on = f.indexOf(b.getAttribute('data-slug')) !== -1;
      b.classList.toggle('faved', on);
      b.textContent = on ? '★' : '☆';
      b.setAttribute('aria-label', on ? 'Remove from favorites' : 'Add to favorites');
    });
    TN.qsa('.fav-toggle').forEach(function(b){
      var slug = b.getAttribute('data-slug') || currentSlug();
      var on = slug && f.indexOf(slug) !== -1;
      b.classList.toggle('faved', !!on);
      b.innerHTML = (on ? '★' : '☆') + (on ? ' Saved to favorites' : ' Add to favorites');
    });
  }
  /* star buttons on tool cards (event delegation — cards are links, so stop navigation) */
  document.addEventListener('click', function(e){
    var star = e.target.closest ? e.target.closest('.fav-btn') : null;
    if(star){
      e.preventDefault(); e.stopPropagation();
      toggleFav(star.getAttribute('data-slug'));
      paintStars();
      document.dispatchEvent(new CustomEvent('tn-favs-changed'));
      return;
    }
    var tog = e.target.closest ? e.target.closest('.fav-toggle') : null;
    if(tog){
      var slug = tog.getAttribute('data-slug') || currentSlug();
      if(slug){ toggleFav(slug); paintStars(); document.dispatchEvent(new CustomEvent('tn-favs-changed')); }
    }
  });
  /* record this tool in Recently Used */
  (function(){
    var slug = currentSlug();
    if(!slug) return;
    var r = lsGet('tn-recent', []).filter(function(s){ return s !== slug; });
    r.unshift(slug);
    lsSet('tn-recent', r.slice(0, 8));
  })();
  window.TN.favs = favs;
  window.TN.isFav = isFav;
  window.TN.toggleFav = toggleFav;
  window.TN.recent = function(){ return lsGet('tn-recent', []); };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paintStars);
  else paintStars();

  /* ---------- animations: position-aware scroll reveal + stat counters ----------
     Reveal fires per element when its top crosses ~95% of the viewport
     (IntersectionObserver rootMargin trims the bottom 5%) — never a
     global reveal-all. If anything here fails, the safety timer in the
     page <head> removes html.anim so content can never stay hidden. */
  (function(){
    document.documentElement.classList.add('anim');
    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var rvEls = TN.qsa('.rv');
    function reveal(el){
      el.classList.add('in');
      /* after the reveal transition, drop .rv so base hover transitions
         and delays are fully back in charge */
      setTimeout(function(){ el.classList.remove('rv'); }, 1000);
    }
    if(reduced || !('IntersectionObserver' in window)){
      rvEls.forEach(reveal);
    }else{
      /* stagger by index within each parent group (cards in a grid) */
      var counts = new Map();
      rvEls.forEach(function(el){
        var p = el.parentElement;
        if(!p) return;
        var i = counts.get(p) || 0;
        counts.set(p, i + 1);
        el.style.setProperty('--rvd', Math.min(i, 8) * 60 + 'ms');
      });
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(en.isIntersecting){ reveal(en.target); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -5% 0px', threshold: 0 });
      rvEls.forEach(function(el){ io.observe(el); });
      /* cards rendered later (search / favorites / recent grids) */
      if('MutationObserver' in window && document.body){
        var mo = new MutationObserver(function(muts){
          muts.forEach(function(m){
            Array.prototype.forEach.call(m.addedNodes, function(n){
              if(n.nodeType !== 1) return;
              var list = [];
              if(n.classList && n.classList.contains('rv')) list.push(n);
              if(n.querySelectorAll) list = list.concat(TN.qsa('.rv', n));
              list.forEach(function(el){ if(!el.classList.contains('in')) io.observe(el); });
            });
          });
        });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    }
    window.__tnAnim = true;

    /* animated hero stat counters — count up when visible */
    var counters = TN.qsa('[data-count]');
    function runCounter(el){
      var target = parseFloat(el.getAttribute('data-count')) || 0;
      var suffix = el.getAttribute('data-suffix') || '';
      if(reduced){ el.textContent = target + suffix; return; }
      var dur = 1300, t0 = null;
      function step(ts){
        if(!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if(p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if(counters.length){
      if(reduced || !('IntersectionObserver' in window)){
        counters.forEach(runCounter);
      }else{
        counters.forEach(function(el){ el.textContent = '0' + (el.getAttribute('data-suffix') || ''); });
        var cio = new IntersectionObserver(function(entries){
          entries.forEach(function(en){
            if(en.isIntersecting){ runCounter(en.target); cio.unobserve(en.target); }
          });
        }, { threshold: 0.4 });
        counters.forEach(function(el){ cio.observe(el); });
      }
    }
  })();
})();
