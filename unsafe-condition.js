
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwIXUggQRg6PIG9OKGAgxMpngxGyt6F5Fz9DITcB6YjDi7kiqCVW7P78OfRbvDcB6TH/exec";

document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("conditionForm");
    const message = document.getElementById("form-message");
    const button = document.getElementById("submit-button");
    const reportNoInput = document.getElementById("conditionNo");
    const dateInput = document.getElementById("conditionDate");
    const timeInput = document.getElementById("conditionTime");
const imageInput = document.getElementById("beforePhoto");    const imagePreview = document.getElementById("imagePreview");

    function pad(number) {
        return String(number).padStart(2, "0");
    }

    function setCurrentDateTime() {
        const now = new Date();

        dateInput.value =
            `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

        timeInput.value =
            `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    }

    function generateReportNo() {
        const now = new Date();

        return "CON-" +
            now.getFullYear() +
            pad(now.getMonth() + 1) +
            pad(now.getDate()) +
            "-" +
            pad(now.getHours()) +
            pad(now.getMinutes()) +
            pad(now.getSeconds());
    }

    // แสดงเลขรายงานทันทีเมื่อเปิดหน้า
    reportNoInput.value = generateReportNo();
    setCurrentDateTime();

    // แสดงตัวอย่างรูปภาพ
   imageInput.addEventListener("change", function () {
        imagePreview.innerHTML = "";

        const file = imageInput.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert("รูปภาพต้องมีขนาดไม่เกิน 5 MB");
            imageInput.value = "";
            return;
        }

        const img = document.createElement("img");
        img.src = URL.createObjectURL(file);
        img.style.maxWidth = "200px";
        img.style.marginTop = "10px";
        img.style.borderRadius = "8px";

        imagePreview.appendChild(img);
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

    // ส่งรายงาน
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        button.disabled = true;
        button.textContent = "กำลังส่งรายงาน...";
        message.textContent = "กำลังบันทึกข้อมูล กรุณารอสักครู่";
        message.style.color = "#087FC2";

        try {
            const image = await readImage(imageInput.files[0]);


const data = {
    reportNo: reportNoInput.value,
    reportType: "Unsafe Condition",
    reporterName: document.getElementById("reporterName").value.trim(),
    position: document.getElementById("position").value,
    date: dateInput.value,
    time: timeInput.value,
    location: document.getElementById("location").value.trim(),
    hazardType: document.getElementById("hazardType").value,
    category: document.getElementById("category").value,
    description: document.getElementById("description").value.trim(),
    image: image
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
                throw new Error(result.message || "ไม่สามารถบันทึกรายงานได้");
            }

            message.textContent =
                "ส่งรายงานสำเร็จ เลขที่รายงาน: " + result.reportNo;
            message.style.color = "green";

            form.reset();
            imagePreview.innerHTML = "";
            reportNoInput.value = generateReportNo();
            setCurrentDateTime();

        } catch (error) {
            message.textContent = "เกิดข้อผิดพลาด: " + error.message;
            message.style.color = "red";
        }

        button.disabled = false;
        button.textContent = "ส่งรายงาน";
    });

    // ระบบค้นหารายงาน Unsafe Condition
    const searchInput = document.getElementById("searchCondition");
    const conditionList = document.getElementById("conditionList");

const hazardTypeSelect = document.getElementById("hazardType");
const categorySelect = document.getElementById("category");

const hazardCategories = {
    "อันตรายทางกายภาพ": [
        "เสียงดัง",
        "ความร้อน",
        "แสงสว่างไม่เพียงพอ",
        "ไฟฟ้าและอุปกรณ์ไฟฟ้า",
        "พื้นลื่นหรือพื้นต่างระดับ",
        "วัสดุตกหล่น",
        "อื่น ๆ"
    ],
    "อันตรายจากสารเคมี": [
        "ฝุ่นจากการทำงาน",
        "ควันและไอระเหย",
        "ก๊าซอันตราย",
        "สารเคมีหกรั่วไหล",
        "การจัดเก็บสารเคมีไม่เหมาะสม",
        "อื่น ๆ"
    ],
    "อันตรายทางชีวภาพ": [
        "ยุงและแมลงพาหะนำโรค",
        "น้ำขัง",
        "เชื้อรา",
        "เชื้อโรค",
        "น้ำเสียและสิ่งปฏิกูล",
        "อื่น ๆ"
    ],
    "อันตรายทางจิตใจ": [
        "ภาระงานมากเกินไป",
        "ความเร่งรีบในการทำงาน",
        "พักผ่อนไม่เพียงพอ",
        "ความขัดแย้งในการทำงาน",
        "อื่น ๆ"
    ],
    "อันตรายต่อสุขภาพและการยศาสตร์": [
        "การยกหรือเคลื่อนย้ายของหนัก",
        "ท่าทางการทำงานไม่เหมาะสม",
        "การทำงานซ้ำ ๆ",
        "การยืนหรือนั่งเป็นเวลานาน",
        "อื่น ๆ"
    ]
};

