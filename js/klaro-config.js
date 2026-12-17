(function(){
  var sharedDomain = /\.kcswh\.pl$/i.test(window.location.hostname) ? '.kcswh.pl' : window.location.hostname;

  function notify(consent, service){
    if (window.ArcadeConsent && typeof window.ArcadeConsent.handleConsent === 'function') {
      window.ArcadeConsent.handleConsent(service.name, consent);
    }
  }

  window.klaroConfig = {
    version: 1,
    elementID: 'klaro',
    storageMethod: 'cookie',
    storageName: 'arcade_consent',
    cookieDomain: sharedDomain,
    cookieExpiresAfterDays: 180,
    default: false,
    mustConsent: false,
    // Guest portal pages can offer two independent choices before sign-in.
    noNotice: !!document.getElementById('pokerTableScreen') || !!(window.I18N && window.SupabaseAuth && window.SupabaseAuth.isGoogleEnabled &&
      window.SupabaseAuth.isGoogleEnabled() && window.HTMLDialogElement &&
      !/^\/(legal|admin)([/.]|$)/.test(window.location.pathname)),
    acceptAll: true,
    hideDeclineAll: false,
    hideLearnMore: false,
    htmlTexts: false,
    translations: {
      zz: {
        privacyPolicyUrl: '/legal/privacy.en',
      },
      en: {
        privacyPolicyUrl: '/legal/privacy.en',
        consentNotice: {
          description: 'We use optional analytics services only with your consent.',
        },
        consentModal: {
          title: 'Cookie preferences',
          description: 'Choose which optional services Arcade Hub may use. Necessary cookies keep the site, login, and XP features working.',
        },
        purposes: {
          necessary: { title: 'Necessary' },
          analytics: { title: 'Analytics' },
        },
        googleAnalytics: {
          title: 'Google Analytics',
          description: 'Measures site usage, including poker actions, sign-in results, bonus claims and errors. No cards or chip amounts are sent in these events.',
        },
      },
      pl: {
        privacyPolicyUrl: '/legal/privacy.pl',
        consentNotice: {
          description: 'Opcjonalne narzedzia analityczne uruchamiamy tylko za Twoja zgoda.',
        },
        consentModal: {
          title: 'Preferencje cookies',
          description: 'Wybierz, z ktorych opcjonalnych uslug Arcade Hub moze korzystac. Niezbedne cookies utrzymuja dzialanie strony, logowania i funkcji XP.',
        },
        purposes: {
          necessary: { title: 'Niezbedne' },
          analytics: { title: 'Analityka' },
        },
        googleAnalytics: {
          title: 'Google Analytics',
          description: 'Mierzy korzystanie ze strony, w tym akcje w pokerze, wyniki logowania, odbieranie bonusów i błędy. Te zdarzenia nie zawierają kart ani kwot w żetonach.',
        },
      },
    },
    services: [
      {
        name: 'googleAnalytics',
        purposes: ['analytics'],
        cookies: [
          [/^_ga.*$/, '/', sharedDomain],
          ['_gid', '/', sharedDomain],
          ['_gat', '/', sharedDomain],
        ],
        callback: notify,
        required: false,
        optOut: false,
        onlyOnce: true,
      },
    ],
  };
})();
