const TOTAL = 5;
    const NEXT_PAGE = "select.html";   // หน้าถัดไป (หน้าเลือกรูป)

    const video   = document.getElementById("video");
    const shutter = document.getElementById("shutter");
    const countEl = document.getElementById("count");
    const flashEl = document.getElementById("flash");
    const message = document.getElementById("message");
    const shotsEl = document.getElementById("shots");
    const canvas  = document.getElementById("canvas");

    const photos = [];
    let stream = null;
    let busy = false;

    // สร้างช่องว่าง 5 ช่อง
    for (let i = 0; i < TOTAL; i++) {
      const slot = document.createElement("div");
      slot.className = "slot";
      shotsEl.appendChild(slot);
    }
    const slots = [...shotsEl.children];

    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
          audio: false
        });
        video.srcObject = stream;
        await video.play();
        shutter.disabled = false;
      } catch (err) {
        console.error(err);
        message.hidden = false;
      }
    }

    function snap() {
      const w = video.videoWidth, h = video.videoHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.translate(w, 0);
      ctx.scale(-1, 1);              // บันทึกภาพกลับซ้ายขวาให้ตรงกับที่เห็น
      ctx.drawImage(video, 0, 0, w, h);
      return canvas.toDataURL("image/jpeg", 0.85);
    }

    async function takePhoto() {
      if (busy || photos.length >= TOTAL) return;
      busy = true;
      shutter.disabled = true;

      for (let n = 3; n >= 1; n--) {
        countEl.textContent = n;
        await sleep(1000);
      }
      countEl.textContent = "";

      const dataUrl = snap();
      photos.push(dataUrl);

      flashEl.classList.remove("go");
      void flashEl.offsetWidth;      // รีเซ็ต animation
      flashEl.classList.add("go");

      const img = new Image();
      img.src = dataUrl;
      img.alt = "Photo " + photos.length;
      slots[photos.length - 1].appendChild(img);

      if (photos.length === TOTAL) {
        finish();
      } else {
        shutter.textContent = "take photo (" + (photos.length + 1) + "/" + TOTAL + ")";
        shutter.disabled = false;
        busy = false;
      }
    }

    async function finish() {
      shutter.textContent = "done!";
      try {
        sessionStorage.setItem("photos", JSON.stringify(photos));
      } catch (err) {
        console.error("Could not save photos", err);
      }
      if (stream) stream.getTracks().forEach((t) => t.stop());
      await sleep(900);
      window.location.href = NEXT_PAGE;
    }

    shutter.addEventListener("click", takePhoto);
    document.addEventListener("keydown", (e) => {
      if (e.code === "Space" && !shutter.disabled) {
        e.preventDefault();
        takePhoto();
      }
    });

    startCamera();