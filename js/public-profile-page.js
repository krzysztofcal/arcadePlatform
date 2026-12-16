(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  var status = document.getElementById('publicProfileStatus');
  var card = document.getElementById('publicProfileCard');
  var avatar = document.getElementById('publicProfileAvatar');
  var identity = document.getElementById('publicProfileIdentity');
  var name = document.getElementById('publicProfileName');
  var badge = document.getElementById('publicProfileBadge');
  var handle = document.getElementById('publicProfileHandle');
  var xp = document.getElementById('publicProfileXp');
  var level = document.getElementById('publicProfileLevel');
  var currentProfile = null;
  var appliedAvatar = null;
  var generation = 0;
  var signIn = document.getElementById('publicProfileSignIn');
  var achievements = document.getElementById('publicProfileAchievements');

  function t(key, fallback){
    try { return window.I18N && window.I18N.t ? (window.I18N.t(key) || fallback) : fallback; } catch (_err){ return fallback; }
  }

  function routeHandle(){
    var path = String(window.location.pathname || '').replace(/\/+$/, '');
    var value = path.slice(path.lastIndexOf('/') + 1);
    try { return decodeURIComponent(value); } catch (_err){ return ''; }
  }

  function setStatus(message, tone){
    status.removeAttribute('data-i18n');
    status.textContent = message || '';
    status.dataset.tone = tone || '';
    status.hidden = !message;
  }

  function formatXp(value){
    var locale = window.I18N && window.I18N.getLang && window.I18N.getLang() === 'pl' ? 'pl-PL' : 'en-US';
    return Number(value || 0).toLocaleString(locale);
  }

  function renderBadge(masked){
    if (!badge) return;
    var tier = window.ProfileClient && window.ProfileClient.publicSupporterBadge && window.ProfileClient.publicSupporterBadge(currentProfile, masked);
    badge.hidden = !tier;
    if (tier){
      badge.src = '/img/supporter/supporter-' + tier + '-small.svg';
      badge.alt = t('supporter_' + tier, tier.charAt(0).toUpperCase() + tier.slice(1) + ' supporter');
    } else {
      badge.removeAttribute('src');
      badge.alt = '';
    }
  }

  // #1140: a player blocked by the viewer is shown with the default Arcade avatar; re-applied when blocks change.
  function applyProfileAvatar(){
    if (!currentProfile || !window.ProfileClient || !window.ProfileClient.applyAvatar) return;
    var masked = !!(window.ArcadeUgc && typeof window.ArcadeUgc.isBlockedHandle === 'function' && window.ArcadeUgc.isBlockedHandle(currentProfile.handle));
    renderBadge(masked);
    var key = String(currentProfile.handle || '') + (masked ? ':blocked' : ':shown');
    if (key === appliedAvatar) return;
    appliedAvatar = key;
    window.ProfileClient.applyAvatar(avatar, masked ? { displayName: currentProfile.displayName, avatar: { type: 'default', variant: 'default' } } : currentProfile);
  }

  function render(profile){
    currentProfile = profile;
    appliedAvatar = null;
    applyProfileAvatar();
    name.textContent = profile.displayName || '';
    avatar.setAttribute('aria-label', t('publicProfileAvatar', 'Avatar') + ': ' + (profile.displayName || ''));
    handle.textContent = '@' + (profile.handle || '');
    if (xp) xp.textContent = formatXp(profile.xp);
    if (level) level.textContent = String(Math.max(1, Number(profile.level) || 1));
    if (xp) { xp.classList.remove('public-profile__stat-loading'); xp.removeAttribute('aria-label'); }
    if (level) { level.classList.remove('public-profile__stat-loading'); level.removeAttribute('aria-label'); }
    if (window.ArcadeAchievements) window.ArcadeAchievements.renderPublic(achievements, profile);
    if (identity) identity.hidden = false;
    card.hidden = false;
    card.setAttribute('aria-busy', 'false');
    setStatus('', '');
    if (window.ArcadeUgc) window.ArcadeUgc.profileRendered(profile);
  }

  function reset(){
    generation += 1;
    currentProfile = null;
    appliedAvatar = null;
    card.hidden = true;
    card.setAttribute('aria-busy', 'true');
    if (identity) identity.hidden = true;
    name.textContent = '';
    renderBadge(true);
    handle.textContent = '';
    if (xp) xp.textContent = '';
    if (level) level.textContent = '';
    if (window.ProfileClient) window.ProfileClient.applyAvatar(avatar, null);
    avatar.setAttribute('aria-label', t('publicProfileAvatar', 'Avatar'));
    if (achievements){ achievements.hidden = true; achievements.innerHTML = ''; }
    if (signIn) signIn.hidden = true;
    if (window.ArcadeUgc) window.ArcadeUgc.profileRendered(null);
  }

  function showSignIn(){
    setStatus(t('profileSignInRequired', 'Sign in to view this player profile.'), 'info');
    if (signIn) signIn.hidden = false;
  }

  async function load(){
    reset();
    if (document.hidden) return;
    var request = generation;
    setStatus(t('publicProfileLoading', 'Loading profile...'), '');
    try {
      var user = window.SupabaseAuth && await window.SupabaseAuth.getCurrentUser();
      if (request !== generation || document.hidden) return;
      if (!user){ showSignIn(); return; }
      var value = routeHandle();
      if (!value || !window.ProfileClient) throw { status: 404 };
      var profile = await window.ProfileClient.getPublic(value);
      if (request !== generation || document.hidden) return;
      // The block list is known before the avatar is shown, so a blocked player's avatar never flashes.
      if (window.ArcadeUgc && typeof window.ArcadeUgc.loadBlocks === 'function'){
        try { await window.ArcadeUgc.loadBlocks(false); } catch (_err){}
        if (request !== generation || document.hidden) return;
      }
      render(profile);
    } catch (error){
      if (request !== generation || error && error.code === 'stale_identity') return;
      if (error && (error.status === 401 || error.code === 'not_authenticated')){ showSignIn(); return; }
      setStatus(error && error.status === 404 ? t('publicProfileNotFound', 'This profile is not available.') : t('publicProfileLoadError', 'Could not load this profile. Please try again.'), 'error');
    }
  }

  function boot(){
    if (window.ArcadeUgc && typeof window.ArcadeUgc.onChange === 'function') window.ArcadeUgc.onChange(applyProfileAvatar);
    if (window.SupabaseAuth && window.SupabaseAuth.onAuthChange){
      window.SupabaseAuth.onAuthChange(function(){ reset(); setTimeout(load, 0); });
    }
    document.addEventListener('visibilitychange', function(){ // xp-lifecycle-allow:public-profile-visibility(2027-03-01)
      if (document.hidden) reset(); else load();
    });
    load();
  }

  document.addEventListener('langchange', function(){
    if (!card.hidden && currentProfile) {
      applyProfileAvatar();
      if (xp) xp.textContent = formatXp(currentProfile.xp);
      if (window.ArcadeAchievements) window.ArcadeAchievements.renderPublic(achievements, currentProfile);
      document.title = t('publicProfilePageTitle', 'Public profile') + ' • Arcade Hub';
    } else if (signIn && !signIn.hidden) showSignIn();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
