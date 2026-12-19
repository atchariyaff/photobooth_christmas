const video = document.getElementById('live-video');
const captureBtn = document.getElementById('take-photo');
const countdownEl = document.querySelector('.countdown-timer');
const flashEl = document.getElementById('flash');
const container = document.getElementById('photo-preview-container');
const slots = [...container.querySelectorAll('.slot')];

const maxPhotos = 5;
const COUNTDOWN_SECONDS = 1;       // ตอนเทสต์ปรับเป็น 1 ได้
const NEXT_PAGE = '../html/select.html';   // หน้าถัดไป

let capturedPhotos = [];
let stream = null;

function customAlert(message, imageSrc = null, onClose = null) {
    const overlay = document.createElement('div');
    overlay.className = 'custom-alert-overlay';

    const alertBox = document.createElement('div');
    alertBox.className = 'custom-alert-box';

    if (imageSrc) {
        const alertImage = document.createElement('img');
        alertImage.src = imageSrc;
        alertImage.alt = '';
        alertImage.className = 'custom-alert-image';
        alertImage.addEventListener('error', () => alertImage.remove()); // ไม่มีไฟล์ภาพก็ไม่แสดงรูปเสีย
        alertBox.appendChild(alertImage);
    }

    const alertMsg = document.createElement('p');
    alertMsg.textContent = message;
    alertMsg.className = 'custom-alert-message';

    const okBtn = document.createElement('button');
    okBtn.textContent = 'OK';
    okBtn.className = 'custom-alert-button';

    okBtn.addEventListener('click', () => {
        overlay.remove();
        if (onClose) onClose();
    });

    alertBox.appendChild(alertMsg);
    alertBox.appendChild(okBtn);
    overlay.appendChild(alertBox);
    document.body.appendChild(overlay);
    okBtn.focus();
}

function updateButtonLabel() {
    captureBtn.textContent = `take photo (${capturedPhotos.length + 1}/${maxPhotos})`;
}

async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
        });
        video.srcObject = stream;
        await video.play();
        captureBtn.disabled = false;
    } catch (error) {
        console.error('error accessing camera:', error);
        customAlert('Could not access camera. Please check permissions.');
    }
}

// countdown timer
const startCountdown = (callback) => {
    let count = COUNTDOWN_SECONDS;
    countdownEl.textContent = count;
    countdownEl.style.display = 'grid';
    const intervalId = setInterval(() => {
        count--;
        if (count > 0) {
            countdownEl.textContent = count;
        } else {
            clearInterval(intervalId);
            countdownEl.textContent = '';
            countdownEl.style.display = 'none';
            callback();
        }
    }, 1000);
};

function capturePhoto() {
    const canvas = document.getElementById('final-canvas');
    const context = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    context.save();
    context.scale(-1, 1);   // กลับซ้ายขวาให้ตรงกับภาพที่เห็น
    context.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
    context.restore();

    // JPEG เล็กกว่า PNG มาก ป้องกัน sessionStorage เต็ม (จำกัดราว 5 MB)
    const imgData = canvas.toDataURL('image/jpeg', 0.85);
    capturedPhotos.push(imgData);

    flashEl.classList.remove('go');
    void flashEl.offsetWidth;
    flashEl.classList.add('go');

    displayCapturedPhoto(imgData);

    console.log(`Photo ${capturedPhotos.length} captured`);

    if (capturedPhotos.length === maxPhotos) {
        captureBtn.disabled = true;
        captureBtn.style.display = 'none';
        finish();
    }
}

function displayCapturedPhoto(imgData) {
    const img = document.createElement('img');
    img.src = imgData;
    img.className = 'preview-photo';
    img.alt = `Captured photo ${capturedPhotos.length}`;

    slots[capturedPhotos.length - 1].appendChild(img);
}

function goNext() {
    try {
        sessionStorage.setItem('uploadedPhotos', JSON.stringify(capturedPhotos));
    } catch (error) {
        console.error('could not save photos:', error);
    }
    if (stream) stream.getTracks().forEach((track) => track.stop());
    window.location.href = NEXT_PAGE;
}

// ถ่ายครบแล้ว: แจ้งเตือน แล้วกด OK เพื่อไปหน้าถัดไป
function finish() {
    customAlert('All Photos captured!', 'Assets/Images/silly-cat.jpg', goNext);
}

// handler for capture button
captureBtn.addEventListener('click', () => {
    captureBtn.disabled = true;
    startCountdown(() => {
        capturePhoto();
        if (capturedPhotos.length < maxPhotos) {
            updateButtonLabel();
            captureBtn.disabled = false;
        }
    });
});

startCamera();