const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const loginData = {
        email: document.getElementById("loginEmail").value.trim(),
        password: document.getElementById("loginPassword").value
    };

    try {

        const response = await fetch("../backend/login.php", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(loginData)

        });

        const result = await response.json();

        if (result.success) {

            alert("Login successful!");

            window.location.href = "index.html";

        } else {

            alert(result.message);

        }

    } catch (error) {

        console.error("Login error:", error);

        alert("Unable to login.");

    }

});