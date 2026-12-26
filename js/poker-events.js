(function(){
  'use strict';
  // This is the entire client payload. Never accept arbitrary parameters or DOM/WS data.
  var allowed = new Set([
    'poker_guest_start', 'poker_sign_in_ok', 'poker_sign_in_failed', 'poker_terms_accepted',
    'poker_join', 'poker_fold', 'poker_check', 'poker_call', 'poker_bet', 'poker_raise',
    'poker_all_in', 'poker_rejected', 'poker_bust', 'poker_replay_tap', 'poker_replay_ready',
    'poker_bonus_claim', 'poker_mission_complete', 'poker_mission_claim', 'poker_leave', 'poker_guest_error', 'poker_replay_error', 'poker_ws_auth_error',
    'poker_socket_error', 'poker_protocol_error', 'poker_reconnect_attempt',
    'poker_reconnect_error', 'poker_reconnect_auth_ok',
    'poker_connect_delayed', 'poker_connect_ready', 'poker_connection_lost',
    'poker_recovered_fast', 'poker_recovered_medium', 'poker_recovered_slow'
  ]);

  function record(name){
    if (!allowed.has(name)) return false;
    try {
      if (window.MOBILE_POKER_CONFIG){
        if (window.PokerAnalyticsAllowed !== true) return false;
        // The native plugin checks durable permission again before calling Firebase.
        window.Capacitor.Plugins.PokerAnalytics.logEvent({ name: name }).catch(function(){});
      } else {
        if (!window.ArcadeConsent || !window.ArcadeConsent.analyticsAllowed()) return false;
        window.gtag('event', name);
      }
      return true;
    } catch (_err){ return false; }
  }

  window.PokerEvents = record;
})();
