(function(){
  var GA_ID = 'G-JRP62LCXYK';
  var loaded = {};

  function loadScript(id, src, attrs, onload){
    var existing = document.getElementById(id);
    if (existing) {
      if (typeof onload === 'function') onload();
      return;
    }
    var script = document.createElement('script');
    script.id = id;
    script.src = src;
    script.async = true;
    if (attrs) {
      Object.keys(attrs).forEach(function(name){
        script.setAttribute(name, attrs[name]);
      });
    }
    if (typeof onload === 'function') script.onload = onload;
    document.head.appendChild(script);
  }

  var analyticsEnabled = false;
  function analyticsAllowed(){
    return analyticsEnabled && window['ga-disable-' + GA_ID] !== true;
  }

  function handleConsent(name, consent){
    if (name !== 'googleAnalytics') return;
    analyticsEnabled = consent === true;
    window['ga-disable-' + GA_ID] = !analyticsEnabled;
    if (!analyticsEnabled || loaded.googleAnalytics) return;
    loaded.googleAnalytics = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    // Configure before the first event, even while the tag is still loading.
    // Table, OAuth and replay links can contain private query/fragment values.
    var route = window.location.pathname || '/';
    var config = { allow_google_signals: false, allow_ad_personalization_signals: false };
    // A landing page can be reached from a private table or OAuth callback.
    if (document.referrer) {
      config.page_referrer = window.location.origin + '/';
      try {
        var referrer = new URL(document.referrer);
        if (/^https?:$/.test(referrer.protocol)) config.page_referrer = referrer.origin + '/';
      } catch (_err) { /* Keep the safe fallback. */ }
    }
    if (/^\/(?:account(?:\.html)?|poker(?:\/.*)?)$/.test(route)){
      config.page_referrer = window.location.origin + '/';
      var page = route.indexOf('/account') === 0 ? '/account.html'
        : (route.indexOf('/poker/table-v2') === 0 ? '/poker/table-v2.html' : '/poker/');
      config.page_location = window.location.origin + page;
    }
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, config);
    loadScript('ga4-runtime', 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID));
  }

  function syncFromKlaro(){
    if (!window.klaro || !window.klaroConfig || typeof window.klaro.getManager !== 'function') return false;
    var manager = window.klaro.getManager(window.klaroConfig);
    handleConsent('googleAnalytics', manager.confirmed === true && manager.getConsent('googleAnalytics'));
    // Re-check the shared preference when returning to an older tab or a cached page.
    function refreshConsent(){
      try {
        var saved = manager.store.get();
        handleConsent('googleAnalytics', !!saved && JSON.parse(decodeURIComponent(saved)).googleAnalytics === true);
      } catch (_err){ handleConsent('googleAnalytics', false); }
    }
    if (window.addEventListener && manager.store){
      window.addEventListener('focus', refreshConsent);
      document.addEventListener('visibilitychange', refreshConsent);
    }
    if (window.klaroConfig.noNotice && !manager.confirmed && !document.getElementById('pokerTableScreen')) {
      function fallback(){
        window.klaroConfig.noNotice = false;
        if (!manager.confirmed) window.klaro.show(window.klaroConfig, false);
      }
      var script = document.createElement('script');
      script.src = '/js/web-consent.js';
      script.onerror = fallback;
      script.onload = function(){
        if (!window.showWebConsent) return fallback();
        window.showWebConsent(manager).catch(fallback);
      };
      document.head.appendChild(script);
    }
    manager.watch({
      update: function(_obj, name, data){
        // Klaro emits 'consents' for unsaved checkbox changes too.
        if (name !== 'saveConsents' || !data) return;
        data = data.consents;
        if (!data) return;
        handleConsent('googleAnalytics', data.googleAnalytics);
        window.dispatchEvent(new CustomEvent('arcadeConsentChanged', { detail: data }));
      },
    });
    return true;
  }

  window.ArcadeConsent = {
    analyticsAllowed: analyticsAllowed,
    handleConsent: handleConsent,
    syncFromKlaro: syncFromKlaro,
    showManager: function(){
      if (window.klaro && typeof window.klaro.show === 'function') {
        window.klaro.show(window.klaroConfig, true);
        return true;
      }
      return false;
    },
  };

  // A prior cookie choice (including one on the landing site) says nothing about photos.
  function signInShortcut(){
    var notice = document.getElementById('googleProfileNotice');
    if (!notice || !window.I18N) return;
    var link = document.createElement('a');
    link.className = 'lk';
    link.href = '#privacyRowPhoto';
    link.onclick = function(event){
      var target = document.getElementById('privacyPhotoGuestSwitch') || document.getElementById('privacyPhotoWithdrawPending');
      if (target) {
        event.preventDefault();
        var section = target.closest('details');
        if (section) section.open = true;
        target.focus();
      }
    };
    function refresh(){
      link.hidden = !document.getElementById('privacyPhotoGuestSwitch') && !document.getElementById('privacyPhotoWithdrawPending');
      link.textContent = window.I18N.t('privacyRowPhoto');
    }
    notice.appendChild(link);
    refresh();
    document.addEventListener('profile:photo-status', function(){ setTimeout(refresh, 0); });
    document.addEventListener('langchange', refresh);
  }

  document.addEventListener('DOMContentLoaded', function(){
    signInShortcut();
    if (syncFromKlaro()) return;
    var attempts = 0;
    var timer = window.setInterval(function(){
      attempts += 1;
      if (syncFromKlaro() || attempts >= 20) window.clearInterval(timer);
    }, 250);
  }, { once: true });
})();
