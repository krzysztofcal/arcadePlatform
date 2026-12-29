// #797 Arcade Hub: Sit & Go strip (HTTP summary, refreshed every 15 s while visible).
(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  function boot(){
    if (!window.PokerSitGo) return;
    window.PokerSitGo.mountHubStrip(document.getElementById('homeSitGo'));
    if (window.SupabaseAuth && typeof window.SupabaseAuth.onAuthChange === 'function'){
      window.SupabaseAuth.onAuthChange(function(){
        window.PokerSitGo.clearSummary();
        window.PokerSitGo.fetchSummary().catch(function(){});
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
