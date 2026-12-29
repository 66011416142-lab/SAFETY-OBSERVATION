
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwIXUggQRg6PIG9OKGAgxMpngxGyt6F5Fz9DITcB6YjDi7kiqCVW7P78OfRbvDcB6TH/exec";

const STORAGE_KEY = "neo727_unsafe_actions";
let selectedImages = [];
// หมวดหมู่ Unsafe Condition
const conditionCategories = {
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

// หมวดหมู่ Unsafe Action
const actionCategories = [
    "Personal Protective Equipment (PPE) – อุปกรณ์ป้องกันส่วนบุคคล",
    "Tools and Equipment – เครื่องมือและอุปกรณ์",
    "Work Procedures – ขั้นตอนและวิธีการทำงาน",
    "Workplace Organization – การจัดพื้นที่ทำงาน",
    "Unsafe Behavior – พฤติกรรมการทำงานที่ไม่ปลอดภัย"
];

function getActions() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
        return [];
    }
}

function saveActions(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getLocalDateTime() {
    const now = new Date();
    const local = new Date(
        now.getTime() - now.getTimezoneOffset() * 60000
    ).toISOString();

    return {
        date: local.slice(0, 10),
        time: local.slice(11, 16)
    };
}

function generateReportNo(type) {
    const now = new Date();

    const date =
        now.getFullYear() +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0");

    if (type === "Unsafe Condition") {
        const time =
            String(now.getHours()).padStart(2, "0") +
            String(now.getMinutes()).padStart(2, "0") +
            String(now.getSeconds()).padStart(2, "0");

        return `CON-${date}-${time}`;
    }

    const prefix = `ACT-${date}-`;

    const numbers = getActions()
        .map(item => item.id || "")
        .filter(id => id.startsWith(prefix))
        .map(id => Number(id.replace(prefix, "")))
        .filter(number => Number.isInteger(number) && number > 0);

    const next = numbers.length
        ? Math.max(...numbers) + 1
        : 1;

    return prefix + String(next).padStart(3, "0");
}

function setDefaultValues() {
    const dateTime = getLocalDateTime();

    document.getElementById("reportDate").value = dateTime.date;
    document.getElementById("reportTime").value = dateTime.time;

    updateReportNo();
}

function updateReportNo() {
    const type = document.getElementById("reportType").value;
    const input = document.getElementById("reportNo");

    input.value = type ? generateReportNo(type) : "";
}

function updateCategories() {
    const type = document.getElementById("reportType").value;
    const hazardType = document.getElementById("hazardType");
    const conditionFields = document.getElementById("conditionFields");
    const category = document.getElementById("category");
    const categoryLabel = document.getElementById("categoryLabel");

    conditionFields.hidden = type !== "Unsafe Condition";
    hazardType.required = type === "Unsafe Condition";

    category.innerHTML =
        '<option value="">-- เลือกหัวข้อที่พบ --</option>';

    if (type === "Unsafe Action") {
        categoryLabel.textContent =
            "Observation Category / หัวข้อการกระทำที่ไม่ปลอดภัย";

        actionCategories.forEach(item => {
            const option = document.createElement("option");
            option.value = item;
            option.textContent = item;
            category.appendChild(option);
        });
    }

    if (type === "Unsafe Condition") {
        categoryLabel.textContent =
            "Observation Category / หัวข้อสภาพการณ์ที่ไม่ปลอดภัย";

        const items = conditionCategories[hazardType.value] || [];

        items.forEach(item => {
            const option = document.createElement("option");
            option.value = item;
            option.textContent = item;
            category.appendChild(option);
        });
    }
}

function compressImage(file) {
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith("image/")) {
            reject(new Error("กรุณาเลือกไฟล์รูปภาพ"));
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            reject(new Error("รูปภาพต้องมีขนาดไม่เกิน 5 MB"));
            return;
        }

        const reader = new FileReader();

        reader.onerror = () => reject(
            new Error("ไม่สามารถอ่านรูปภาพได้")
        );

        reader.onload = event => {
            const img = new Image();

            img.onerror = () => reject(
                new Error("ไม่สามารถเปิดรูปภาพได้")
            );

            img.onload = () => {
                const maxSize = 1000;
                let width = img.width;
                let height = img.height;

                if (width > maxSize || height > maxSize) {
                    const ratio = Math.min(
                        maxSize / width,
                        maxSize / height
                    );

                    width *= ratio;
                    height *= ratio;
                }

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, width, height);

                resolve(canvas.toDataURL("image/jpeg", 0.7));
            };

            img.src = event.target.result;
        };

        reader.readAsDataURL(file);
    });
}

