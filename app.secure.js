document.addEventListener('DOMContentLoaded', () => {
    const commentsContainer = document.getElementById('comments-container');
    const commentForm = document.getElementById('comment-form');
    const nameInput = document.getElementById('name-input');
    const commentInput = document.getElementById('comment-input');

    // ฟังก์ชันสำหรับ sanitize string เพื่อป้องกัน XSS
    const sanitize = (str) => {
        const temp = document.createElement('div'); // สร้าง element ชั่วคราว
        temp.textContent = str; // ใช้ textContent เพื่อกำหนดค่า ซึ่งจะแปลง HTML entities
        return temp.innerHTML; // คืนค่าเป็น HTML string ที่ปลอดภัย
    };

    function displayComments(comments) {
        commentsContainer.innerHTML = ''; // ล้างเนื้อหาเก่าออก
        comments.forEach(comment => {
            const commentElement = document.createElement('div');
            const safeName = sanitize(comment.name); // sanitize ชื่อคอมเมนต์
            const safeText = sanitize(comment.text); // sanitize ข้อความคอมเมนต์
            // ใช้ innerHTML กับข้อมูลที่ sanitize แล้ว
            commentElement.innerHTML = `<strong>${safeName}:</strong> ${safeText}`;
            commentsContainer.appendChild(commentElement); // เพิ่มคอมเมนต์ลงใน DOM
        });
    }

    async function fetchComments() {
        try {
            // ดึงข้อมูลคอมเมนต์จาก json-server
            const response = await fetch('http://localhost:3000/comments');
            const data = await response.json(); // แปลง response เป็น JSON
            displayComments(data); // แสดงผลคอมเมนต์ที่ได้มา
        } catch (err) {
            console.error('โหลดคอมเมนต์ไม่สำเร็จ:', err); // ดักจับข้อผิดพลาดในการโหลด
        }
    }

    commentForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // ป้องกันการรีโหลดหน้าเว็บเมื่อ submit ฟอร์ม

        const name = nameInput.value.trim(); // ดึงค่าชื่อและลบช่องว่าง
        const text = commentInput.value.trim(); // ดึงค่าข้อความและลบช่องว่าง

        if (!name || !text) return; // ไม่ทำอะไรถ้าชื่อหรือข้อความว่างเปล่า

        const newComment = {
            name,
            text
        };

        try {
            // ส่งข้อมูลคอมเมนต์ใหม่ไปยัง json-server ด้วย method POST
            const response = await fetch('http://localhost:3000/comments', {
                method: 'POST', // ระบุว่าเป็นคำขอ POST
                headers: {
                    'Content-Type': 'application/json' // ระบุว่าเนื้อหาที่ส่งเป็น JSON
                },
                body: JSON.stringify(newComment) // แปลง JavaScript object เป็น JSON string
            });

            if (response.ok) { // ตรวจสอบว่าคำขอ POST สำเร็จหรือไม่ (HTTP status 200-299)
                // ถ้าบันทึกสำเร็จ ให้ดึงข้อมูลคอมเมนต์ล่าสุดมาแสดงอีกครั้ง
                await fetchComments();
                nameInput.value = ''; // เคลียร์ช่อง input ชื่อ
                commentInput.value = ''; // เคลียร์ช่อง textarea ข้อความ
            } else {
                console.error('บันทึกคอมเมนต์ไม่สำเร็จ:', response.statusText); // แจ้งข้อผิดพลาดถ้าไม่สำเร็จ
            }
        } catch (err) {
            console.error('เกิดข้อผิดพลาดในการส่งคอมเมนต์:', err); // ดักจับข้อผิดพลาดในการส่ง
        }
    });

    fetchComments(); // โหลดคอมเมนต์เมื่อหน้าเว็บโหลดเสร็จครั้งแรก
});