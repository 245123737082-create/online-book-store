// frontend/js/catalogue.js
// Catalogue + dashboard + seeding (10 books per dept) + cart support (localStorage)

const Storage = {
  booksKey: 'books_v2', // use v2 so old data won't conflict
  cartKey: 'cart_v2',
  soldKey: 'sold_v2', // books listed by users (sell form)
  loadBooks() {
    try { return JSON.parse(localStorage.getItem(this.booksKey) || '[]'); }
    catch(e){ return []; }
  },
  saveBooks(arr) { localStorage.setItem(this.booksKey, JSON.stringify(arr || [])); },
  loadCart() {
    try { return JSON.parse(localStorage.getItem(this.cartKey) || '[]'); }
    catch(e){ return []; }
  },
  saveCart(arr) { localStorage.setItem(this.cartKey, JSON.stringify(arr || [])); },
  loadSold() { try { return JSON.parse(localStorage.getItem(this.soldKey) || '[]'); } catch(e){ return []; } },
  saveSold(arr) { localStorage.setItem(this.soldKey, JSON.stringify(arr || [])); }
};

function uid(prefix='b'){ return prefix + Math.floor(Math.random()*1e9).toString(36); }
function escapeHtml(s){ return String(s||'').replace(/[&<>"'`]/g, c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','`':'&#96;'
})[c]); }

// Create 10 seed books per dept with book-style placeholder covers
function seedDemoBooks() {
  const existing = Storage.loadBooks();
  if (existing && existing.length>0) return;

  const depts = ['CSE','ECE','EEE','CIVIL','MECH'];
  const baseTitles = {
    CSE: ['Intro to Algorithms','Data Structures','Operating Systems','Computer Networks','DBMS','Theory of Computation','Compiler Design','Software Engineering','Web Technologies','AI Basics'],
    ECE: ['Digital Logic','Signals & Systems','Microprocessors','Communication Systems','Control Systems','VLSI Design','Analog Electronics','Digital Communications','Embedded Systems','Optical Communications'],
    EEE: ['Circuit Theory','Power Systems','Electronics I','Electrical Machines','Power Electronics','Control Theory','Measurements','Signals and Systems','Transmission Lines','Instrumentation'],
    CIVIL: ['Strength of Materials','Concrete Technology','Structural Analysis','Geotechnical Engineering','Fluid Mechanics','Surveying','Transportation Engineering','Construction Management','Hydraulics','Environmental Engineering'],
    MECH: ['Thermodynamics','Mechanics of Materials','Machine Design','Fluid Mechanics','Heat Transfer','Manufacturing Processes','Dynamics','Kinematics','Automobile Engineering','Robotics Basics']
  };

  const authors = ['A. Kumar','B. Rao','C. Patel','D. Iyer','E. Singh','F. Gupta','G. Sharma','H. Nair','I. Das','J. Mehta'];

  const out = [];
  depts.forEach(dept => {
    for (let i=0;i<10;i++){
      const title = baseTitles[dept][i % baseTitles[dept].length] + (i?` — Vol ${i+1}`:'');
      const author = authors[i % authors.length];
      // Book-like placeholder (navy background, gold text) with short title printed
      const cover = `https://placehold.co/400x300/071933/ffd100?text=${encodeURIComponent(title)}`;
      const price = Math.round(150 + Math.random()*200); // 150-350
      out.push({
        id: uid(),
        title,
        author,
        price,
        dept,
        cover
      });
    }
  });

  Storage.saveBooks(out);
}

// parse dept param from URL
function currentDept() {
  try {
    const url = new URL(window.location.href);
    return url.searchParams.get('dept');
  } catch(e){ return null; }
}

// Render helpers
function renderEmpty(msg) {
  const empty = document.getElementById('empty');
  const grid = document.getElementById('grid');
  if (empty) { empty.style.display = 'block'; empty.textContent = msg || 'No items found.'; }
  if (grid) grid.innerHTML = '';
}

