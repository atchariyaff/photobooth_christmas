const slotEls = [...document.querySelectorAll('.slot')];
const printBtn = document.getElementById('print');
const qrImg = document.getElementById('qr-code');

// รูป 3 รูปที่เลือกจากหน้า layout (เรียงตามลำดับที่เลือก)
let selectedPhotos = [];
try {
    selectedPhotos = JSON.parse(sessionStorage.getItem('selectedPhotos') || '[]');
} catch (error) {
    console.error('could not read photos:', error);
}

if (selectedPhotos.length === 0) {
    window.location.href = 'index.html';
}

// ใส่รูปลงช่องในเฟรม
slotEls.forEach((slot, i) => {
    if (!selectedPhotos[i]) return;
    const img = document.createElement('img');
    img.src = selectedPhotos[i];
    img.alt = `Photo ${i + 1}`;
    slot.appendChild(img);
});

// ===== QR code =====
// เมื่อมี QR code จริง เรียก setQrCode('url-หรือ-data-url-ของภาพ QR')
function setQrCode(src) {
    qrImg.src = src;
    qrImg.hidden = false;
}
window.setQrCode = setQrCode;

// ===== ปุ่ม print =====
// ใส่โค้ดที่เชื่อมกับการพิมพ์ไว้ที่นี่ รูปที่ใช้อยู่ที่ selectedPhotos (data URL ตามลำดับ)
function handlePrint() {
    console.log('print clicked', selectedPhotos.length, 'photos');
}

printBtn.addEventListener('click', handlePrint);