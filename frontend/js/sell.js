// sell.js
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('sellForm');
  const coverInput = document.getElementById('cover');
  const preview = document.getElementById('preview');

  let coverData = null;
  coverInput.addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) { preview.style.display='none'; coverData=null; return; }
    const reader = new FileReader();
    reader.onload = () => {
      coverData = reader.result; // base64
      preview.src = coverData;
      preview.style.display = 'block';
    };
    reader.readAsDataURL(f);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    const author = document.getElementById('author').value.trim();
    const price = document.getElementById('price').value.trim();
    const dept = document.getElementById('dept').value;
    const contact = document.getElementById('contact').value.trim();

    if (!title || !author || !price) return alert('Please fill title, author, price.');

    const newBook = {
      id: 'local_' + Date.now(),
      title, author, price: Number(price), dept, contact,
      cover: coverData || ''
    };

    // Save locally
    const cat = loadCatalogue();
    cat.unshift(newBook);
    saveCatalogue(cat);
    alert('Book submitted — added to catalogue locally.');

    // Try backend POST (if server)
    try {
      await fetch('/api/books', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(newBook)
      });
    } catch(e){
      // ignore - offline mode
    }

    // clear form & show preview
    form.reset();
    preview.style.display='none';
    coverData = null;
  });
});