function renderGrid(books){
  const grid = document.getElementById('grid');
  if (!grid) return;
  grid.innerHTML = '';
  books.forEach(book => {
    const card = document.createElement('div');
    card.className = 'catalog-card';
    card.innerHTML = `
      <div class="card-cover"><img src="${escapeHtml(book.cover)}" alt="${escapeHtml(book.title)}" /></div>
      <div class="card-body">
        <div class="card-title">${escapeHtml(book.title)}</div>
        <div class="card-author">By ${escapeHtml(book.author)}</div>
        <div class="card-meta">Dept: ${escapeHtml(book.dept)} • ₹${Number(book.price||0)}</div>
        <div class="card-actions">
          <button class="btn btn-primary view-btn" data-id="${escapeHtml(book.id)}">View</button>
          <button class="btn btn-accent addcart-btn" data-id="${escapeHtml(book.id)}">Add to cart</button>
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Add to cart
function addToCart(bookId) {
  const all = Storage.loadBooks();
  const item = all.find(b => b.id === bookId);
  if (!item) { alert('Book not found'); return; }
  const cart = Storage.loadCart();
  cart.push(item);
  Storage.saveCart(cart);
  updateCartCount();
  // small UX
  const t = document.querySelector(`button.addcart-btn[data-id="${bookId}"]`);
  if (t) { t.textContent = 'Added'; setTimeout(()=>t.textContent='Add to cart',900); }
}

// Update small cart count element (id=cartCount)
function updateCartCount(){
  const el = document.getElementById('cartCount');
  if (!el) return;
  const c = Storage.loadCart().length;
  el.textContent = c;
}

// Render department label
function updateDeptLabel(dept) {
  const el = document.getElementById('deptLabel');
  if (el) el.textContent = dept ? `Department: ${dept}` : 'All Departments';
}

// Dashboard render (element id #adminDashboard expected)
function renderDashboard() {
  const dash = document.getElementById('adminDashboard');
  if (!dash) return; // skip if not present
  const books = Storage.loadBooks();
  const cart = Storage.loadCart();
  const sold = Storage.loadSold();

  // counts by dept
  const counts = books.reduce((acc,b) => {
    acc[b.dept] = (acc[b.dept]||0)+1; return acc;
  }, {});

  dash.innerHTML = `
    <div class="dash-block">
      <h3>Marketplace Dashboard</h3>
      <div class="dash-item">Total Books: <strong>${books.length}</strong></div>
      <div class="dash-item">Listed by Users: <strong>${sold.length}</strong></div>
      <div class="dash-item">In Cart: <strong id="dashCartCount">${cart.length}</strong></div>
      <div class="dash-depts"></div>
      <div class="dash-actions">
        <button class="btn btn-small" id="viewCartBtn">View Cart</button>
        <button class="btn btn-small" id="clearCartBtn">Clear Cart</button>
      </div>
      <div id="dashCartList" class="dash-cartlist"></div>
    </div>
  `;

  const deptsEl = dash.querySelector('.dash-depts');
  for (const d of Object.keys(counts)) {
    const row = document.createElement('div');
    row.textContent = `${d}: ${counts[d]}`;
    deptsEl.appendChild(row);
  }

  dash.querySelector('#viewCartBtn').addEventListener('click', ()=> showCartModal());
  dash.querySelector('#clearCartBtn').addEventListener('click', ()=> {
    if (!confirm('Clear cart?')) return;
    Storage.saveCart([]);
    updateCartCount();
    renderDashboard();
    alert('Cart cleared');
  });

  // populate cart list snippet
  const list = dash.querySelector('#dashCartList');
  list.innerHTML = '';
  if (cart.length===0) { list.textContent = 'Cart is empty.'; }
  else {
    cart.forEach(it=>{
      const r = document.createElement('div');
      r.className = 'dash-cart-item';
      r.innerHTML = `<strong>${escapeHtml(it.title)}</strong> — ₹${it.price}`;
      list.appendChild(r);
    });
  }
}

// small modal/redirect to view cart - you may replace with full cart page
function showCartModal(){
  const cart = Storage.loadCart();
  if (!cart.length) { alert('Cart is empty'); return; }
  // build simple summary
  let s = 'Cart items:\\n\\n';
  cart.forEach((c,i)=> s += `${i+1}. ${c.title} — ₹${c.price}\\n`);
  s += `\\nTotal: ₹${cart.reduce((a,b)=>a+(Number(b.price)||0),0)}`;
  alert(s);
}

// small "View" button action (opens lightweight detail)
function showBookDetail(bookId) {
  const all = Storage.loadBooks();
  const b = all.find(x=>x.id===bookId);
  if (!b) { alert('Not found'); return; }
  // show quickly in alert (you can replace with modal)
  alert(`${b.title}\\nBy ${b.author}\\nDept: ${b.dept}\\nPrice: ₹${b.price}`);
}

// Main render flow
function renderCataloguePage(){
  seedDemoBooks();
  const dept = currentDept();
  updateDeptLabel(dept);

  let books = Storage.loadBooks() || [];
  // include user sold items as well
  const sold = Storage.loadSold();
  if (sold && sold.length) books = books.concat(sold);

  if (dept) books = books.filter(b => (b.dept||'').toUpperCase() === dept.toUpperCase());

  if (!books.length) renderEmpty('No books found.');
  else renderGrid(books);

  // delegates
  const grid = document.getElementById('grid');
  if (grid) {
    grid.addEventListener('click', function(e){
      const add = e.target.closest('.addcart-btn');
      if (add) { addToCart(add.dataset.id); return; }
      const view = e.target.closest('.view-btn');
      if (view) { showBookDetail(view.dataset.id); return; }
    });
  }

  updateCartCount();
  renderDashboard();
}

// Utility: If a user sold a book via sell form, add to sold array
// Exposed for other scripts to call: window.addSoldBook(bookObject)
function addSoldBook(bookObj){
  const sold = Storage.loadSold();
  sold.push(bookObj);
  Storage.saveSold(sold);
  renderCataloguePage();
}

// remove any accidental inline-data collision
document.addEventListener('DOMContentLoaded', () => {
  try { renderCataloguePage(); } catch(e){ console.error(e); }
});

// expose helpers globally for other front-end pages (sell form can call window.addSoldBook)
window.bookhub = {
  addSoldBook,
  getCartCount: () => Storage.loadCart().length,
  getBooks: () => Storage.loadBooks()
};