// เลือกประเภทการรายงาน
document.getElementById("reportType")
    .addEventListener("change", function () {
        updateCategories();
        updateReportNo();
    });

// เลือกประเภทอันตราย
document.getElementById("hazardType")
    .addEventListener("change", updateCategories);


// เลือกรูปภาพก่อนแก้ไข จำนวน 1–8 รูป
document.getElementById("beforePhoto")
    .addEventListener("change", async function () {
        const preview = document.getElementById("imagePreview");
        selectedImages = [];
        preview.innerHTML = "";

        const files = Array.from(this.files);

        if (files.length > 8) {
            alert("กรุณาเลือกภาพไม่เกิน 8 รูป");
            this.value = "";
            return;
        }

        if (files.length === 0) return;

        try {
            for (const file of files) {
                const compressed = await compressImage(file);
                selectedImages.push(compressed);

                const img = document.createElement("img");
                img.src = compressed;
                img.alt = "Before correction";

                preview.appendChild(img);
            }
        } catch (error) {
            alert(error.message);
            selectedImages = [];
            preview.innerHTML = "";
            this.value = "";
        }
    });


// ส่งรายงาน
document.getElementById("reportForm")
    .addEventListener("submit", async function (event) {
        event.preventDefault();

        const button = document.getElementById("submit-button");
        const message = document.getElementById("form-message");

if (selectedImages.length < 1 || selectedImages.length > 8) {
    alert("กรุณาแนบรูปภาพจำนวน 1–8 รูป");
    return;
}
        const type = document.getElementById("reportType").value;

        if (!type) {
            alert("กรุณาเลือกประเภทการรายงาน");
            return;
        }

        const reportNo = document.getElementById("reportNo").value;

        const data = {
            reportNo: reportNo,
            reportType: type,
            reporterName: document.getElementById("reporterName").value.trim(),
            position: document.getElementById("position").value,
            date: document.getElementById("reportDate").value,
            time: document.getElementById("reportTime").value,
            location: document.getElementById("location").value.trim(),
            category: document.getElementById("category").value,
            description: document.getElementById("description").value.trim(),
            images: selectedImages
        };

        if (type === "Unsafe Condition") {
            data.hazardType = document.getElementById("hazardType").value;
        }

        button.disabled = true;
        button.textContent = "กำลังบันทึก...";
        message.textContent = "กำลังส่งข้อมูล กรุณารอสักครู่";

        try {
            const response = await fetch(SCRIPT_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (!result.success) {
                throw new Error(
                    result.message || "บันทึกข้อมูลไม่สำเร็จ"
                );
            }

            // เก็บเลขที่รายงาน Unsafe Action
            // เพื่อให้ระบบสร้างเลขลำดับถัดไปได้
            if (type === "Unsafe Action") {
                const actions = getActions();

                actions.push({
                    id: reportNo,
                    reporterName: data.reporterName,
                    position: data.position,
                    date: data.date,
                    time: data.time,
                    location: data.location,
                    category: data.category,
                    description: data.description
                });

                saveActions(actions);
            }

            message.textContent =
                "บันทึกรายงานเรียบร้อยแล้ว เลขที่รายงาน: " + reportNo;

            alert(
                "ส่งรายงานเรียบร้อยแล้ว\nเลขที่รายงาน: " + reportNo
            );

            this.reset();
            selectedImages = [];

            document.getElementById("imagePreview").innerHTML = "";
            document.getElementById("hazardType").required = false;

            updateCategories();
            setDefaultValues();

        } catch (error) {
            message.textContent = "เกิดข้อผิดพลาด: " + error.message;
            alert("ส่งรายงานไม่สำเร็จ: " + error.message);
        } finally {
            button.disabled = false;
            button.textContent = "Submit Report / ส่งรายงาน";
        }
    });

// เริ่มต้นหน้า
updateCategories();
setDefaultValues();
