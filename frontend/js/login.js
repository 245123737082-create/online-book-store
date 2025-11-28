document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("form");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.querySelector("#email").value;
        const password = document.querySelector("#password").value;

        try {
            const res = await fetch("http://localhost:5000/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("Login Successful!");

                // Save user so dashboard can read it
                localStorage.setItem("user", JSON.stringify(data.user));

                // ⬅️ DIRECT REDIRECT TO BUY & SELL PAGE
                window.location.href = "main.html";
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert("Server error");
        }
    });
});
