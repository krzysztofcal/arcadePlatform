(function(){
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  var TIERS = ['bronze', 'silver', 'gold'];
  var SPARKS = [[-64,-54,'0ms'],[66,-48,'80ms'],[-78,10,'140ms'],[80,14,'190ms'],[-46,62,'110ms'],[52,58,'220ms'],[0,-78,'60ms'],[0,74,'160ms']];
  var COPY = {
    en: { title: 'BADGE UNLOCKED', thanks: 'Thank you for supporting Arcade Poker.', equip: 'Equip', equipping: 'Equipping…', view: 'View collection', close: 'Close', equipError: 'Could not equip badge.', tiers: { bronze: 'Bronze Supporter', silver: 'Silver Supporter', gold: 'Gold Supporter' } },
    pl: { title: 'ODZNAKA ODBLOKOWANA', thanks: 'Dziękujemy za wsparcie Arcade Poker.', equip: 'Załóż', equipping: 'Zakładanie…', view: 'Zobacz kolekcję', close: 'Zamknij', equipError: 'Nie udało się założyć odznaki.', tiers: { bronze: 'Brązowy wspierający', silver: 'Srebrny wspierający', gold: 'Złoty wspierający' } }
  };
  var seenEvents = {}, dialog = null, closeBtn = null, badgeImg = null, titleEl = null, tierEl = null, thanksEl = null, statusEl = null, equipBtn = null, viewBtn = null;
  var activeTier = null, settled = false, settleTimer = null, previousFocus = null, skipFocusRestore = false, equipBusy = false;

  function klog(kind, data){ try { if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {}); } catch (_err){} }
  function dict(){ return COPY[(window.I18N && typeof window.I18N.getLang === 'function' ? window.I18N.getLang() : document.documentElement && document.documentElement.lang) === 'pl' ? 'pl' : 'en']; }
  function reducedMotion(){ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function el(tag, cls, text){ var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }

  function applyCopy(){
    if (!dialog || !activeTier) return;
    var c = dict();
    titleEl.textContent = c.title; tierEl.textContent = c.tiers[activeTier] || ''; thanksEl.textContent = c.thanks;
    equipBtn.textContent = equipBusy ? c.equipping : c.equip; viewBtn.textContent = c.view;
    if (closeBtn && closeBtn.setAttribute) closeBtn.setAttribute('aria-label', c.close);
  }

  function settle(){
    if (settled) return;
    settled = true;
    if (settleTimer){ clearTimeout(settleTimer); settleTimer = null; }
    if (dialog && dialog.classList) dialog.classList.add('supporter-celebration--static');
    if (dialog && dialog.open && equipBtn && equipBtn.focus && document.activeElement !== equipBtn && document.activeElement !== viewBtn && document.activeElement !== closeBtn) equipBtn.focus();
  }

  function closeCelebration(skipRestore){
    skipFocusRestore = !!skipRestore;
    if (settleTimer){ clearTimeout(settleTimer); settleTimer = null; }
    if (dialog && dialog.open && dialog.close) dialog.close();
  }

  function ensureDialog(){
    if (dialog) return;
    dialog = el('dialog', 'supporter-celebration'); dialog.id = 'supporterCelebrationDialog';
    dialog.setAttribute('role', 'dialog'); dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'supporterCelebrationTitle'); dialog.setAttribute('aria-describedby', 'supporterCelebrationThanks');
    dialog.setAttribute('tabindex', '-1');
    var card = el('div', 'supporter-celebration__card');
    closeBtn = el('button', 'supporter-celebration__close', '×'); closeBtn.type = 'button';
    var stage = el('div', 'supporter-celebration__stage'); stage.setAttribute('aria-hidden', 'true');
    stage.appendChild(el('div', 'supporter-celebration__glow')); stage.appendChild(el('div', 'supporter-celebration__ring'));
    for (var i = 0; i < SPARKS.length; i++){
      var sp = el('span', 'supporter-celebration__spark');
      if (sp.style && sp.style.setProperty){ sp.style.setProperty('--x', SPARKS[i][0] + 'px'); sp.style.setProperty('--y', SPARKS[i][1] + 'px'); sp.style.setProperty('--delay', SPARKS[i][2]); }
      stage.appendChild(sp);
    }
    badgeImg = el('img', 'supporter-celebration__badge'); badgeImg.width = 160; badgeImg.height = 160; badgeImg.alt = '';
    stage.appendChild(badgeImg);
    var copy = el('div', 'supporter-celebration__copy');
    titleEl = el('h2', 'supporter-celebration__title'); titleEl.id = 'supporterCelebrationTitle';
    tierEl = el('p', 'supporter-celebration__tier');
    thanksEl = el('p', 'supporter-celebration__thanks'); thanksEl.id = 'supporterCelebrationThanks';
    copy.appendChild(titleEl); copy.appendChild(tierEl); copy.appendChild(thanksEl);
    statusEl = el('p', 'supporter-celebration__status'); statusEl.setAttribute('role', 'status'); statusEl.setAttribute('aria-live', 'polite');
    var actions = el('div', 'supporter-celebration__actions');
    equipBtn = el('button', 'supporter-celebration__equip'); equipBtn.type = 'button';
    viewBtn = el('button', 'supporter-celebration__view'); viewBtn.type = 'button';
    actions.appendChild(equipBtn); actions.appendChild(viewBtn);
    card.appendChild(closeBtn); card.appendChild(stage); card.appendChild(copy); card.appendChild(statusEl); card.appendChild(actions);
    dialog.appendChild(card);
    if (document.body) document.body.appendChild(dialog);

    closeBtn.addEventListener('click', function(e){ if (e && e.stopPropagation) e.stopPropagation(); closeCelebration(false); });
    dialog.addEventListener('click', function(e){
      if (!dialog.open) return;
      if (!settled){ if (e && e.preventDefault) e.preventDefault(); settle(); return; }
      if (e && e.target === dialog) closeCelebration(false);
    });
    dialog.addEventListener('cancel', function(e){ if (!settled){ if (e && e.preventDefault) e.preventDefault(); settle(); } });
    dialog.addEventListener('keydown', function(e){
      if (!e) return;
      if (e.key === 'Escape'){ if (!settled){ if (e.preventDefault) e.preventDefault(); settle(); } return; }
      if (e.key !== 'Tab') return;
      var list = [closeBtn, equipBtn, viewBtn], idx = list.indexOf(document.activeElement);
      if (e.shiftKey && idx <= 0){ if (e.preventDefault) e.preventDefault(); viewBtn.focus(); }
      else if (!e.shiftKey && idx === list.length - 1){ if (e.preventDefault) e.preventDefault(); closeBtn.focus(); }
    });
    dialog.addEventListener('close', function(){
      if (settleTimer){ clearTimeout(settleTimer); settleTimer = null; }
      settled = false; equipBusy = false;
      var restore = !skipFocusRestore ? previousFocus : null;
      previousFocus = null; skipFocusRestore = false;
      if (restore && restore.focus) try { restore.focus(); } catch (_err){}
    });
    equipBtn.addEventListener('click', function(){
      if (equipBusy || !activeTier || !window.ProfileClient || typeof window.ProfileClient.updateMe !== 'function') return;
      equipBusy = true; equipBtn.disabled = true; equipBtn.setAttribute('aria-busy', 'true'); statusEl.textContent = ''; applyCopy();
      Promise.resolve(window.ProfileClient.updateMe({ supporterBadge: activeTier })).then(function(){ closeCelebration(false); }).catch(function(err){
        equipBusy = false; equipBtn.disabled = false; equipBtn.setAttribute('aria-busy', 'false');
        statusEl.textContent = dict().equipError; applyCopy();
        klog('supporter_celebration_equip_failed', { code: err && err.code || 'failed' });
      });
    });
    viewBtn.addEventListener('click', function(){
      closeCelebration(true);
      var target = document.getElementById('supporterBadges');
      if (!target) return;
      if (target.hasAttribute && !target.hasAttribute('tabindex') && target.setAttribute) target.setAttribute('tabindex', '-1');
      if (target.scrollIntoView) target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
      if (target.focus) target.focus();
    });
  }

  function openCelebration(tier){
    ensureDialog();
    if (dialog.open && dialog.close) dialog.close();
    activeTier = tier; equipBusy = false; skipFocusRestore = false; previousFocus = document.activeElement || null;
    if (dialog.setAttribute) dialog.setAttribute('data-tier', tier);
    if (badgeImg) badgeImg.src = '/img/supporter/supporter-' + tier + '.svg';
    statusEl.textContent = ''; equipBtn.disabled = false; equipBtn.setAttribute('aria-busy', 'false'); applyCopy();
    if (settleTimer){ clearTimeout(settleTimer); settleTimer = null; }
    if (reducedMotion()){ settled = true; if (dialog.classList) dialog.classList.add('supporter-celebration--static'); }
    else { settled = false; if (dialog.classList) dialog.classList.remove('supporter-celebration--static'); settleTimer = setTimeout(settle, 2200); }
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', '');
    if (settled && equipBtn && equipBtn.focus) equipBtn.focus(); else if (dialog.focus) dialog.focus();
    try { if (window.MobilePokerAudio && typeof window.MobilePokerAudio.play === 'function') window.MobilePokerAudio.play('bonus_coins'); } catch (_err){}
  }

  function onProfileUpdated(event){
    var cel = event && event.detail && event.detail.supporterCelebration;
    if (!cel || typeof cel !== 'object' || TIERS.indexOf(cel.tier) === -1 || typeof cel.event !== 'string' || !cel.event) return;
    if (seenEvents[cel.event]) return;
    seenEvents[cel.event] = true;
    if (!window.ProfileClient || typeof window.ProfileClient.updateMe !== 'function') return;
    Promise.resolve(window.ProfileClient.updateMe({ claimSupporterCelebration: cel.event })).then(function(res){
      var tier = res && TIERS.indexOf(res.tier) !== -1 ? res.tier : null;
      if (tier) openCelebration(tier);
    }).catch(function(err){ klog('supporter_celebration_claim_failed', { code: err && err.code || 'failed' }); });
  }

  document.addEventListener('profile:updated', onProfileUpdated);
  document.addEventListener('langchange', applyCopy);
})();
