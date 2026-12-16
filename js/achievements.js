(function(){
  'use strict';
  // #803: Poker achievements on Account (owner view) and on the public profile (strip). Names, descriptions and
  // icons come from the server in the requested language; hidden locked entries arrive anonymous.
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  var PATH = '/.netlify/functions/poker-achievements';
  var account = { generation: 0, data: null, shownNew: {}, userKey: '' };

  function t(key, fallback){
    try { return window.I18N && window.I18N.t ? (window.I18N.t(key) || fallback) : fallback; } catch (_err){ return fallback; }
  }
  function lang(){
    try { return window.I18N && window.I18N.getLang && window.I18N.getLang() === 'pl' ? 'pl' : 'en'; } catch (_err){ return 'en'; }
  }
  function klog(kind, data){
    try { if (window.KLog && typeof window.KLog.log === 'function') window.KLog.log(kind, data || {}); } catch (_err){}
  }
  function apiUrl(path){
    return window.ArcadeApi ? window.ArcadeApi.url(path) : path;
  }
  function formatDate(iso){
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    try { return date.toLocaleDateString(lang() === 'pl' ? 'pl-PL' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' }); } catch (_err){ return iso.slice(0, 10); }
  }
  function formatNumber(value){
    try { return Number(value).toLocaleString(lang() === 'pl' ? 'pl-PL' : 'en-US'); } catch (_err){ return String(value); }
  }
  function el(tag, className, text){
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // Progress for counter-based entries the API reports stats for; others show only their condition.
  function progressText(item, stats){
    if (!stats || item.unlocked) return '';
    var current = item.kind === 'hands_played' ? stats.handsPlayed : item.kind === 'wins' ? stats.handsWon : null;
    if (current == null || !(item.threshold > 1)) return '';
    return formatNumber(Math.min(current, item.threshold)) + ' / ' + formatNumber(item.threshold);
  }

  function renderTile(item, stats, isNew){
    var tile = el('li', 'achievement' + (item.unlocked ? ' achievement--unlocked' : ' achievement--locked'));
    var icon = el('span', 'achievement__icon', item.hidden && !item.unlocked ? '❔' : (item.icon || '🏅'));
    icon.setAttribute('aria-hidden', 'true');
    tile.appendChild(icon);
    var body = el('div', 'achievement__body');
    var title = el('strong', 'achievement__name', item.hidden && !item.unlocked ? t('achievementHiddenName', '???') : (item.name || ''));
    body.appendChild(title);
    if (isNew){
      var mark = el('span', 'achievement__new', t('achievementNew', 'New'));
      title.appendChild(document.createTextNode(' '));
      title.appendChild(mark);
    }
    body.appendChild(el('span', 'achievement__desc', item.hidden && !item.unlocked ? t('achievementHiddenDesc', 'Hidden achievement. Keep playing to discover it.') : (item.description || '')));
    var meta = item.unlocked ? t('achievementUnlockedOn', 'Unlocked {date}').replace('{date}', formatDate(item.unlockedAt)) : progressText(item, stats);
    if (meta) body.appendChild(el('span', 'achievement__meta', meta));
    tile.appendChild(body);
    if (!item.unlocked) tile.setAttribute('aria-label', t('achievementLocked', 'Locked') + ': ' + title.textContent);
    return tile;
  }

  function renderAccount(){
    var section = document.getElementById('achievementsPanel');
    var list = document.getElementById('achievementsList');
    var count = document.getElementById('achievementsCount');
    if (!section || !list) return;
    var data = account.data;
    if (!data || data.enabled !== true || !Array.isArray(data.items) || data.items.length === 0){
      section.hidden = true;
      list.innerHTML = '';
      return;
    }
    // Unlocked first (newest first), then locked in catalog order; hidden locked slots last.
    var items = data.items.map(function(item, index){ return { item: item, index: index }; });
    items.sort(function(a, b){
      var au = a.item.unlocked ? 0 : (a.item.hidden ? 2 : 1);
      var bu = b.item.unlocked ? 0 : (b.item.hidden ? 2 : 1);
      if (au !== bu) return au - bu;
      if (au === 0){
        var at = Date.parse(a.item.unlockedAt) || 0;
        var bt = Date.parse(b.item.unlockedAt) || 0;
        if (at !== bt) return bt - at;
      }
      return a.index - b.index;
    });
    list.innerHTML = '';
    items.forEach(function(entry){
      var item = entry.item;
      list.appendChild(renderTile(item, data.stats, !!(item.code && account.shownNew[item.code])));
    });
    if (count) count.textContent = formatNumber(data.unlocked || 0) + ' / ' + formatNumber(data.total || data.items.length);
    section.hidden = false;
  }

  function markSeen(token, codes, generation){
    if (!codes.length) return;
    // Rendering in a background tab is not "viewed": wait until the page is visible for the same load.
    if (document.hidden){
      var owner = account.userKey;
      var onVisible = function(){
        if (document.hidden) return;
        document.removeEventListener('visibilitychange', onVisible);
        // Same owner is enough: a language re-read keeps these codes in shownNew and will not post them again.
        if (owner === account.userKey) markSeen(token, codes, account.generation);
      };
      document.addEventListener('visibilitychange', onVisible); // xp-lifecycle-allow:achievements-seen-visible(2027-03-01)
      return;
    }
    window.fetch(apiUrl(PATH), {
      method: 'POST', cache: 'no-store', credentials: 'omit',
      headers: { Authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify({ seen: codes.slice(0, 40) })
    }).then(function(response){
      if (!response.ok && generation === account.generation) klog('achievements:seen_failed', { status: response.status });
    }).catch(function(){ klog('achievements:seen_failed', { status: 0 }); });
  }

  function getToken(){
    var bridge = window.SupabaseAuthBridge;
    if (!bridge || typeof bridge.getAccessToken !== 'function') return Promise.resolve(null);
    return Promise.resolve(bridge.getAccessToken()).catch(function(){ return null; });
  }

  // Loads the signed-in owner's achievements. "New" marks stay visible for this page view after the POST that
  // records them as seen, also across a language switch (which re-reads the localized texts).
  function loadAccount(userKey){
    var generation = ++account.generation;
    if (!userKey){
      account.userKey = '';
      account.data = null;
      account.shownNew = {};
      renderAccount();
      return Promise.resolve(null);
    }
    if (userKey !== account.userKey){
      account.userKey = userKey;
      account.data = null;
      account.shownNew = {};
      renderAccount();
    }
    var requestLang = lang();
    return getToken().then(function(token){
      if (generation !== account.generation) return null;
      if (!token) throw new Error('achievements_no_token');
      return window.fetch(apiUrl(PATH + '?lang=' + requestLang), {
        method: 'GET', cache: 'no-store', credentials: 'omit',
        headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }
      }).then(function(response){
        if (!response.ok){
          var error = new Error('achievements_unavailable');
          error.status = response.status;
          throw error;
        }
        return response.json();
      }).then(function(data){
        if (generation !== account.generation) return null;
        // The language changed while this read was in flight: read the localized texts again first.
        if (requestLang !== lang()) return loadAccount(userKey);
        account.data = data && typeof data === 'object' ? data : null;
        var fresh = [];
        if (account.data && Array.isArray(account.data.items)){
          account.data.items.forEach(function(item){
            if (item && item.isNew === true && item.code && !account.shownNew[item.code]){
              account.shownNew[item.code] = true;
              fresh.push(item.code);
            }
          });
        }
        renderAccount();
        markSeen(token, fresh, generation);
        return account.data;
      });
    }).catch(function(error){
      if (generation !== account.generation) return null;
      klog('achievements:load_failed', { status: error && error.status ? error.status : 0 });
      // Off, signed out or unavailable: hide the section rather than show stale data.
      account.data = null;
      renderAccount();
      return null;
    });
  }

  // Public strip: count and unlocked icons (bankroll and locked entries never reach the client).
  function renderPublic(container, profile){
    if (!container) return;
    var list = profile && Array.isArray(profile.achievements) ? profile.achievements : null;
    container.innerHTML = '';
    if (!list || list.length === 0){
      container.hidden = true;
      return;
    }
    var heading = el('div', 'public-achievements__title');
    heading.appendChild(el('span', '', t('achievementsTitle', 'Achievements')));
    heading.appendChild(el('span', 'public-achievements__count', formatNumber(typeof profile.achievementsCount === 'number' ? profile.achievementsCount : list.length)));
    container.appendChild(heading);
    var icons = el('ul', 'public-achievements__list');
    var code = lang();
    list.forEach(function(item){
      if (!item) return;
      var name = item.name && typeof item.name === 'object' ? (item.name[code] || item.name.en || '') : '';
      var label = name + (item.unlockedAt ? ' · ' + formatDate(item.unlockedAt) : '');
      var entry = el('li', 'public-achievements__item');
      var icon = el('span', '', item.icon || '🏅');
      icon.setAttribute('aria-hidden', 'true');
      entry.appendChild(icon);
      entry.appendChild(el('span', 'public-achievements__label', label));
      entry.title = label;
      icons.appendChild(entry);
    });
    container.appendChild(icons);
    container.hidden = false;
  }

  document.addEventListener('langchange', function(){
    if (account.userKey && account.data && account.data.enabled === true) loadAccount(account.userKey);
  });

  window.ArcadeAchievements = { loadAccount: loadAccount, renderPublic: renderPublic };
})();
