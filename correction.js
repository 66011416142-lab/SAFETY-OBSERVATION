
// URL Google Apps Script
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwIXUggQRg6PIG9OKGAgxMpngxGyt6F5Fz9DITcB6YjDi7kiqCVW7P78OfRbvDcB6TH/exec";

// เก็บสิทธิ์ไว้ในหน่วยความจำของหน้าเว็บ
let correctionSession = null;

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("correction-login-form");
    const correctionForm = document.getElementById("correction-form");

    const loginSection = document.getElementById("correction-login");
    const formSection = document.getElementById("correction-form-section");

    const loginMessage = document.getElementById("correction-login-message");
const passwordInput = document.getElementById("correction-password");
    const togglePassword = document.getElementById("toggle-password");

    togglePassword.addEventListener("click", function () {
        passwordInput.type =
            passwordInput.type === "password" ? "text" : "password";
    });
    const searchReportBtn = document.getElementById("search-report-btn");
    const reportNoInput = document.getElementById("report-no");
    const reportResult = document.getElementById("report-result");

    // ค้นหารายงาน
    searchReportBtn.addEventListener("click", async function () {
        const reportNo = reportNoInput.value.trim();

        if (!reportNo) {
            alert("กรุณากรอกเลขที่รายงาน");
            return;
        }

        reportResult.innerHTML = "กำลังค้นหารายงาน...";

        try {
            const response = await fetch(SCRIPT_URL, {
                method: "POST",
                body: JSON.stringify({
                    action: "searchReport",
                    reportNo: reportNo
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message);
            }

            const report = result.report;

            reportResult.innerHTML = `
                <h3>ข้อมูลรายงาน</h3>
                <p>เลขที่รายงาน: ${report.reportNo}</p>
                <p>ประเภท: ${report.reportType}</p>
                <p>ผู้รายงาน: ${report.reporterName}</p>
                <p>ตำแหน่ง: ${report.position}</p>
                <p>วันที่: ${report.date}</p>
                <p>เวลา: ${report.time}</p>
                <p>สถานที่: ${report.location}</p>
                <p>หัวข้อที่พบ: ${report.category}</p>
                <p>รายละเอียด: ${report.description}</p>
                <p>สถานะ: ${report.status}</p>
                ${report.image ? `<p>รูปก่อนแก้ไข:</p><img src="${report.image}" style="max-width:250px;">` : ""}
            `;

        } catch (error) {
            reportResult.innerHTML = "";
            alert(error.message || "ค้นหารายงานไม่สำเร็จ");
        }
    });
    // ตรวจสอบรหัสผ่าน
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const password = document.getElementById("correction-password").value;
        const button = loginForm.querySelector("button");

        button.disabled = true;
        loginMessage.textContent = "กำลังตรวจสอบรหัสผ่าน...";

        try {
            const response = await fetch(SCRIPT_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: JSON.stringify({
                    action: "verifyCorrectionPassword",
                    password: password
                })
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || "รหัสผ่านไม่ถูกต้อง");
            }

            correctionSession = {
                username: result.username,
                password: password
            };

            loginSection.hidden = true;
            formSection.hidden = false;

            loginForm.reset();
            loginMessage.textContent = "";

        } catch (error) {
            loginMessage.textContent = error.message;
        }

        button.disabled = false;
    });

    // แปลงรูปภาพเป็น Base64
    function readImage(file) {
        return new Promise(function (resolve, reject) {
            if (!file) {
                resolve("");
                return;
            }

            const reader = new FileReader();

            reader.onload = function () {
                resolve(reader.result);
            };

            reader.onerror = function () {
                reject(new Error("ไม่สามารถอ่านรูปภาพได้"));
            };

            reader.readAsDataURL(file);
        });
    }

    // บันทึกผลการแก้ไข
    correctionForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!correctionSession) {
            alert("กรุณาตรวจสอบรหัสผ่านก่อน");
            return;
        }

        const button = correctionForm.querySelector("button");
        button.disabled = true;
        button.textContent = "กำลังบันทึก...";

        try {
const files = Array.from(
    document.getElementById("after-photo").files
);

if (files.length === 0) {
    throw new Error("กรุณาเลือกรูปภาพอย่างน้อย 1 รูป");
}

const images = await Promise.all(
    files.map(file => readImage(file))
);

const data = {
    action: "saveCorrection",
    username: correctionSession.username,
    password: correctionSession.password,

    reportNo: document.getElementById("report-no").value.trim(),
    detail: document.getElementById("correction-detail").value.trim(),
    responsible: document.getElementById("responsible").value.trim(),
    date: document.getElementById("correction-date").value,
    time: document.getElementById("correction-time").value,
    images: images
};
        

            const response = await fetch(SCRIPT_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(result.message || "บันทึกข้อมูลไม่สำเร็จ");
            }

            alert("บันทึกผลการแก้ไขเรียบร้อยแล้ว");

            correctionForm.reset();

        } catch (error) {
            alert("เกิดข้อผิดพลาด: " + error.message);
        }

        button.disabled = false;
        button.textContent = "บันทึกผลการแก้ไข";
    });
});
 