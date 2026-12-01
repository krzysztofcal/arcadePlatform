(function(window){
  'use strict';
  if (window.location.origin !== 'https://localhost') return;
  var busy = false;
  function pluginBridge(){
    var capacitor = window.Capacitor;
    return capacitor && capacitor.Plugins && capacitor.Plugins.PokerDiagnostics;
  }
  function report(code, stage, file, line){
    if (busy) return;
    var bridge = pluginBridge();
    if (!bridge) return;
    var payload = { code: code, stage: stage };
    if (file) payload.js_file = file;
    if (Number.isInteger(line) && line >= 1 && line <= 999999) payload.js_line = line;
    busy = true;
    try {
      Promise.resolve(bridge.report(payload)).catch(function(){});
    } catch (_err){
      // Bridge failures must not surface as application errors.
    } finally {
      busy = false;
    }
  }
  var stage = window.location.pathname === '/poker/offline/play.html' ? 'offline' : 'window';
  window.MobilePokerDiagnostics = { report: function(code, category){ report(code, category); } };
  /* STAGE_QA_START */
  function callQa(method, payload){
    var bridge = pluginBridge();
    if (!bridge || typeof bridge[method] !== 'function') {
      return Promise.reject(new Error('Native plugin bridge unavailable'));
    }
    return Promise.resolve(payload === undefined ? bridge[method]() : bridge[method](payload));
  }
  function attachQa(){
    try {
      var security = window.MobilePokerSecurity;
      var config = window.MOBILE_POKER_CONFIG;
      if (!security || !config || security.bind(config).channel !== 'stage') return;
      window.PokerDiagnosticsQa = {
        setConsent: function(granted){
          var payload = (granted && typeof granted === 'object') ? granted : { granted: granted };
          return callQa('setConsent', payload);
        },
        getConsent: function(){
          return callQa('getConsent');
        }
      };
    } catch (_err){
      // Stage QA hook remains absent when config or security binding is unavailable.
    }
  }
  attachQa();
  if (window.document && window.document.addEventListener) {
    window.document.addEventListener('DOMContentLoaded', attachQa);
  }
  /* STAGE_QA_END */
  window.addEventListener('error', function(event){
    if (!event.filename) return;
    var source;
    try { source = new URL(event.filename); } catch (_err){ return; }
    if (source.origin !== 'https://localhost') return;
    var file = source.pathname.slice(source.pathname.lastIndexOf('/') + 1);
    report('js_uncaught', stage, /^[a-z0-9_.-]{1,40}\.js$/.test(file) ? file : null, event.lineno);
  });
  window.addEventListener('unhandledrejection', function(){
    report('js_unhandled_rejection', stage);
  });
})(window);
