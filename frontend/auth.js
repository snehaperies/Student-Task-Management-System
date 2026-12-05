// Check student login session

async function checkLogin() {

    try {

        const response = await fetch("../backend/check_session.php");

        const result = await response.json();

        if (!result.loggedIn) {

            window.location.href = "login.html";

            return;

        }

        document.querySelector("header h1").textContent =
            "Welcome, " + result.studentName;

    } catch (error) {

        console.error("Session checking failed:", error);

        window.location.href = "login.html";

    }

}

checkLogin();


// Logout student

async function logoutStudent() {

    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    try {

        const response = await fetch("../backend/logout.php");

        const result = await response.json();

        if (result.success) {

            window.location.href = "login.html";

        }

    } catch (error) {

        alert("Logout failed!");

    }

}