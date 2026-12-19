const NEXT_PAGE = 'result.html';  // หน้าถัดไป

const thumbsEl = document.getElementById('thumbs');
const hintEl = document.getElementById('hint');
const nextBtn = document.getElementById('next');
const slotEls = [...document.querySelectorAll('#strip .slot')];

// จำนวนรูปที่ต้องเลือก = จำนวนช่องในเฟรม
const PICK_COUNT = slotEls.length;

// รูปที่ถ่ายมาจากหน้า capture
let photos = [];
try {
    photos = JSON.parse(sessionStorage.getItem('uploadedPhotos') || '[]');
} catch (error) {
    console.error('could not read photos:', error);
}

if (photos.length === 0) {
    window.location.href = 'capture.html';
}

// ลำดับรูปที่เลือก (เก็บเป็น index ของ photos)
let selected = [];

// กดช่องในเฟรมที่มีรูปเพื่อเอาออก
slotEls.forEach((slot, i) => {
    slot.addEventListener('click', () => {
        if (i < selected.length) {
            selected.splice(i, 1);
            render();
        }
    });
});

// สร้างรูปให้เลือก
const thumbEls = photos.map((src, index) => {
    const thumb = document.createElement('button');
    thumb.type = 'button';
    thumb.className = 'thumb';
    thumb.setAttribute('aria-label', `Photo ${index + 1}`);
    thumb.innerHTML = `<img src="${src}" alt=""><span class="badge"></span>`;
    thumb.addEventListener('click', () => toggle(index));
    thumbsEl.appendChild(thumb);
    return thumb;
});

function toggle(index) {
    const pos = selected.indexOf(index);
    if (pos !== -1) {
        selected.splice(pos, 1);
    } else if (selected.length < PICK_COUNT) {
        selected.push(index);
    }
    render();
}

function render() {
    const full = selected.length === PICK_COUNT;

    thumbEls.forEach((thumb, index) => {
        const pos = selected.indexOf(index);
        const isSelected = pos !== -1;
        thumb.setAttribute('aria-pressed', String(isSelected));
        thumb.classList.toggle('dim', full && !isSelected);
        thumb.querySelector('.badge').textContent = isSelected ? pos + 1 : '';
    });

    slotEls.forEach((slot, i) => {
        const hasPhoto = i < selected.length;
        slot.classList.toggle('filled', hasPhoto);
        slot.setAttribute('aria-label', hasPhoto ? `Remove photo ${selected[i] + 1}` : `Empty frame ${i + 1}`);
        slot.innerHTML = hasPhoto ? `<img src="${photos[selected[i]]}" alt="">` : '';
    });

    hintEl.textContent = full
        ? 'looking good!'
        : `choose ${PICK_COUNT} photos (${selected.length}/${PICK_COUNT})`;
    nextBtn.disabled = !full;
}

nextBtn.addEventListener('click', () => {
    if (selected.length !== PICK_COUNT) return;
    const chosen = selected.map((index) => photos[index]);
    try {
        sessionStorage.setItem('selectedPhotos', JSON.stringify(chosen));
    } catch (error) {
        console.error('could not save selection:', error);
    }
    window.location.href = NEXT_PAGE;
});

render();