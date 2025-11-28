// cart.js
document.addEventListener('DOMContentLoaded', () => {
  const itemsEl = document.getElementById('items');
  const totalEl = document.getElementById('total');
  const checkoutBtn = document.getElementById('checkoutBtn');

  function renderCart() {
    const cart = JSON.parse(localStorage.getItem('bookhub_cart')||'[]');
    itemsEl.innerHTML = '';
    if (!cart.length) {
      itemsEl.innerHTML = `<p class="empty">Your cart is empty — go to <a href="catalogue.html">Catalogue</a></p>`;
      totalEl.textContent = '0';
      return;
    }
    let total = 0;
    cart.forEach((c, i) => {
      total += Number(c.price || 0);
      const div = document.createElement('div');
      div.className = 'item';
      div.innerHTML = `
        <img class="cover" src="${c.cover || ''}" onerror="this.style.background='#222';this.src='';" />
        <div class="meta">
          <div class="title">${c.title}</div>
          <div class="book-meta">By ${c.author} • ${c.dept}</div>
          <div class="price">₹ ${c.price}</div>
        </div>
        <div>
          <button class="remove" data-index="${i}">Remove</button>
        </div>
      `;
      itemsEl.appendChild(div);
    });

    totalEl.textContent = total;
    // attach remove listeners
    itemsEl.querySelectorAll('.remove').forEach(btn=>{
      btn.addEventListener('click', e=>{
        const idx = Number(e.currentTarget.dataset.index);
        const cart = JSON.parse(localStorage.getItem('bookhub_cart')||'[]');
        cart.splice(idx,1);
        localStorage.setItem('bookhub_cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
      });
    });
  }

  checkoutBtn.addEventListener('click', ()=>{
    const cart = JSON.parse(localStorage.getItem('bookhub_cart')||'[]');
    if (!cart.length) return alert('Cart empty.');
    const res = completeCheckout(); // adds to purchases and clears cart
    if (res) {
      alert(`Checkout complete — total ₹${res.total}.`);
      renderCart();
      // If backend exists, try POST /api/checkout (optional)
      (async ()=>{
        try {
          await fetch('/api/checkout', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({items: cart, total: res.total}) });
        } catch(e){}
      })();
    }
  });

  renderCart();
});
