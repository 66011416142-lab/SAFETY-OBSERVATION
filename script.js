// รอให้หน้าเว็บไซต์โหลดเสร็จก่อน
document.addEventListener("DOMContentLoaded", function () {

    // เลือกปุ่มรายงานทั้งสองปุ่ม
    const reportButtons = document.querySelectorAll(".report-card button");

    // เมื่อกดปุ่มใดปุ่มหนึ่ง
    reportButtons.forEach(function (button, index) {

        button.addEventListener("click", function () {

            // กำหนดประเภทของรายงาน
            let reportType = index === 0
                ? "Unsafe Condition"
                : "Unsafe Action";

            // แสดงข้อความแจ้งเตือน
            alert(
                "คุณเลือกประเภทการรายงาน: " + reportType +
                "\n\nระบบกำลังเตรียมแบบฟอร์มรายงาน"
            );

        });

    });

});