hazardTypeSelect.addEventListener("change", function () {
    const selectedType = this.value;
    const categories = hazardCategories[selectedType] || [];

    categorySelect.innerHTML =
        '<option value="">-- เลือกหัวข้อที่พบ --</option>';

    categories.forEach(category => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });

    categorySelect.disabled = categories.length === 0;
});

    let searchTimer;

    
async function searchConditionReports() {
    const keyword = searchInput.value.trim();

    if (!keyword) {
        conditionList.innerHTML = "";
        return;
    }

    conditionList.textContent = "กำลังค้นหารายงาน...";

    try {
        const response = await fetch(SCRIPT_URL, {
            method: "POST",
            body: JSON.stringify({
                action: "searchReports",
                reportType: "Unsafe Condition",
                keyword: keyword
            })
        });

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "ค้นหาไม่สำเร็จ");
        }

        conditionList.innerHTML = "";

        if (result.reports.length === 0) {
            conditionList.textContent = "ไม่พบรายงานที่ค้นหา";
            return;
        }

        result.reports.forEach(report => {
            const card = document.createElement("div");

            card.style.cssText =
                "background:white;padding:15px;margin-bottom:12px;border-radius:8px;border:1px solid #ddd;";

            card.innerHTML = `
                <h4>${report.reportNo}</h4>
                <p><strong>ผู้รายงาน:</strong> ${report.reporterName || "-"}</p>
                <p><strong>ตำแหน่ง:</strong> ${report.position || "-"}</p>
                <p><strong>วันที่:</strong> ${report.date || "-"}</p>
                <p><strong>เวลา:</strong> ${report.time || "-"}</p>
                <p><strong>สถานที่:</strong> ${report.location || "-"}</p>
                <p><strong>หัวข้อ:</strong> ${report.category || "-"}</p>
                <p><strong>รายละเอียด:</strong> ${report.description || "-"}</p>
                <p><strong>สถานะ:</strong> ${report.status || "-"}</p>

                ${report.image ? `
                    <p><strong>รูปก่อนแก้ไข:</strong></p>
                   <img src="${report.image}" referrerpolicy="no-referrer"
     style="max-width:250px;border-radius:6px;"
     onerror="this.alt='ไม่สามารถโหลดรูปภาพได้';"> 
                ` : ""}

                <hr>
                <h4 style="color:#087FC2;">Correction Details / รายละเอียดการแก้ไข</h4>

                ${(report.corrections && report.corrections.length > 0)
                    ? report.corrections.map(c => `
                        <div style="background:#F1F8FC;padding:12px;margin-top:10px;border-radius:8px;">
                            <p><strong>รายละเอียดการแก้ไข:</strong> ${c.detail || "-"}</p>
                            <p><strong>ผู้รับผิดชอบ:</strong> ${c.responsible || "-"}</p>
                            <p><strong>วันที่แก้ไข:</strong> ${c.date || "-"}</p>
                            <p><strong>เวลา:</strong> ${c.time || "-"}</p>
                            <p><strong>ผู้บันทึก:</strong> ${c.username || "-"}</p>
                            ${c.afterImage ? `
                                <p><strong>รูปหลังแก้ไข:</strong></p>
                                <img src="${c.afterImage}" referrerpolicy="no-referrer"
     style="max-width:250px;border-radius:6px;"
     onerror="this.alt='ไม่สามารถโหลดรูปภาพได้';">
                            ` : ""}
                        </div>
                    `).join("")
                    : "<p>ยังไม่มีการบันทึกผลการแก้ไข</p>"
                }
            `;

            conditionList.appendChild(card);
        });

    } catch (error) {
        conditionList.textContent =
            "เกิดข้อผิดพลาด: " + error.message;
    }
}

    searchInput.addEventListener("input", function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(searchConditionReports, 400);
    });

    searchConditionReports();
});
