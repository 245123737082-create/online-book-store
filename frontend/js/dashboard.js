// dashboard.js
// Drop-in admin dashboard (bottom-left). No external CSS edits required.
// Save as: frontend/js/dashboard.js
(function(){
  // inject styles
  const css = `
  .ahad-root { position: fixed; left: 18px; bottom: 18px; z-index: 9999; font-family: "Playfair Display", serif; }
  .ahad-btn {
    width:64px; height:64px; border-radius:50%;
    display:flex;align-items:center;justify-content:center;
    background: linear-gradient(180deg, #ffd86b, #ffdd8a);
    color:#00153d; font-weight:900; font-size:22px; cursor:pointer;
    box-shadow: 0 8px 30px rgba(0,0,0,0.35);
    border: none;
  }
  .ahad-label { text-align:center; color:#ffd86b; font-weight:700; font-size:12px; margin-top:8px; }
  .ahad-panel {
    position: fixed; left: 18px; bottom: 90px; width: 360px; max-height:70vh;
    background: rgba(255,255,255,0.06); border-radius:14px; padding:12px; 
    backdrop-filter: blur(12px); border:1px solid rgba(255,255,255,0.14);
    box-shadow:0 18px 40px rgba(0,0,0,0.55); color: #fff; overflow:hidden;
  }
  .ahad-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
  .ahad-title { color:#ffd86b; font-size:16px; font-weight:800; }
  .ahad-close { background:transparent; border:none; color:#fff; font-size:18px; cursor:pointer; }
  .ahad-body { overflow:auto; max-height:52vh; padding-right:6px; }
  .ahad-row { display:flex; justify-content:space-between; padding:8px 6px; border-bottom:1px dashed rgba(255,255,255,0.03); }
  .ahad-row strong{ color:#ffd86b; }
  .ahad-actions { display:flex; gap:8px; margin-top:10px; justify-content:flex-end; }
  .ahad-small { background:#ffd86b; color:#00153d; border:none; padding:8px 10px; border-radius:8px; font-weight:800; cursor:pointer; }
  .ahad-list { margin-top:8px; }
  .ahad-item { padding:8px; background: rgba(0,0,0,0.18); border-radius:8px; margin-bottom:8px; }
  .ahad-item h4 { margin:0 0 4px 0; font-size:14px; color:#fff; }
  .ahad-item p { margin:0; font-size:13px; color:#e9e9e9; opacity:0.9; }
  `;
  const style = document.createElement('style');
  style.appendChild(document.createTextNode(css));
  document.head.appendChild(style);

  // helper read/write keys (supports multiple possible key names)
  const Keys = {
    books: ['books_v2','books','bookhub_catalogue','bookhub_catalogue_v2','bookhub_books'],
    cart: ['cart_v2','cart','bookhub_cart','bookhub_cart_v2'],
    purchases: ['bookhub_purchases','purchases_v2','purchases','bookhub_orders']
  };

  function readAny(keys){
    for(const k of keys){
      try{
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        const v = JSON.parse(raw);
        if(Array.isArray(v)) return {key:k, val:v};
      } catch(e){}
    }
    return {key: null, val: []};
  }

  function saveToKey(keyName, arr){
    try{ localStorage.setItem(keyName, JSON.stringify(arr || [])); }catch(e){}
  }

  // counts & lists
  function gatherData(){
    const booksObj = readAny(Keys.books);
    const cartObj = readAny(Keys.cart);
    const purchasesObj = readAny(Keys.purchases);

    const books = booksObj.val || [];
    const cart = cartObj.val || [];
    const purchases = purchasesObj.val || [];

    // books per dept
    const deptCounts = {};
    books.forEach(b => {
      const d = (b.dept || b.department || 'OTHERS').toUpperCase();
      deptCounts[d] = (deptCounts[d]||0) + 1;
    });

    return { books, cart, purchases, deptCounts, booksKey:booksObj.key, cartKey:cartObj.key, purchasesKey:purchasesObj.key };
  }

  // UI construction
  function createUI(){
    if(document.getElementById('ahad-root')) return; // already created

    const root = document.createElement('div');
    root.id = 'ahad-root';
    root.className = 'ahad-root';

    const btn = document.createElement('button');
    btn.className = 'ahad-btn';
    // initials from local user name if present
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const initials = user && user.name ? (user.name.split(' ').map(s=>s[0]).join('').slice(0,2).toUpperCase()) : 'U';
    btn.textContent = initials;
    btn.title = (user && user.name) ? user.name : 'Admin';

    const label = document.createElement('div');
    label.className = 'ahad-label';
    label.textContent = (user && user.name) ? user.name.split(' ')[0] : 'Admin';

    root.appendChild(btn);
    root.appendChild(label);
    document.body.appendChild(root);

    const panel = document.createElement('div');
    panel.className = 'ahad-panel';
    panel.id = 'ahad-panel';
    panel.style.display = 'none';
    panel.innerHTML = `
      <div class="ahad-header">
        <div class="ahad-title">Dashboard</div>
        <button class="ahad-close" id="ahad-close">✕</button>
      </div>
      <div class="ahad-body" id="ahad-body"></div>
    `;
    document.body.appendChild(panel);

    // events
    btn.addEventListener('click', ()=> togglePanel(true));
    panel.querySelector('#ahad-close').addEventListener('click', ()=> togglePanel(false));

    // click outside to close
    document.addEventListener('click', (e)=>{
      const inside = e.target.closest('.ahad-panel') || e.target.closest('.ahad-root');
      if(!inside) togglePanel(false);
    }, true);
  }

  function togglePanel(show){
    const panel = document.getElementById('ahad-panel');
    if(!panel) return;
    if(show){
      renderPanel();
      panel.style.display = 'block';
    } else {
      panel.style.display = 'none';
    }
  }

  function renderPanel(){
    const data = gatherData();
    const body = document.getElementById('ahad-body');
    body.innerHTML = '';

    // quick stats rows
    const statsWrap = document.createElement('div');
    statsWrap.innerHTML = `
      <div class="ahad-row"><div>Total Books</div><div><strong>${data.books.length}</strong></div></div>
      <div class="ahad-row"><div>In Cart</div><div><strong>${data.cart.length}</strong></div></div>
      <div class="ahad-row"><div>Purchases</div><div><strong>${data.purchases.length}</strong></div></div>
    `;
    body.appendChild(statsWrap);

    // dept counts
    const deptTitle = document.createElement('div');
    deptTitle.style.marginTop = '8px';
    deptTitle.style.fontWeight = '700';
    deptTitle.style.color = '#ffd86b';
    deptTitle.textContent = 'By Department';
    body.appendChild(deptTitle);

    const deptwrap = document.createElement('div');
    deptwrap.style.marginTop = '6px';
    for (const d of Object.keys(data.deptCounts).sort()){
      const r = document.createElement('div');
      r.className = 'ahad-row';
      r.innerHTML = `<div>${d}</div><div><strong>${data.deptCounts[d]}</strong></div>`;
      deptwrap.appendChild(r);
    }
    body.appendChild(deptwrap);

    // actions
    const actions = document.createElement('div');
    actions.className = 'ahad-actions';
    actions.innerHTML = `
      <button id="ahad-view-cart" class="ahad-small">View Cart</button>
      <button id="ahad-clear-cart" class="ahad-small">Clear Cart</button>
      <button id="ahad-clear-purchases" class="ahad-small">Clear Purchases</button>
    `;
    body.appendChild(actions);

    // recent purchases list
    const purchaseTitle = document.createElement('div');
    purchaseTitle.style.marginTop = '12px';
    purchaseTitle.style.fontWeight = '700';
    purchaseTitle.style.color = '#ffd86b';
    purchaseTitle.textContent = 'Recent Purchases';
    body.appendChild(purchaseTitle);

    const list = document.createElement('div');
    list.className = 'ahad-list';
    if(data.purchases.length===0){
      const t = document.createElement('div');
      t.style.opacity = '0.85';
      t.style.marginTop = '8px';
      t.textContent = 'No purchases yet.';
      list.appendChild(t);
    } else {
      data.purchases.slice().reverse().slice(0,8).forEach(p => {
        const it = document.createElement('div');
        it.className = 'ahad-item';
        // purchase object might be order with items + total OR a simple book
        if (Array.isArray(p.items) && p.total != null) {
          it.innerHTML = `<h4>Order ${p.id || ''} — ₹${p.total}</h4><p>${(new Date(p.date||Date.now())).toLocaleString()}</p>`;
        } else if (Array.isArray(p)) {
          it.innerHTML = `<h4>Checkout — ${p.length} items</h4><p>${(new Date()).toLocaleString()}</p>`;
        } else {
          const title = p.title || p.items?.[0]?.title || 'Purchase';
          const price = p.total || p.price || (p.items ? p.items.reduce((s,i)=>s + (i.price||0),0) : '');
          it.innerHTML = `<h4>${escapeHtml(title)}</h4><p>₹${price} • ${(new Date(p.date||Date.now())).toLocaleString()}</p>`;
        }
        list.appendChild(it);
      });
    }
    body.appendChild(list);

    // attach action handlers
    document.getElementById('ahad-view-cart').onclick = ()=> {
      if (location.pathname.includes('cart.html')) return;
      window.location.href = (location.pathname.endsWith('/') ? '' : '') + 'cart.html';
    };
    document.getElementById('ahad-clear-cart').onclick = ()=> {
      if (!confirm('Clear cart?')) return;
      const ck = readAny(Keys.cart).key || Keys.cart[0];
      saveToKey(ck, []);
      renderPanel();
      updateCartBadges();
    };
    document.getElementById('ahad-clear-purchases').onclick = ()=> {
      if (!confirm('Clear all purchases?')) return;
      const pk = readAny(Keys.purchases).key || Keys.purchases[0];
      saveToKey(pk, []);
      renderPanel();
      updateCartBadges();
    };
  }

  function updateCartBadges(){
    const cart = readAny(Keys.cart).val || [];
    const els = document.querySelectorAll('#cartCount, .cart-count, .cart-bubble');
    els.forEach(el => el.textContent = cart.length);
  }

  // initial mount
  document.addEventListener('DOMContentLoaded', ()=> {
    createUI();
    setTimeout(()=> {
      updateCartBadges();
    }, 200);
    window.addEventListener('storage', ()=> {
      try{ renderPanel(); updateCartBadges(); }catch(e){}
    });
  });

  // expose small API for external calls
  window.adminDashboard = {
    refresh: ()=> { try{ renderPanel(); updateCartBadges(); }catch(e){} }
  };

})();
