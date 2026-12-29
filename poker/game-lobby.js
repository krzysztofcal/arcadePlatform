(function(){
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var SWITCH_URL = '/.netlify/functions/poker-game-lobby';
  var MODE_KEY = 'poker:gameLobby:mode';
  var MODES = ['online', '3d', 'single', 'offline'];
  var SUBVIEWS = ['pokerTournamentsView', 'pokerTablesView', 'pokerProgressionView', 'pokerBonusView'];
  var MSG_SELECTORS = ['.poker-lobby-messages', '#rescueCard', '#pokerWelcomeBonusBanner', '#pokerWelcomeBonusStatus'];
  var STATUS_MAP = {
    'Loading progression…': 'glStatusLoadingProg',
    'Finding your table…': 'glStatusFindingTable',
    'Progression unavailable. Refresh to retry.': 'glStatusProgUnavailable',
    'Poker access temporarily unavailable.': 'glStatusAccessUnavailable',
    'No playable tier for your current bankroll.': 'glStatusNoTier',
    'Setting up your table…': 'glStatusSettingUp',
    'Single Player vs bots is unavailable for restricted accounts.': 'glStatusSingleRestricted',
    'Resume active table or start a new game (≤ 1,000 CH).': 'glStatusSingleResume',
    'Requires bankroll for ≤ 1,000 CH tiers.': 'glStatusSingleLowBankroll'
  };

  var boot = window.__pokerGameLobbyBoot || null;
  var root = document.documentElement;
  var active = false;
  var state = {
    userMode: loadMode(), resumeForced: false, wasSheetOpen: false, lastOpener: null,
    playTarget: null, currentData: null, moved: [], observer: null, resizeObs: null,
    rafId: 0, syncQueued: false, cleanups: [], refs: {}
  };

  function byId(id){ return document.getElementById(id); }
  function klog(kind, data){ try { if (window.KLog && window.KLog.log) window.KLog.log(kind, data || {}); } catch (_e){} }
  function t(key, fallback){ try { return (window.I18N && window.I18N.t(key)) || fallback || ''; } catch (_e){ return fallback || ''; } }
  function tf(key, vars, fallback){
    return String(t(key, fallback)).replace(/\{([a-zA-Z0-9_]+)\}/g, function(m, k){ return vars && vars[k] != null ? String(vars[k]) : m; });
  }
  function loadMode(){ try { var m = window.localStorage.getItem(MODE_KEY); return MODES.indexOf(m) !== -1 ? m : 'online'; } catch (_e){ return 'online'; } }
  function saveMode(m){ try { window.localStorage.setItem(MODE_KEY, m); } catch (_e){} }
  function saveSwitch(v){ try { window.localStorage.setItem(boot && boot.key ? boot.key : 'poker:gameLobby:on', v ? '1' : '0'); } catch (_e){} }
  function playCue(name){ if (window.MOBILE_POKER_CONFIG && window.MobilePokerAudio && window.MobilePokerAudio.play) window.MobilePokerAudio.play(name); }
  function isOffline(){ return !!(window.PokerLobbyNetwork && window.PokerLobbyNetwork.offline); }
  function isHidden(node){ return !node || node.hidden || !!(node.closest && node.closest('[hidden]')); }
  function setText(node, val){ var s = val == null ? '' : String(val); if (node && node.textContent !== s) node.textContent = s; }
  function setHidden(node, hide){ var h = !!hide; if (node && node.hidden !== h) node.hidden = h; }
  function setAttr(node, name, val){
    if (!node) return;
    if (val == null || val === false){ if (node.hasAttribute(name)) node.removeAttribute(name); return; }
    var s = val === true ? '' : String(val);
    if (node.getAttribute(name) !== s) node.setAttribute(name, s);
  }
  function el(tag, cls, attrs){
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (attrs) Object.keys(attrs).forEach(function(k){ if (k === 'text') node.textContent = attrs[k]; else node.setAttribute(k, attrs[k]); });
    return node;
  }
  function on(target, type, fn, opts){
    if (!target) return;
    target.addEventListener(type, fn, opts);
    state.cleanups.push(function(){ target.removeEventListener(type, fn, opts); });
  }

  function localizeText(raw){
    var s = String(raw || '').trim();
    if (!s) return '';
    if (STATUS_MAP[s]) return t(STATUS_MAP[s], s);
    if (s === 'CONNECTING…') return t('glConnecting', s);
    if (s === 'STARTING…') return t('glStarting', s);
    if (s === 'RETRY START') return t('glRetryStart', s);
    if (s === 'RESUME GAME') return t('pokerResumeGame', s);
    var mRetry = /^Retry starting your (.+) CH table\.$/.exec(s);
    if (mRetry) return tf('glStatusSingleRetry', { amount: mRetry[1] }, s);
    var mRes = /^RESUME \((.+) CH\)$/.exec(s);
    if (mRes) return tf('glResumeAmount', { amount: mRes[1] }, s);
    var mTbl = /^Table (\d+)(.*)$/.exec(s);
    if (mTbl) return tf('glResumeTable', { n: mTbl[1] }, 'Table ' + mTbl[1]) + mTbl[2];
    return s;
  }

  function buildSceneHtml(){
    return '<div class="gl-stage" id="glStage"><div class="gl-scene" aria-hidden="true">' +
      '<div class="gl-room"></div><div class="gl-haze"></div><div class="gl-dealer"></div>' +
      '<div class="gl-table"></div><div class="gl-felt"></div>' +
      '<img class="gl-deco gl-c1" src="/poker/assets/chips/chip-red-4.png" alt="">' +
      '<img class="gl-deco gl-c2" src="/poker/assets/chips/chip-yellow-3.png" alt="">' +
      '<img class="gl-deco gl-c3" src="/poker/assets/chips/chip-blue-5.png" alt="">' +
      '<div class="gl-dealer gl-hands"></div><div class="gl-hand">' +
      '<div class="gl-card">A<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C9 7 3 9.5 3 14.5a4.5 4.5 0 0 0 7.8 3L9.5 22h5l-1.3-4.5a4.5 4.5 0 0 0 7.8-3C21 9.5 15 7 12 2Z"/></svg></div>' +
      '<div class="gl-card">K<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21C5 15 2.5 12 2.5 8.5A5 5 0 0 1 12 6.5a5 5 0 0 1 9.5 2C21.5 12 19 15 12 21Z"/></svg></div>' +
      '</div></div><nav class="gl-rail gl-rail--l" id="glRailL"></nav><nav class="gl-rail gl-rail--r" id="glRailR"></nav>' +
      '<p class="gl-wait" id="glWait" role="status" hidden></p><section class="gl-deck" id="glDeck"><div class="gl-modes" id="glModes" role="group"></div>' +
      '<div class="gl-resume-wrap" id="glResumeWrap" hidden><select class="gl-resume-select" id="glResumeSelect"></select></div>' +
      '<div class="gl-stake" id="glStakeRow"><button type="button" class="gl-step" id="glStakeLess">−</button>' +
      '<div class="gl-stake-info" aria-live="polite"><span id="glStakeLabel"></span><strong id="glStakeValue"></strong></div>' +
      '<button type="button" class="gl-step" id="glStakeMore">+</button></div>' +
      '<p class="gl-status" id="glStatus" role="status" hidden></p><p class="gl-offline-bal" id="glOfflineBal" hidden></p>' +
      '<button type="button" class="gl-play" id="glPlay"><span class="gl-big" id="glPlayText"></span></button>' +
      '<div class="gl-sub-actions" id="glSubActions" hidden><button type="button" class="gl-sec" id="glSecondary"></button>' +
      '<button type="button" class="gl-sec gl-reset" id="glOfflineReset" hidden></button></div></section></div>';
  }

  function addRailBtn(parent, id, art, pos, labelKey, fallback, isLink){
    var btn = el(isLink ? 'a' : 'button', 'gl-rail-btn', isLink ? { href: '/leaderboard.html' } : { type: 'button' });
    btn.dataset.glRail = id;
    var pic = el('span', 'gl-pic');
    pic.style.backgroundImage = 'url(' + art + ')';
    if (pos) pic.style.backgroundPosition = pos;
    var badge = el('b', id === 'tournaments' ? 'gl-time' : 'gl-dot');
    badge.hidden = true;
    btn.append(pic, badge);
    if (id === 'bonus'){ var amt = el('span', 'gl-amt'); amt.hidden = true; btn.appendChild(amt); }
    btn.appendChild(el('span', 'gl-txt', { text: t(labelKey, fallback) }));
    parent.appendChild(btn);
    return btn;
  }

  function openSheetBy(opener, viewSelector, scrollId){
    state.lastOpener = opener;
    playCue('card_deal_2');
    var target = document.querySelector(viewSelector);
    if (target) target.click();
    if (scrollId) requestAnimationFrame(function(){ var n = byId(scrollId); if (active && n && n.scrollIntoView) n.scrollIntoView({ block: 'start' }); });
  }

  function resolveMode(){
    if (isOffline()) return 'offline';
    var rb = byId('pokerResumeBanner');
    if (rb && !rb.hidden && !state.resumeForced){ state.resumeForced = true; state.userMode = 'online'; }
    else if (rb && rb.hidden) state.resumeForced = false;
    var tile3d = byId('poker3dTile');
    return state.userMode === '3d' && (!tile3d || tile3d.hidden) ? 'online' : state.userMode;
  }

  function readTiers(container, selector, unit){
    if (!container || isHidden(container)) return { visible: false, buttons: [], idx: -1, label: '' };
    var more = container.querySelector('.quick-tier-more');
    var btns = Array.from(container.querySelectorAll(selector));
    if (more && btns.length <= 3 && !more.disabled){
      more.click();
      btns = Array.from(container.querySelectorAll(selector));
    }
    if (!btns.length){
      var single = container.querySelector('.quick-tier-label');
      return single ? { visible: true, buttons: [], idx: 0, label: single.textContent.trim() } : { visible: false, buttons: [], idx: -1, label: '' };
    }
    var idx = btns.findIndex(function(b){ return b.getAttribute('aria-pressed') === 'true'; });
    if (idx < 0) idx = 0;
    var text = btns[idx].textContent.trim();
    if (unit && !/(CH|żeton|chip)/i.test(text)) text += ' ' + unit;
    return { visible: true, buttons: btns, idx: idx, label: text };
  }

  function syncRails(){
    var r = state.refs, offline = isOffline();
    setHidden(r.railL, offline);
    setHidden(r.railR, offline);
    if (offline) return;
    setAttr(r.railL, 'aria-label', t('glNavGames', 'Games'));
    setAttr(r.railR, 'aria-label', t('glNavRewards', 'Rewards'));
    setText(r.railTourney.querySelector('.gl-txt'), t('glRailTourney', 'Tourney'));
    setText(r.railTables.querySelector('.gl-txt'), t('pokerTabTables', 'Tables'));
    setText(r.railRank.querySelector('.gl-txt'), r.railRank.dataset.glRail === 'progression' ? t('pokerTabProgression', 'Progression') : t('leaderboard', 'Ranking'));
    setText(r.railBonus.querySelector('.gl-txt'), t('pokerTabBonus', 'Bonus'));
    setText(r.railMissions.querySelector('.gl-txt'), t('glRailMissions', 'Missions'));
    setText(r.railInvite.querySelector('.gl-txt'), t('glRailInvite', 'Invite'));
    setText(r.railSupporter.querySelector('.gl-txt'), t('glRailSupporter', 'Supporter'));

    var sitCard = byId('pokerSitGoCard');
    var sitHead = sitCard && !sitCard.hidden ? sitCard.querySelector('.sitgo-card__head') : null;
    var cdText = sitHead ? sitHead.textContent.replace(/[^\d:]+/g, '').trim() : '';
    var cdNode = r.railTourney.querySelector('.gl-time');
    setText(cdNode, cdText);
    setHidden(cdNode, !cdText);

    var bonusDot = byId('pokerBonusDot');
    setHidden(r.railBonus.querySelector('.gl-dot'), !bonusDot || bonusDot.hidden);
    var dailyAmt = byId('pokerDailyAmount');
    var amtText = dailyAmt ? dailyAmt.textContent.trim() : '';
    var amtNode = r.railBonus.querySelector('.gl-amt');
    setText(amtNode, amtText);
    setHidden(amtNode, !amtText);

    var mHint = byId('missionHint'), showMis = !!(mHint && !mHint.hidden);
    setHidden(r.railMissions, !showMis);
    if (showMis){
      var ready = document.querySelectorAll('#missionRows .mission-reward button').length;
      var mDot = r.railMissions.querySelector('.gl-dot');
      setText(mDot, ready > 0 ? String(ready) : '');
      setHidden(mDot, ready <= 0);
    }
    setHidden(r.railInvite, !byId('invitePanel') || byId('invitePanel').hidden);
    setHidden(r.railSupporter, !byId('pokerSupporterShop') || byId('pokerSupporterShop').hidden);
  }

  function resolveDeckData(mode){
    var lang = window.I18N && window.I18N.getLang ? window.I18N.getLang() : 'en';
    var offUnit = lang === 'pl' ? 'żetonów' : 'chips';
    var rb = byId('pokerResumeBanner'), resuming = !!(rb && !rb.hidden);
    if (mode === 'online'){
      if (byId('pokerAuthMsg') && !byId('pokerAuthMsg').hidden){
        return { tiers: { visible: false }, primary: byId('pokerGuestPlay'), primaryIsPlay: true, secondary: byId('pokerSignIn'), status: t('pokerGuestNotice', 'Guest play uses temporary chips.') };
      }
      var qs = byId('pokerQuickSeat'), qst = byId('pokerQuickStatus');
      return {
        stakeLabel: t('glStakeOnline', 'Poker Online · buy-in'),
        tiers: resuming ? { visible: false } : readTiers(byId('pokerQuickTiers'), 'button.quick-tier', 'CH'),
        primary: qs, primaryIsPlay: !!(qs && qs.classList.contains('mode-play') && qs.getAttribute('aria-busy') !== 'true'),
        status: qst ? localizeText(qst.textContent) : ''
      };
    }
    if (mode === '3d'){
      var b3d = byId('poker3dPlay'), s3d = byId('poker3dStatus'), fb3d = byId('poker3dNormalFallback');
      return {
        stakeLabel: t('glStake3d', 'Poker 3D · buy-in'),
        tiers: resuming ? { visible: false } : readTiers(byId('poker3dQuickTiers'), 'button.quick-tier', 'CH'),
        primary: b3d, primaryIsPlay: !!(b3d && b3d.classList.contains('mode-play') && b3d.getAttribute('aria-busy') !== 'true'),
        secondary: fb3d && !fb3d.hidden ? fb3d : null, status: s3d ? localizeText(s3d.textContent) : ''
      };
    }
    if (mode === 'single'){
      if (byId('pokerSingleAuthMsg') && !byId('pokerSingleAuthMsg').hidden){
        return { tiers: { visible: false }, primary: byId('pokerSingleSignIn'), primaryIsPlay: false, status: t('pokerSingleAuthNotice', 'Sign in to play Single Player vs bots.') };
      }
      var sResShell = byId('pokerSingleResumeShell'), sResBtn = byId('pokerSingleResume'), sPlayBtn = byId('pokerSinglePlay');
      var sStatus = byId('pokerSingleStatus'), sSelect = byId('pokerSingleResumeSelect'), hasSRes = !!(sResShell && !sResShell.hidden);
      return {
        stakeLabel: t('glStakeSolo', 'Solo vs bots · buy-in'),
        tiers: readTiers(byId('pokerSingleQuickTiers'), 'button.quick-tier', 'CH'),
        primary: hasSRes ? sResBtn : sPlayBtn,
        primaryIsPlay: hasSRes ? false : !!(sPlayBtn && sPlayBtn.classList.contains('mode-play') && sPlayBtn.getAttribute('aria-busy') !== 'true'),
        secondary: hasSRes ? sPlayBtn : null, secondaryText: hasSRes ? t('offlineNewGame', 'New game') : '',
        resumeSelect: hasSRes && sSelect && !sSelect.hidden ? sSelect : null, status: sStatus && STATUS_MAP[sStatus.textContent.trim()] !== 'glStatusSingleResume' ? localizeText(sStatus.textContent) : ''
      };
    }
    var offRes = byId('offlineResume'), offPlay = byId('offlinePlay'), offHasRes = !!(offRes && !offRes.hidden);
    var offParts = ['pokerOfflineNotice', 'offlinePackMissing', 'offlineError'].map(function(id){
      var n = byId(id); return n && !n.hidden && n.textContent.trim() ? n.textContent.trim() : '';
    }).filter(Boolean);
    var bal = document.querySelector('[data-offline-balance]'), reset = byId('offlineRecoveryReset');
    return {
      stakeLabel: t('glStakeOffline', 'Poker Offline · buy-in'),
      tiers: readTiers(byId('offlineLobbyContent'), '[data-offline-buy-in]', offUnit),
      primary: offHasRes ? offRes : offPlay, primaryIsPlay: !offHasRes,
      secondary: offHasRes ? offPlay : null, secondaryText: offHasRes ? t('offlineNewGame', 'New game') : '',
      offlineBal: bal ? bal.textContent.trim() : '', offlineReset: reset && !reset.hidden ? reset : null,
      status: offParts.join(' · ')
    };
  }

  function syncSelectCopy(orig){
    var r = state.refs;
    setHidden(r.resumeWrap, !orig);
    if (!orig) return;
    setAttr(r.resumeSelect, 'aria-label', orig.getAttribute('aria-label') || t('pokerResumeGame', 'Resume game'));
    var opts = Array.from(orig.options).map(function(o){ return { v: o.value, t: localizeText(o.textContent) }; });
    var sig = JSON.stringify(opts);
    if (r.resumeSelect.dataset.sig !== sig){
      r.resumeSelect.dataset.sig = sig;
      r.resumeSelect.innerHTML = '';
      opts.forEach(function(item){ r.resumeSelect.appendChild(el('option', '', { value: item.v, text: item.t })); });
    }
    if (r.resumeSelect.value !== orig.value) r.resumeSelect.value = orig.value;
    r.resumeSelect.disabled = !!orig.disabled;
  }

  function syncDeck(){
    var r = state.refs, mode = resolveMode(), offline = isOffline(), tile3d = byId('poker3dTile');
    r.deck.dataset.mode = mode;
    setAttr(r.modesEl, 'aria-label', t('glModeGroup', 'Game mode'));
    var labels = { online: t('glModeOnline', 'Online'), '3d': t('glMode3d', '3D'), single: t('glModeSolo', 'Solo'), offline: t('glModeOffline', 'Offline') };
    Object.keys(r.modeBtns).forEach(function(m){
      var b = r.modeBtns[m];
      setText(b.querySelector('span'), labels[m]);
      setHidden(b, m === '3d' && (!tile3d || tile3d.hidden));
      b.disabled = offline && m !== 'offline';
      setAttr(b, 'aria-pressed', String(m === mode));
    });

    var data = resolveDeckData(mode);
    state.currentData = data;
    syncSelectCopy(data.resumeSelect);

    var tiers = data.tiers;
    setHidden(r.stakeRow, !tiers.visible);
    if (tiers.visible){
      setText(r.stakeLabel, data.stakeLabel);
      setText(r.stakeValue, tiers.label);
      var oneTier = tiers.buttons.length <= 1;
      setHidden(r.lessBtn, oneTier);
      setHidden(r.moreBtn, oneTier);
      var busy = !!(data.primary && data.primary.getAttribute('aria-busy') === 'true');
      r.lessBtn.disabled = oneTier || busy || tiers.idx <= 0 || !!tiers.buttons[tiers.idx - 1].disabled;
      r.moreBtn.disabled = oneTier || busy || tiers.idx >= tiers.buttons.length - 1 || !!tiers.buttons[tiers.idx + 1].disabled;
      setAttr(r.lessBtn, 'aria-label', t('glStakeLess', 'Lower stake'));
      setAttr(r.moreBtn, 'aria-label', t('glStakeMore', 'Higher stake'));
    }

    setText(r.statusEl, data.status);
    setHidden(r.statusEl, !data.status);
    setText(r.offlineBalEl, data.offlineBal || '');
    setHidden(r.offlineBalEl, !data.offlineBal);

    var p = data.primary, pBusy = !!(p && p.getAttribute('aria-busy') === 'true');
    r.playBtn.disabled = !p || !!p.disabled || p.getAttribute('aria-disabled') === 'true';
    setAttr(r.playBtn, 'aria-busy', pBusy ? 'true' : 'false');
    r.playBtn.classList.toggle('is-word', !!data.primaryIsPlay);
    var pLabel = data.primaryIsPlay ? t('playChip', 'PLAY') : (p ? localizeText(p.textContent) : t('playChip', 'PLAY'));
    setText(r.playText, pLabel);
    setAttr(r.playBtn, 'aria-label', p && p.getAttribute('aria-label') ? p.getAttribute('aria-label') : pLabel);

    var hasSec = !!(data.secondary && !data.secondary.hidden), hasReset = !!(data.offlineReset && !data.offlineReset.hidden);
    setHidden(r.subActions, !hasSec && !hasReset);
    setHidden(r.secBtn, !hasSec);
    if (hasSec){
      var sText = data.secondaryText || localizeText(data.secondary.textContent);
      if (data.secondary.id === 'pokerSinglePlay' && tiers.visible && tiers.label) sText = t('offlineNewGame', 'New game') + ' · ' + tiers.label;
      setText(r.secBtn, sText);
      r.secBtn.disabled = !!data.secondary.disabled || data.secondary.getAttribute('aria-disabled') === 'true';
    }
    setHidden(r.resetBtn, !hasReset);
    if (hasReset) setText(r.resetBtn, data.offlineReset.textContent.trim());
  }

  function syncTopbarAndSheets(){
    var r = state.refs, chipBadge = byId('chipBadge');
    setHidden(r.plusBtn, !(root.dataset.auth === 'in' && chipBadge && !chipBadge.hidden && !isOffline()));
    setAttr(r.plusBtn, 'aria-label', t('glBonusPlus', 'Open bonus and rewards'));

    var openSheet = SUBVIEWS.map(byId).find(function(n){ return n && !n.hidden; }) || null;
    var sheetOpen = !!openSheet;
    root.classList.toggle('game-lobby-sheet-open', sheetOpen);
    setHidden(r.backdrop, !sheetOpen);
    if (r.sceneEl) r.sceneEl.inert = sheetOpen;
    if (r.topbar) r.topbar.inert = sheetOpen;
    syncPausedClass(sheetOpen);

    var tabModes = byId('pokerTabModes');
    if (openSheet && tabModes){
      // Layout height, not the animated box.
      tabModes.style.top = Math.max(8, window.innerHeight - openSheet.offsetHeight + 12) + 'px';
    } else if (tabModes) tabModes.style.top = '';

    if (state.wasSheetOpen && !sheetOpen){
      var tgt = state.lastOpener;
      state.lastOpener = null;
      if (tgt && tgt.isConnected && !isHidden(tgt) && !tgt.disabled) tgt.focus({ preventScroll: true });
      else if (r.playBtn && !r.playBtn.disabled) r.playBtn.focus({ preventScroll: true });
    }
    state.wasSheetOpen = sheetOpen;
  }

  function syncPlayingTransition(data){
    var p = state.playTarget || (data && data.primary), errEl = byId('pokerError'), sgErr = byId('pokerSitGoFeedback'), offErr = byId('offlineError');
    var hasErr = (errEl && !errEl.hidden) || (sgErr && !sgErr.hidden) || (state.refs.deck.dataset.mode === 'offline' && offErr && offErr.textContent.trim() !== '');
    var busy = !!(p && (p.getAttribute('aria-busy') === 'true' || (state.playTarget === p && p.disabled)));
    if (!busy || hasErr) state.playTarget = null;
    // The 3D download can take long: keep its progress and the way back to the normal view on screen.
    var playing = !!(busy && !hasErr && p.id !== 'poker3dPlay');
    root.classList.toggle('game-lobby-playing', playing);
    [state.refs.deck, state.refs.railL, state.refs.railR].forEach(function(node){ node.inert = playing; });
    setText(state.refs.waitEl, playing ? (data.status && !data.primaryIsPlay ? data.status : t('glConnecting', 'Connecting…')) : '');
    setHidden(state.refs.waitEl, !playing);
  }

  function syncPausedClass(sheetOpen){
    var open = sheetOpen !== undefined ? sheetOpen : root.classList.contains('game-lobby-sheet-open');
    root.classList.toggle('game-lobby-paused', !!(document.hidden || open));
  }

  function syncAll(){
    if (!active) return;
    syncRails();
    syncDeck();
    syncTopbarAndSheets();
    syncPlayingTransition(state.currentData);
  }

  function scheduleSync(){
    if (!active || state.syncQueued) return;
    state.syncQueued = true;
    state.rafId = requestAnimationFrame(function(){
      state.syncQueued = false;
      state.rafId = 0;
      if (active) syncAll();
    });
  }

  function activate(){
    if (active) return;
    var main = document.querySelector('main.poker-page.lobby');
    if (!main) return;
    active = true;
    root.classList.remove('game-lobby-wait');
    root.classList.add('game-lobby-on');

    var wrap = el('div', 'gl-root', { id: 'gameLobby' });
    wrap.innerHTML = buildSceneHtml();
    main.prepend(wrap);

    var msgs = el('div', 'gl-messages', { id: 'glMessages' });
    wrap.after(msgs);
    state.moved = [];
    MSG_SELECTORS.forEach(function(sel){
      var n = document.querySelector(sel);
      if (n && n.parentNode){ state.moved.push({ node: n, parent: n.parentNode, next: n.nextSibling }); msgs.appendChild(n); }
    });

    var backdrop = el('div', 'gl-sheet-backdrop', { id: 'glSheetBackdrop' });
    backdrop.hidden = true;
    main.appendChild(backdrop);

    var topbar = document.querySelector('.topbar'), topbarRight = topbar && topbar.querySelector('.topbar-right');
    var plusBtn = el('button', 'gl-plus', { id: 'glBonusPlus', type: 'button', text: '+' });
    plusBtn.hidden = true;
    if (topbarRight) topbarRight.appendChild(plusBtn);

    var modesView = byId('pokerModesView');
    if (modesView){ modesView.inert = true; modesView.setAttribute('aria-hidden', 'true'); }

    var railL = byId('glRailL'), railR = byId('glRailR'), isApp = !!window.MOBILE_POKER_CONFIG;
    var railTourney = addRailBtn(railL, 'tournaments', '/poker/assets/lobby/sitgo-v2.webp', '50% 28%', 'glRailTourney', 'Tourney');
    var railTables = addRailBtn(railL, 'tables', '/poker/assets/lobby/online-v2.webp', '50% 35%', 'pokerTabTables', 'Tables');
    var railRank = addRailBtn(railL, isApp ? 'progression' : 'ranking', '/poker/assets/lobby/world-v2.webp', '50% 40%', isApp ? 'pokerTabProgression' : 'leaderboard', isApp ? 'Progression' : 'Ranking', !isApp);
    var railBonus = addRailBtn(railR, 'bonus', '/poker/assets/lobby/bonus-v2.webp', '50% 50%', 'pokerTabBonus', 'Bonus');
    var railMissions = addRailBtn(railR, 'missions', '/poker/assets/lobby/seasons-v2.webp', '50% 30%', 'glRailMissions', 'Missions');
    var railInvite = addRailBtn(railR, 'invite', '/poker/assets/lobby/online-v2.webp', '50% 24%', 'glRailInvite', 'Invite');
    var railSupporter = addRailBtn(railR, 'supporter', '/img/supporter/supporter-gold-small.svg', '50% 50%', 'glRailSupporter', 'Supporter');

    var modesEl = byId('glModes'), modeBtns = {};
    [['online', '/poker/assets/lobby/online-v2.webp'], ['3d', '/poker/assets/lobby/poker3d-v1.webp'], ['single', '/poker/assets/lobby/single-v2.webp'], ['offline', '/poker/assets/lobby/offline-v1.webp']].forEach(function(item){
      var b = el('button', 'gl-mode', { type: 'button' });
      b.dataset.glMode = item[0];
      b.style.backgroundImage = 'url(' + item[1] + ')';
      b.appendChild(el('span'));
      modesEl.appendChild(b);
      modeBtns[item[0]] = b;
    });

    state.refs = {
      main: main, topbar: topbar, sceneEl: wrap, msgs: msgs, backdrop: backdrop, plusBtn: plusBtn,
      railL: railL, railR: railR, railTourney: railTourney, railTables: railTables, railRank: railRank,
      railBonus: railBonus, railMissions: railMissions, railInvite: railInvite, railSupporter: railSupporter,
      deck: byId('glDeck'), waitEl: byId('glWait'), modesEl: modesEl, modeBtns: modeBtns, resumeWrap: byId('glResumeWrap'),
      resumeSelect: byId('glResumeSelect'), stakeRow: byId('glStakeRow'), lessBtn: byId('glStakeLess'),
      moreBtn: byId('glStakeMore'), stakeLabel: byId('glStakeLabel'), stakeValue: byId('glStakeValue'),
      statusEl: byId('glStatus'), offlineBalEl: byId('glOfflineBal'), playBtn: byId('glPlay'),
      playText: byId('glPlayText'), subActions: byId('glSubActions'), secBtn: byId('glSecondary'), resetBtn: byId('glOfflineReset')
    };

    on(railTourney, 'click', function(){ openSheetBy(railTourney, '[data-view="tournaments"]'); });
    on(railTables, 'click', function(){ openSheetBy(railTables, '[data-view="tables"]'); });
    if (isApp) on(railRank, 'click', function(){ openSheetBy(railRank, '[data-view="progression"]'); });
    on(railBonus, 'click', function(){ openSheetBy(railBonus, '#pokerTabBonus, [data-view="bonus"]'); });
    on(railMissions, 'click', function(){ state.lastOpener = railMissions; playCue('card_deal_2'); if (byId('missionHint')) byId('missionHint').click(); });
    on(railInvite, 'click', function(){ openSheetBy(railInvite, '#pokerTabBonus, [data-view="bonus"]', 'invitePanel'); });
    on(railSupporter, 'click', function(){ playCue('card_deal_2'); if (byId('pokerSupporterShop')) byId('pokerSupporterShop').click(); });
    on(plusBtn, 'click', function(){ openSheetBy(plusBtn, '#pokerTabBonus, [data-view="bonus"]'); });

    on(modesEl, 'click', function(e){
      var b = e.target && e.target.closest ? e.target.closest('[data-gl-mode]') : null;
      if (!b || b.disabled) return;
      state.userMode = b.dataset.glMode;
      saveMode(state.userMode);
      playCue('card_deal_1');
      syncAll();
    });

    function stepStake(dir){
      var tData = state.currentData && state.currentData.tiers;
      if (!tData || tData.buttons.length <= 1) return;
      var target = tData.buttons[tData.idx + dir];
      if (!target || target.disabled) return;
      playCue('chips_bet_1');
      target.click();
      scheduleSync();
    }
    on(state.refs.lessBtn, 'click', function(){ stepStake(-1); });
    on(state.refs.moreBtn, 'click', function(){ stepStake(1); });

    on(state.refs.resumeSelect, 'change', function(){
      var orig = byId('pokerSingleResumeSelect');
      if (!orig) return;
      orig.value = state.refs.resumeSelect.value;
      orig.dispatchEvent(new Event('change', { bubbles: true }));
    });

    function triggerOriginal(orig){
      if (!orig || orig.disabled || orig.getAttribute('aria-disabled') === 'true') return;
      if (orig.id !== 'pokerSignIn' && orig.id !== 'pokerSingleSignIn' && orig.id !== 'poker3dNormalFallback'){
        state.playTarget = orig;
        playCue('card_shuffle');
      }
      orig.click();
      scheduleSync();
    }
    on(state.refs.playBtn, 'click', function(){ triggerOriginal(state.currentData && state.currentData.primary); });
    on(state.refs.secBtn, 'click', function(){ triggerOriginal(state.currentData && state.currentData.secondary); });
    on(state.refs.resetBtn, 'click', function(){ var o = byId('offlineRecoveryReset'); if (o && !o.hidden) o.click(); });

    function closeSheet(){ var back = byId('pokerTabModes'); if (back && !back.hidden) back.click(); }
    on(backdrop, 'click', closeSheet);
    on(document, 'keydown', function(e){
      if (e.key !== 'Escape' || !root.classList.contains('game-lobby-sheet-open')) return;
      if (document.querySelector('dialog[open], .avatar-menu:not([hidden]), #lobbyNotices[open], #sidebar.expanded')) return;
      e.preventDefault();
      closeSheet();
    });
    on(document, 'langchange', scheduleSync);
    on(document, 'visibilitychange', function(){ syncPausedClass(); }); // xp-lifecycle-allow:poker-game-lobby-visibility(2027-06-30)
    on(window, 'online', scheduleSync);
    on(window, 'offline', scheduleSync);
    on(window, 'resize', scheduleSync);

    var obs = new MutationObserver(function(records){
      for (var i = 0; i < records.length; i++){
        var tgt = records[i].target;
        var elTgt = tgt && tgt.nodeType === 1 ? tgt : tgt && tgt.parentElement;
        if (elTgt && elTgt.closest && (elTgt.closest('#gameLobby') || elTgt.id === 'glSheetBackdrop' || elTgt.id === 'glBonusPlus')) continue;
        scheduleSync();
        break;
      }
    });
    var obsOpts = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'disabled', 'aria-pressed', 'aria-busy', 'aria-disabled', 'data-user-ui-chips-state'] };
    obs.observe(main, obsOpts);
    if (topbar) obs.observe(topbar, obsOpts);
    obs.observe(root, { attributes: true, attributeFilter: ['data-auth'] });
    state.observer = obs;

    if (typeof ResizeObserver === 'function'){
      var rObs = new ResizeObserver(scheduleSync);
      SUBVIEWS.forEach(function(id){ var n = byId(id); if (n) rObs.observe(n); });
      state.resizeObs = rObs;
    }
    syncAll();
  }

  function deactivate(){
    if (!active) return;
    active = false;
    if (state.rafId){ cancelAnimationFrame(state.rafId); state.rafId = 0; }
    state.syncQueued = false;
    if (state.observer){ state.observer.disconnect(); state.observer = null; }
    if (state.resizeObs){ state.resizeObs.disconnect(); state.resizeObs = null; }
    state.cleanups.forEach(function(fn){ try { fn(); } catch (_e){} });
    state.cleanups = [];
    root.classList.remove('game-lobby-on', 'game-lobby-wait', 'game-lobby-sheet-open', 'game-lobby-paused', 'game-lobby-playing');
    var modesView = byId('pokerModesView');
    if (modesView){ modesView.inert = false; modesView.removeAttribute('aria-hidden'); }
    if (state.refs.topbar) state.refs.topbar.inert = false;
    if (byId('pokerTabModes')) byId('pokerTabModes').style.top = '';
    state.moved.reverse().forEach(function(item){ try { item.parent.insertBefore(item.node, item.next); } catch (_e){} });
    state.moved = [];
    ['glBonusPlus', 'glMessages', 'glSheetBackdrop', 'gameLobby'].forEach(function(id){ var n = byId(id); if (n && n.parentNode) n.parentNode.removeChild(n); });
    state.refs = {};
    state.currentData = null;
    state.playTarget = null;
    state.wasSheetOpen = false;
    state.lastOpener = null;
  }

  function checkSwitch(){
    var timer = 0;
    var request = boot && boot.request;
    if (!request){
      var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      timer = setTimeout(function(){ if (ctrl) ctrl.abort(); }, 4000);
      var url = window.ArcadeApi && window.ArcadeApi.url ? window.ArcadeApi.url(SWITCH_URL) : SWITCH_URL;
      request = fetch(url, { credentials: 'omit', cache: 'no-store', signal: ctrl ? ctrl.signal : undefined })
        .then(function(res){ if (!res.ok) throw new Error('http_' + res.status); return res.json(); });
    }
    request
      .then(function(data){
        if (!data || typeof data.enabled !== 'boolean') throw new Error('invalid_payload');
        saveSwitch(data.enabled);
        var wasWaiting = root.classList.contains('game-lobby-wait') || root.classList.contains('game-lobby-on');
        if (boot) boot.clearWait();
        if (data.enabled){
          var touched = boot && boot.isTouched();
          if (!active && (wasWaiting || !touched)) activate();
        } else {
          deactivate();
        }
      })
      .catch(function(err){
        if (boot) boot.clearWait();
        klog('poker_game_lobby_switch_error', { reason: err && err.message ? String(err.message) : 'error' });
      })
      .finally(function(){ clearTimeout(timer); if (boot) boot.cleanup(); });
  }

  window.PokerGameLobby = { activate: activate, deactivate: deactivate };
  if (root.classList.contains('game-lobby-on')) activate();
  checkSwitch();
})();
