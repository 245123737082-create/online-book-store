fetch("http://localhost:5000/books")
    .then(r => r.json())
    .then(books => {
        const list = document.getElementById("book-list");

        books.forEach(book => {
            list.innerHTML += `
                <div class='card'>
                    <img src="${book.image}" alt="Book">
                    <h3>${book.title}</h3>
                    <p>${book.author}</p>
                    <p>₹${book.price}</p>
                    <button class="btn" onclick="addToCart('${book._id}')">Add to Cart</button>
                </div>
            `;
        });
    });

function addToCart(id) {
    fetch("http://localhost:5000/cart/" + id, { method: "POST" })
        .then(r => r.json())
        .then(() => alert("Added to cart"));
}
