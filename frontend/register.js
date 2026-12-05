const registerForm = document.getElementById("registerForm");

registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const userData = {
        studentName: document.getElementById("regName").value.trim(),
        studentId: document.getElementById("regStudentId").value.trim(),
        email: document.getElementById("regEmail").value.trim(),
        password: document.getElementById("regPassword").value
    };

    try {
        const response = await fetch("../backend/register.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(userData)
        });

        const result = await response.json();

        if (result.success) {
            alert("Registration successful!");
            window.location.href = "login.html";
        } else {
            alert(result.message);
        }

    } catch (error) {
        console.error("Registration error:", error);
        alert("Unable to register. Please try again.");
    }
});
const showPassword = document.getElementById("showPassword");

showPassword.addEventListener("change", function() {

    const passwordInput = document.getElementById("regPassword");

    passwordInput.type = this.checked ? "text" : "password";

});