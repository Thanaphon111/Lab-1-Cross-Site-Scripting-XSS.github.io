document.addEventListener('DOMContentLoaded', () => {
    const commentsContainer = document.getElementById('comments-container');
    const commentForm = document.getElementById('comment-form');
    const nameInput = document.getElementById('name-input');
    const commentInput = document.getElementById('comment-input');

    function displayComments(comments) {
        commentsContainer.innerHTML = ''; // ล้างเนื้อหาเก่าออก
        comments.forEach(comment => {
            const commentElement = document.createElement('div');
            // ตรงนี้คือส่วนที่เสี่ยง XSS: ใช้ innerHTML โดยตรง
            commentElement.innerHTML = `<strong>${comment.name}:</strong> ${comment.text}`;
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
        e.preventDefault(); // ป้องกันการรีเฟรชหน้า
        const name = nameInput.value.trim();
        const text = commentInput.value.trim();

        if (name && text) { // ตรวจสอบว่าชื่อและข้อความไม่ว่างเปล่า
            const newComment = { name, text };

            try {
                const response = await fetch('http://localhost:3000/comments', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(newComment),
                });

                if (response.ok) { // ตรวจสอบว่าคำขอ POST สำเร็จ (HTTP status 200-299)
                    nameInput.value = ''; // เคลียร์ช่อง input ชื่อ
                    commentInput.value = ''; // เคลียร์ช่อง textarea ข้อความ
                    fetchComments(); // โหลดคอมเมนต์ใหม่ทั้งหมดเพื่ออัปเดตหน้าเว็บ
                } else {
                    alert('ไม่สามารถโพสต์ความคิดเห็นได้');
                    console.error('บันทึกคอมเมนต์ไม่สำเร็จ:', response.statusText); // แจ้งข้อผิดพลาดถ้าไม่สำเร็จ
                }
            } catch (error) {
                console.error('เกิดข้อผิดพลาดในการส่งคอมเมนต์:', error); // ดักจับข้อผิดพลาดในการส่ง
            }
        }
    });

    fetchComments(); // โหลดคอมเมนต์เมื่อหน้าเว็บโหลดเสร็จครั้งแรก
});