(function(){
  'use strict';
  var cap = window.Capacitor;
  if (!cap || typeof cap.isPluginAvailable !== 'function' || !cap.isPluginAvailable('PokerSupportBilling')) return;
  var billing = cap.Plugins.PokerSupportBilling;
  var auth = window.SupabaseAuth;
  var mobile = window.MobilePoker;
  var statusAnchor = document.getElementById('accountStatus');
  if (!billing || !auth || !mobile || !statusAnchor) return;
  var polish = document.documentElement.lang === 'pl';
  var text = polish ? {
    title: 'Odznaki wspierających', load: 'Pokaż ceny w Google Play', restore: 'Przywróć zakupy',
    unavailable: 'Zakupy są teraz niedostępne.', submitted: 'Przekazano zakup do sprawdzenia.',
    restore_checked: 'Sprawdzono zakupy dla tego konta.', restore_required: 'Sprawdź zakupy przez Przywróć zakupy.',
    checkout_reserved: 'Zakup był niedawno rozpoczęty. Przywróć zakupy lub spróbuj ponownie za kilka minut.',
    bronze: 'Brązowa', silver: 'Srebrna', gold: 'Złota'
  } : {
    title: 'Supporter badges', load: 'Show Google Play prices', restore: 'Restore purchases',
    unavailable: 'Purchases are currently unavailable.', submitted: 'Purchase submitted for verification.',
    restore_checked: 'Checked purchases for this account.', restore_required: 'Use Restore purchases to check any existing purchase.',
    checkout_reserved: 'A purchase was started recently. Restore purchases or try again in a few minutes.',
    bronze: 'Bronze', silver: 'Silver', gold: 'Gold'
  };
  var panel = document.createElement('section');
  var title = document.createElement('h2');
  title.textContent = text.title;
  panel.appendChild(title);
  var actions = document.createElement('div');
  var status = document.createElement('p');
  status.setAttribute('role','status');
  panel.append(actions,status);
  statusAnchor.insertAdjacentElement('afterend',panel);
  var priceButtons = [];
  var busy = false;
  var pendingRecovery = false;
  var account = null;
  var generation = 0;
  var accountBlocked = false;
  var controls = [button(text.load,prices),button(text.restore,function(){ checkout(null,false); })];
  function button(label, action){
    var node = document.createElement('button');
    node.type = 'button';
    node.className = 'btn gh';
    node.textContent = label;
    node.addEventListener('click',action);
    actions.appendChild(node);
    return node;
  }
  function changeAccount(next){
    if (account !== next) {
      account = next;
      ++generation;
      pendingRecovery = false;
      status.textContent = '';
    }
    return billing.setSupportAccount({account: next});
  }
  function lock(value){
    busy = value;
    controls.concat(priceButtons).forEach(function(node){ node.disabled=value; });
  }
  function release(marker){
    var retry = pendingRecovery && !accountBlocked && marker === generation;
    pendingRecovery = false;
    lock(false);
    if (retry) checkout(null,true);
  }
  function recover(){
    if (accountBlocked) return;
    if (busy) {
      pendingRecovery = true;
      return;
    }
    checkout(null,true);
  }
  mobile.clearSupportAccount = function(){
    accountBlocked = true;
    pendingRecovery = false;
    return changeAccount(null).catch(function(){});
  };
  auth.onAuthChange(function(event,user){
    if (event === 'SIGNED_OUT') { accountBlocked = true; pendingRecovery = false; }
    if (event === 'SIGNED_IN' && user) accountBlocked = false;
    changeAccount(accountBlocked || !user ? null : user.id).catch(function(){});
  });
  window.addEventListener('pagehide',function(){ changeAccount(null).catch(function(){}); });

  async function prices(){
    if (busy) return;
    lock(true);
    var marker = generation;
    try {
      var result = await billing.getSupportProducts();
      if (generation !== marker) return;
      priceButtons.forEach(function(node){ node.remove(); });
      priceButtons = [];
      var names = {supporter_bronze:'bronze',supporter_silver:'silver',supporter_gold:'gold'};
      result.products.forEach(function(product){
        if (!Object.hasOwn(names,product.sku)) return;
        priceButtons.push(button(text[names[product.sku]]+' · '+product.price,function(){ checkout(product.sku,false); }));
      });
      status.textContent = priceButtons.length ? '' : text.unavailable;
    } catch (_error) {
      if (generation === marker) status.textContent = text.unavailable;
    } finally { release(marker); }
  }

  async function checkout(sku,pendingOnly){
    if (busy || accountBlocked) return;
    lock(true);
    var marker = generation;
    try {
      var client = auth.getClient();
      var result = client && await client.auth.getSession();
      var session = result && result.data && result.data.session;
      if (marker !== generation) return;
      if (!session || result.error || !session.user || (account && session.user.id !== account)) {
        if (!pendingOnly) status.textContent = text.unavailable;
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
      if (marker === generation && (!pendingOnly || reply.state === 'restore_checked')) {
        status.textContent = Object.hasOwn(text,reply.state) ? text[reply.state] : text.unavailable;
      }
    } catch (_error) {
      if (!pendingOnly && marker === generation) status.textContent = text.unavailable;
    } finally { release(marker); }
  }

  if (typeof billing.addListener === 'function') {
    Promise.resolve(billing.addListener('supportResume',recover)).catch(function(){});
  }

  checkout(null,true);
})();
