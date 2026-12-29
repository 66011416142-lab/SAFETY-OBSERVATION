
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwIXUggQRg6PIG9OKGAgxMpngxGyt6F5Fz9DITcB6YjDi7kiqCVW7P78OfRbvDcB6TH/exec";

document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("dashboardLoginForm");
    const passwordInput = document.getElementById("dashboardPassword");
    const toggleButton = document.getElementById("toggleDashboardPassword");
    const message = document.getElementById("loginMessage");
    const loginButton = document.getElementById("loginButton");

    // แสดงหรือซ่อนรหัสผ่านด้วยปุ่มรูปตา
    toggleButton.addEventListener("click", function () {
        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            toggleButton.textContent = "🙈";
        } else {
            passwordInput.type = "password";
            toggleButton.textContent = "👁";
        }
    });

    // ตรวจสอบรหัสผ่าน Dashboard
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const password = passwordInput.value.trim();

        loginButton.disabled = true;
        message.textContent = "กำลังตรวจสอบรหัสผ่าน...";

        try {
            const response = await fetch(SCRIPT_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: JSON.stringify({
                    action: "verifyDashboardPassword",
                    password: password
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || "รหัสผ่านไม่ถูกต้อง");
            }

            // ส่ง Token ไปยังหน้า Dashboard
            sessionStorage.setItem("dashboardToken", result.token);

            window.location.href = "dashboard.html";

        } catch (error) {
            message.textContent = error.message || "ไม่สามารถเข้าสู่ระบบได้";
        }

        loginButton.disabled = false;
    });

});
