(function(){
  'use strict';
  // Stage packages may also load the legacy account-only script tag.
  if (window.SupporterShop) return;
  var cap = window.Capacitor;
  var billing = cap && typeof cap.isPluginAvailable === 'function' && cap.isPluginAvailable('PokerSupportBilling')
    && cap.Plugins && cap.Plugins.PokerSupportBilling;
  var auth = window.SupabaseAuth;
  var mobile = window.MobilePoker;
  var canCheckout = billing && auth && mobile && window.location.pathname === '/account.html';
  var client = window.ProfileClient;
  var tiers = ['bronze','silver','gold'];
  var states = ['submitted','restore_checked','restore_required','checkout_reserved','checkout_disabled','cancelled','no_purchases'];
  var dialog = document.createElement('dialog');
  dialog.id = 'supporterShopDialog';
  dialog.className = 'account-delete-dialog';
  dialog.setAttribute('aria-labelledby','supporterShopTitle');
  var content = element(dialog,'div','account-delete-dialog__content');
  var title = element(content,'h2','h2');
  title.id = 'supporterShopTitle';
  var visibilityNotice = billing && element(content,'p','sub');
  var previews = element(content,'div','supporter-badges__tiers');
  var status = element(content,'p','sub');
  status.setAttribute('role','status');
  var actions = element(content,'div','account-delete-dialog__actions supporter-shop__actions');
  var load = billing && button(actions,prices);
  var restore = canCheckout && button(actions,function(){ return checkout(null,false); });
  var close = button(actions,function(){ dialog.close(); });
  close.autofocus = true;
  var continueLink = billing && !canCheckout && element(actions,'a','btn sm gh');
  var rows = tiers.map(function(tier){
    var row = element(previews,'div','supporter-badges__tier');
    var image = element(row,'img');
    image.src = '/img/supporter/supporter-' + tier + '.svg';
    image.width = image.height = 96;
    image.alt = '';
    return {
      sku: 'supporter_' + tier,
      name: element(row,'span'),
      state: element(row,'span','supporter-badges__state'),
      price: element(row,'span'),
      buy: canCheckout && button(row,function(){ return checkout('supporter_' + tier,false); })
    };
  });
  document.body.appendChild(dialog);

  var opener;
  var collection = null;
  var catalog = {};
  var catalogRequested = false;
  var message = '';
  var busy = false;
  var pendingRecovery = false;
  var account = null;
  var generation = 0;
  var openGeneration = 0;
  var accountBlocked = false;
  var checkoutAvailable = false;

  function element(parent, tag, className){
    var node = document.createElement(tag);
    if (className) node.className = className;
    parent.appendChild(node);
    return node;
  }
  function button(parent, action){
    var node = element(parent,'button','btn sm gh');
    node.type = 'button';
    node.addEventListener('click',action);
    return node;
  }
  function t(key){ return window.I18N.t(key); }
  function render(){
    title.textContent = t('supporterBadges');
    if (visibilityNotice) visibilityNotice.textContent = t('supporterShopVisibility');
    close.textContent = t('supporterShopClose');
    if (continueLink) {
      continueLink.textContent = t('supporterShopAccount');
      continueLink.href = '/account.html?lang=' + window.I18N.getLang() + '#supporterShop';
    }
    if (load) {
      load.textContent = t('supporterShopPrices');
      load.hidden = Object.keys(catalog).length === tiers.length;
      load.disabled = busy;
    }
    if (restore) {
      restore.textContent = t('supporterShopRestore');
      restore.disabled = busy || accountBlocked;
    }
    status.textContent = busy ? t('supporterShopBusy') : message ? t('supporterShop_' + message) : '';
    rows.forEach(function(row,index){
      var tier = tiers[index];
      var owned = collection && collection.owned.indexOf(tier) !== -1;
      var price = catalog[row.sku] || '';
      var canBuy = row.buy && collection && !owned && price && !accountBlocked && checkoutAvailable;
      row.name.textContent = t(row.sku);
      row.state.textContent = owned ? t(collection.equipped === tier ? 'supporterEquipped' : 'supporterOwned') : '';
      row.price.textContent = price;
      if (row.buy) {
        row.buy.hidden = !canBuy;
        row.buy.disabled = busy || !canBuy;
        row.buy.textContent = t('supporterBuy');
        row.buy.setAttribute('aria-label',t('supporterBuy') + ' ' + row.name.textContent + ' · ' + price);
      }
    });
  }
  function updateProfile(profile){
    collection = client && client.supporterCollection(profile);
    render();
  }
  function readProfile(force){
    if (!client) return;
    var marker = generation;
    return client.getMe(force).then(function(profile){
      if (marker !== generation) return;
      if (force) { if (typeof client.publish === 'function') client.publish(profile); else document.dispatchEvent(new CustomEvent('profile:updated',{detail:profile})); }
      else updateProfile(profile);
    }).catch(function(){});
  }
  function open(trigger){
    if (dialog.open || !dialog.showModal) return;
    opener = trigger;
    ++openGeneration;
    catalogRequested = false;
    checkoutAvailable = false;
    if (message === 'checkout_disabled') message = '';
    catalog = {};
    render();
    dialog.showModal();
    close.focus();
    readProfile(false);
    if (billing) prices();
    if (canCheckout) checkStatus();
  }
  var INVITE_ACTIVE_DAYS = 3;
  var INVITE_SNOOZE_DAYS = 14;
  var UTC_DAY_MS = 86400000;
  var inviteContext;
  var inviteTrigger;
  var invitation;
  var inviteProfilePending = false;

  async function considerInvite(){
    if (!inviteContext) return;
    var current = inviteContext();
    if (invitation && invitation.open) {
      if (accountBlocked || busy || !current.atRest || !current.profile ||
          !client.supporterCollection(current.profile) || current.profile.ownedSupporterBadges.length) invitation.close();
      return;
    }
    if (accountBlocked || !current.id || !current.profile || !client.supporterCollection(current.profile)) return;
    var marker = generation;
    try {
      var hash = await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(current.id));
      var key = 'supporter-invite:' + Array.from(new Uint8Array(hash),function(byte){
        return ('0' + byte.toString(16)).slice(-2);
      }).join('');
      var latest = inviteContext();
      if (accountBlocked || marker !== generation || latest.id !== current.id || latest.profile !== current.profile || document.hidden) return;
      var storage = window.localStorage;
      var state = JSON.parse(storage.getItem(key) || 'null') || { days: 0 };
      var now = Date.now();
      var day = Math.floor(now / UTC_DAY_MS);
      if (state.never) return;
      if (state.lastDay === undefined || day > state.lastDay) {
        state.lastDay = day;
        state.days = Math.min(INVITE_ACTIVE_DAYS,state.days + 1);
        storage.setItem(key,JSON.stringify(state));
      }
      if (state.days !== INVITE_ACTIVE_DAYS || state.shownDay >= day || state.snoozeUntil > now ||
          current.profile.ownedSupporterBadges.length || !latest.atRest || busy || inviteProfilePending || document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]:not([hidden]), .klaro .cookie-modal')) return;
      state.shownDay = day;
      storage.setItem(key,JSON.stringify(state));
      showInvite(key);
    } catch (_error) {
      // Storage and hashing are optional on this device.
    }
  }

  function showInvite(key){
    invitation = element(document.body,'dialog','account-delete-dialog');
    invitation.id = 'supporterInviteDialog';
    invitation.setAttribute('aria-labelledby','supporterInviteTitle');
    var panel = element(invitation,'div','account-delete-dialog__content');
    var heading = element(panel,'h2','h2');
    heading.id = 'supporterInviteTitle';
    var choices = element(panel,'div','account-delete-dialog__actions supporter-shop__actions');
    function dismiss(never){
      try {
        var storage = window.localStorage;
        var state = JSON.parse(storage.getItem(key));
        if (never) state.never = true;
        else state.snoozeUntil = Date.now() + INVITE_SNOOZE_DAYS * UTC_DAY_MS;
        storage.setItem(key,JSON.stringify(state));
      } catch (_error) {}
      invitation.close();
    }
    var view = button(choices,function(){ dismiss(false); open(inviteTrigger); });
    var later = button(choices,function(){ dismiss(false); });
    var never = button(choices,function(){ dismiss(true); });
    heading.textContent = t('supporterInviteTitle');
    view.textContent = t('supporterInviteView');
    later.textContent = t('supporterInviteLater');
    never.textContent = t('supporterInviteNever');
    invitation.addEventListener('cancel',function(event){ event.preventDefault(); dismiss(false); });
    invitation.addEventListener('close',function(){
      this.remove();
      if (invitation === this) invitation = null;
    });
    invitation.showModal();
    later.focus();
  }

  window.SupporterShop = { considerInvite: considerInvite, bind: function(trigger, readInviteContext){
    if (!trigger) return;
    trigger.hidden = false;
    trigger.addEventListener('click',function(){ open(trigger); });
    if (canCheckout && readInviteContext && dialog.showModal) {
      inviteContext = readInviteContext;
      inviteTrigger = trigger;
      document.addEventListener('visibilitychange',considerInvite); // xp-lifecycle-allow:billing-visibility(2027-03-01)
      document.addEventListener('close',considerInvite,true);
    }
    if (canCheckout && window.location.hash === '#supporterShop') open(trigger);
  } };
  dialog.addEventListener('cancel',function(event){ event.preventDefault(); dialog.close(); });
  dialog.addEventListener('click',function(event){ if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close',function(){ if (!dialog.open && opener) opener.focus(); });
  document.addEventListener('langchange',render);
  document.addEventListener('profile:updated',function(event){
    // Some profile writes omit the owner badge fields.
    if (!event.detail || Object.prototype.hasOwnProperty.call(event.detail,'ownedSupporterBadges')) {
      inviteProfilePending = false;
      updateProfile(event.detail);
    }
  });
  if (!auth) return;

  function changeAccount(next){
    if (account !== next) {
      account = next;
      inviteProfilePending = false;
      if (invitation && invitation.open) invitation.close();
      ++generation;
      pendingRecovery = false;
      checkoutAvailable = false;
      message = '';
      updateProfile(null);
      if (next && dialog.open) readProfile(false);
    }
    if (canCheckout) return billing.setSupportAccount({account: next});
  }
  function lock(value){
    busy = value;
    if (busy && invitation && invitation.open) invitation.close();
    render();
  }
  function release(marker){
    var retry = pendingRecovery && !accountBlocked && marker === generation;
    pendingRecovery = false;
    lock(false);
    if (retry) checkout(null,true);
    else if (billing && dialog.open && !catalogRequested) prices();
    else considerInvite();
  }
  function recover(){
    if (accountBlocked) return;
    if (busy) {
      pendingRecovery = true;
      return;
    }
    checkout(null,true);
  }
  if (canCheckout) mobile.clearSupportAccount = function(){
    accountBlocked = true;
    pendingRecovery = false;
    return changeAccount(null).catch(function(){});
  };
  auth.onAuthChange(function(event,user){
    if (event === 'SIGNED_OUT') { accountBlocked = true; pendingRecovery = false; }
    if (event === 'SIGNED_IN' && user) accountBlocked = false;
    var next = accountBlocked || !user ? null : user.id;
    var changed = account !== next;
    Promise.resolve(changeAccount(next)).catch(function(){});
    if (changed && dialog.open && canCheckout && next) checkStatus();
  });
  window.addEventListener('pagehide',function(){ // xp-lifecycle-allow:billing-pagehide(2027-03-01)
    Promise.resolve(changeAccount(null)).catch(function(){});
  });

  async function prices(){
    if (busy) return;
    catalogRequested = true;
    lock(true);
    var marker = generation;
    try {
      var result = await billing.getSupportProducts();
      if (generation !== marker) return;
      catalog = {};
      result.products.forEach(function(product){
        if (rows.some(function(row){ return row.sku === product.sku; }) && typeof product.price === 'string' && product.price.trim()) {
          catalog[product.sku] = product.price;
        }
      });
      if (Object.keys(catalog).length === 0) { if (!message) message = 'unavailable'; }
      else if (message === 'unavailable') message = '';
    } catch (_error) {
      if (generation === marker && !message) message = 'unavailable';
    } finally { release(marker); }
  }

  async function checkStatus(){
    if (accountBlocked || !dialog.open) return;
    var marker = generation;
    var openMarker = openGeneration;
    try {
      var client = auth.getClient();
      var result = client && await client.auth.getSession();
      var session = result && result.data && result.data.session;
      if (marker !== generation || openMarker !== openGeneration || !dialog.open || accountBlocked) return;
      if (!session || result.error || !session.user || (account && session.user.id !== account)) {
        checkoutAvailable = false;
        message = 'checkout_disabled';
        render();
        return;
      }
      var changed = changeAccount(session.user.id);
      marker = generation;
      await changed;
      if (marker !== generation || openMarker !== openGeneration || !dialog.open || accountBlocked) return;
      var reply = await billing.getSupportStatus({account: session.user.id, accessToken: session.access_token});
      if (marker !== generation || openMarker !== openGeneration || !dialog.open || accountBlocked) return;
      if (reply && reply.state === 'available') {
        checkoutAvailable = true;
        if (message === 'checkout_disabled') message = '';
      } else {
        checkoutAvailable = false;
        message = 'checkout_disabled';
      }
    } catch (_error) {
      if (marker === generation && openMarker === openGeneration && dialog.open && !accountBlocked) {
        checkoutAvailable = false;
        message = 'checkout_disabled';
      }
    } finally {
      if (marker === generation && openMarker === openGeneration && dialog.open) render();
    }
  }

  async function checkout(sku,pendingOnly){
    if (busy || accountBlocked) return;
    lock(true);
    var marker = generation;
    var openMarker = openGeneration;
    try {
      var client = auth.getClient();
      var result = client && await client.auth.getSession();
      var session = result && result.data && result.data.session;
      if (marker !== generation) return;
      if (!session || result.error || !session.user || (account && session.user.id !== account)) {
        if (!pendingOnly) message = 'unavailable';
        return;
      }
      var changed = changeAccount(session.user.id);
      marker = generation;
      await changed;
      if (marker !== generation) return;
      var input = {account: session.user.id, accessToken: session.access_token};
      var reply = sku
        ? await billing.startSupportPurchase(Object.assign(input,{sku:sku}))
        : await billing.restoreSupportPurchases(Object.assign(input,{pendingOnly:pendingOnly}));
      var sameOpen = !sku || (openMarker === openGeneration && dialog.open);
      if (marker === generation && sku && reply.state === 'checkout_disabled') {
        if (sameOpen) checkoutAvailable = false;
      }
      if (marker === generation && (!pendingOnly || reply.state === 'restore_checked')) {
        if (reply.state !== 'checkout_disabled' || sameOpen) {
          message = states.indexOf(reply.state) !== -1 ? reply.state : 'unavailable';
        }
      }
      if (marker === generation && (reply.state === 'submitted' || reply.state === 'restore_checked')) {
        inviteProfilePending = true;
        readProfile(true);
      }
    } catch (_error) {
      if (!pendingOnly && marker === generation) message = 'unavailable';
    } finally { release(marker); }
  }

  if (!canCheckout) return;
  if (typeof billing.addListener === 'function') {
    Promise.resolve(billing.addListener('supportResume',recover)).catch(function(){});
  }

  checkout(null,true);
})();
