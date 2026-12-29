(function(){
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  var panel = document.getElementById('homeBonuses');
  var list = document.getElementById('homeBonusesList');
  var status = document.getElementById('homeBonusesStatus');
  var loading = false;

  function t(key, fallback){ try { return window.I18N && window.I18N.t ? (window.I18N.t(key) || fallback) : fallback; } catch (_err){ return fallback; } }
  function tf(key, values, fallback){ try { return window.I18N && window.I18N.format ? (window.I18N.format(key, values) || fallback.replace('{amount}', values.amount)) : fallback.replace('{amount}', values.amount); } catch (_err){ return fallback.replace('{amount}', values.amount); } }
  function setStatus(message, tone){ if (!status) return; status.textContent = message || ''; status.dataset.tone = tone || ''; }
  function amount(value){ var parsed = Number(value); return Number.isFinite(parsed) && parsed > 0 ? Math.trunc(parsed).toLocaleString() : '0'; }
  // The daily campaign is stored in English only; name it in the page language.
  function wording(item){
    if (item.campaignType !== 'poker_daily' || !Array.isArray(item.dailyRewards) || !item.dailyRewards.length) return { title: item.title || item.code, description: item.description };
    return {
      title: t('dailyBonus', 'Daily Bonus'),
      description: tf('homeDailyUpTo', { amount: amount(Math.max.apply(null, item.dailyRewards.map(Number))) }, 'Up to {amount} CH every day.')
    };
  }
  function claimable(items){ return Array.isArray(items) ? items.filter(function(item){ return item && item.code && item.eligible && !item.alreadyClaimed && item.campaignType !== 'easter_egg'; }) : []; }

  function render(items){
    var campaigns = claimable(items);
    list.textContent = '';
    panel.hidden = campaigns.length === 0;
    campaigns.forEach(function(item){
      var text = wording(item);
      var row = document.createElement('article'); row.className = 'home-bonuses__item';
      var copy = document.createElement('div'); copy.className = 'home-bonuses__copy';
      var name = document.createElement('div'); name.className = 'home-bonuses__name'; name.textContent = text.title;
      copy.appendChild(name);
      if (text.description){ var description = document.createElement('p'); description.className = 'home-bonuses__description'; description.textContent = text.description; copy.appendChild(description); }
      var button = document.createElement('button'); button.type = 'button'; button.className = 'home-bonuses__claim'; button.dataset.code = item.code; button.dataset.amount = String(Number.isFinite(Number(item.amount)) && Number(item.amount) > 0 ? Math.trunc(Number(item.amount)) : 0); button.textContent = tf('claimBonusAmount', { amount: amount(item.amount) }, 'Claim +{amount} CH');
      row.appendChild(copy); row.appendChild(button); list.appendChild(row);
    });
  }

  function load(){
    if (loading || !window.ChipsClient || typeof window.ChipsClient.fetchBonusCampaigns !== 'function') return;
    loading = true;
    window.ChipsClient.fetchBonusCampaigns().then(function(payload){ render(payload && Array.isArray(payload.items) ? payload.items : payload); setStatus('', ''); }).catch(function(error){
      if (error && (error.code === 'not_authenticated' || error.status === 401)){ render([]); return; }
      setStatus(t('homeBonusLoadError', 'Could not load available bonuses.'), 'error');
    }).finally(function(){ loading = false; });
  }

  list.addEventListener('click', function(event){
    var button = event.target && event.target.closest ? event.target.closest('button[data-code]') : null;
    if (!button || button.disabled) return;
    button.disabled = true; setStatus(t('homeBonusClaiming', 'Claiming bonus...'), '');
    var expectedAmount = Number(button.dataset && button.dataset.amount);
    var fx = window.ArcadeRewardFx && typeof window.ArcadeRewardFx.start === 'function' ? window.ArcadeRewardFx.start(button, { amount: expectedAmount }) : null;
    window.ChipsClient.claimBonusCampaign(button.dataset.code).then(function(result){
      if (result && result.claimed === true){
        var rewardAmount = Number.isSafeInteger(Number(result.amount)) && Number(result.amount) > 0 ? Number(result.amount) : (Number.isSafeInteger(expectedAmount) && expectedAmount > 0 ? expectedAmount : null);
        var finalBalance = result.account && Number.isSafeInteger(Number(result.account.balance)) && Number(result.account.balance) >= 0 ? Number(result.account.balance) : null;
        if (fx) fx.confirm({ amount: rewardAmount, balance: finalBalance });
        if (window.ArcadeRewardFx && typeof window.ArcadeRewardFx.showToast === 'function'){
          var toastMsg = rewardAmount ? tf('bonusAmountAdded', { amount: amount(rewardAmount) }, '+{amount} CH added to your account.') : t('homeBonusClaimed', 'Bonus added to your account.');
          window.ArcadeRewardFx.showToast(toastMsg);
        }
        setStatus(t('homeBonusClaimed', 'Bonus added to your account.'), '');
        return load();
      }
      if (fx) fx.cancel(result && result.reason ? result.reason : 'not_claimed');
      if (result && result.alreadyClaimed === true && window.ArcadeRewardFx && typeof window.ArcadeRewardFx.showToast === 'function'){
        window.ArcadeRewardFx.showToast(t('dailyAlready', 'Already claimed.'));
      }
      return load();
    }).catch(function(err){
      if (fx) fx.cancel(err && err.code ? err.code : 'request_failed');
      button.disabled = false; setStatus(t('homeBonusLoadError', 'Could not load available bonuses.'), 'error');
    });
  });
  document.addEventListener('chips:tx-complete', load);
  document.addEventListener('langchange', load);
  function boot(){ load(); if (window.SupabaseAuth && typeof window.SupabaseAuth.onAuthChange === 'function') window.SupabaseAuth.onAuthChange(load); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once:true }); else boot();
})();
