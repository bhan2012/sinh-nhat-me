function openGift() {
  const redirect = document.getElementById("redirect");
  redirect.classList.add("active");

  setTimeout(() => {
    window.location.hash = "qua";
    redirect.classList.remove("active");
  }, 4700);
}

const chat = document.querySelector(".chat");
const typingRow = document.querySelector(".typing").parentElement;
const statusEl = document.querySelector(".vua-truy-cap");
const pills = document.querySelectorAll(".pill");
const lastPill = pills[pills.length - 1];

const yesterdayTime = document.getElementById("yesterdayTime");
const yesterdayStatus = document.getElementById("yesterdayStatus");

const down = () => chat.scrollTo({
  top: chat.scrollHeight,
  behavior: "smooth"
});

let currentReceivedStatus = null;

function removeReceivedStatus() {
  if (currentReceivedStatus) {
    currentReceivedStatus.remove();
    currentReceivedStatus = null;
  }
}

function addReceivedStatus(item) {
  removeReceivedStatus();

  const received = document.createElement("div");
  received.className = "status pop";
  received.innerHTML = `
    <span class="tag">
      <svg viewBox="0 0 24 24"><path d="m2 13 4 4 8-9M12 15l2 2 8-9"/></svg>
      Đã nhận
    </span>
  `;

  item.after(received);
  currentReceivedStatus = received;
}

const all = Array.from(chat.children);
const items = all
  .slice(all.indexOf(lastPill) + 1)
  .filter((c) => c !== typingRow);

items.forEach((item) => item.classList.add("pending"));
typingRow.style.display = "none";

function step(i) {
  if (i >= items.length) {
    typingRow.remove();
    statusEl.textContent = "Vừa truy cập";
    down();
    return;
  }

  const item = items[i];

  const reveal = () => {
    if (!item.classList.contains("mine")) {
      removeReceivedStatus();

      if (yesterdayTime?.isConnected) {
        yesterdayTime.remove();
      }

      if (yesterdayStatus?.isConnected) {
        yesterdayStatus.remove();
      }
    }

    item.classList.remove("pending");
    item.classList.add("pop");
    down();

    setTimeout(() => step(i + 1), 700);
  };

  if (item.classList.contains("mine")) {
    setTimeout(() => {
      item.classList.remove("pending");
      item.classList.add("pop");

      addReceivedStatus(item);

      down();
      setTimeout(() => step(i + 1), 700);
    }, 1000);

    return;
  }

  chat.insertBefore(typingRow, item);
  typingRow.style.display = "flex";
  statusEl.textContent = "Đang soạn tin nhắn...";
  down();

  setTimeout(() => {
    typingRow.style.display = "none";
    statusEl.textContent = "Vừa truy cập";
    reveal();
  }, 700 + item.textContent.trim().length * 40);
}

setTimeout(() => {
  step(0);
}, 1000);


/* --- Xé giấy --- */

const page = document.getElementById("qua");
const inner = document.getElementById("inner");
const rim = document.getElementById("rim");
const rimWrap = document.getElementById("rimWrap");
const tearBtn = document.getElementById("tearBtn");
const endEl = document.getElementById("end");
const ringtone = document.getElementById("ringtone");
const wish = document.getElementById("wish");

const N = 40;
let pts = [];
let tearing = false;
let raf = 0;
let stage = 0; // 0: chưa xé, 1: đã xé xong (chờ bấm), 2: đang chạy chúc mừng

function seed() {
  pts = [];
  for (let i = 0; i < N; i++) {
    let j = 0.8 + Math.random() * 0.2;
    if (i % 5 === 2) j -= 0.12 + Math.random() * 0.1;
    pts.push({
      a: (i / N) * Math.PI * 2 + (Math.random() - 0.5) * 0.12,
      j: j,
      rim: 6 + Math.random() * 14
    });
  }
}

function ring(rx, ry, extra) {
  return "M" + pts.map((p) =>
    (rx * p.j + extra * p.rim) * Math.cos(p.a) + "," +
    (ry * p.j + extra * p.rim) * Math.sin(p.a)
  ).join("L") + "Z";
}

function shift(d, cx, cy) {
  return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (m, x, y) =>
    (+x + cx).toFixed(1) + "," + (+y + cy).toFixed(1)
  );
}

function tearPaper() {
  if (tearing) return;
  tearing = true;
  seed();
  tearBtn.classList.add("gone");

  const w = inner.offsetWidth;
  const h = inner.offsetHeight;
  const cx = w / 2;
  const cy = window.innerHeight / 2;
  const maxRx = w * 0.72;
  const maxRy = h * 0.46;
  const t0 = performance.now();
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  function frame(now) {
    const t = now - t0;
    let p;
    if (t < 220) p = 0.04 * (t / 220);
    else if (t < 400) p = 0.04;
    else p = 0.04 + 0.96 * ease(Math.min(1, (t - 400) / 1200));

    const extra = Math.min(1, p * 8);
    const rx = maxRx * p;
    const ry = maxRy * p;
    const hole = shift(ring(rx, ry, 0), cx, cy);
    const outer = shift(ring(rx, ry, extra), cx, cy);

    inner.style.clipPath = "path(evenodd,'M0 0H" + w + "V" + h + "H0Z" + hole + "')";
    rim.style.clipPath = "path(evenodd,'" + outer + hole + "')";
    wish.style.transform = "scale(" + (1.12 - 0.12 * p) + ")";

    if (t < 1600) raf = requestAnimationFrame(frame);
    else stage = 1;
  }

  raf = requestAnimationFrame(frame);
}

function resetTear() {
  cancelAnimationFrame(raf);
  tearing = false;
  inner.style.clipPath = "";
  rim.style.clipPath = "inset(100%)";
  wish.style.transform = "";
  tearBtn.classList.remove("gone");
  resetStages();
}

// Bấm vào sau khi xé xong: bỏ phần giấy xé rồi mới chạy chữ
function clearPaper() {
  stage = 2;
  inner.classList.add("away");
  rimWrap.classList.add("away");

  // mở khoá âm thanh (cần 1 cú chạm của người dùng)
  if (ringtone) {
    ringtone.play().then(() => {
      ringtone.pause();
      ringtone.currentTime = 0;
    }).catch(() => {});
  }

  startFinale();
}

/* --- Rung Taptic Engine (iPhone 14 Pro Max) & Vibrate (Android) --- */

const iosHapticLabel = document.createElement("label");
iosHapticLabel.setAttribute("aria-hidden", "true");
iosHapticLabel.style.cssText =
  "position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0.01;overflow:hidden;pointer-events:none;z-index:-1;";
iosHapticLabel.innerHTML = '<input type="checkbox" switch>';
document.body.appendChild(iosHapticLabel);

function triggerSingleHaptic() {
  if ("vibrate" in navigator) {
    navigator.vibrate(140);
  }
  iosHapticLabel.click();
}

/* --- Finale Wish, Ringtone, Incoming Call & Video Call --- */

let finaleOn = false;
let finaleTimers = [];
let cfTimer = 0;

function later(fn, ms) {
  finaleTimers.push(setTimeout(fn, ms));
}

function stopRingtone() {
  if (ringtone) {
    ringtone.pause();
    ringtone.currentTime = 0;
  }
}

function confetti(n) {
  const colors = ["#ffd166", "#ef476f", "#06d6a0", "#118ab2", "#6b4f3a"];
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i");
    e.className = "cf2";
    e.style.left = Math.random() * 100 + "vw";
    e.style.background = colors[i % 5];
    e.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
    e.style.setProperty("--rot", (Math.random() * 900 - 450) + "deg");
    e.style.animationDuration = (2.2 + Math.random() * 2) + "s";
    e.style.animationDelay = (Math.random() * 0.4) + "s";
    document.body.appendChild(e);
  }
}

function clearConfetti() {
  clearInterval(cfTimer);
  document.querySelectorAll(".cf2").forEach((e) => e.remove());
}

function startFinale() {
  if (finaleOn) return;
  finaleOn = true;
  later(() => wish.classList.add("s1"), 300);
  later(() => wish.classList.add("s2"), 1900);
  later(() => wish.classList.add("s3"), 3000);
  later(() => wish.classList.add("s4"), 3700);
  later(() => wish.classList.add("s5"), 5200);
  later(() => {
    wish.classList.add("s6");
    confetti(80);
    cfTimer = setInterval(() => confetti(40), 700);
  }, 6400);
  later(() => clearInterval(cfTimer), 9000);
  later(() => {
    endEl.classList.add("call-on");
    clearConfetti();
    if (ringtone) {
      ringtone.currentTime = 0;
      ringtone.play().catch(() => {});
    }
  }, 10200);
}

function resetFinale() {
  finaleOn = false;
  finaleTimers.forEach(clearTimeout);
  finaleTimers = [];
  clearConfetti();
  stopRingtone();
  wish.classList.remove("s1", "s2", "s3", "s4", "s5", "s6");
  endEl.classList.remove("call-on");
  resetVideoCall();
}

document.querySelectorAll(".hw").forEach((t) => {
  const s = t.textContent;
  t.textContent = "";
  for (let i = 0; i < s.length; i++) {
    const ts = document.createElementNS("http://www.w3.org/2000/svg", "tspan");
    ts.textContent = s[i];
    ts.style.setProperty("--i", i);
    t.appendChild(ts);
  }
});

const vcall = document.getElementById("vcall");
const vcVideo = document.getElementById("vcVideo");
const vcPixel = document.getElementById("vcPixel");
const pixelCtx = vcPixel ? vcPixel.getContext("2d") : null;
const vcTimer = document.getElementById("vcTimer");
const vcGreet = document.getElementById("vcGreet");
let vcTick = 0;
let vcSafe = 0;
let vcSecs = 0;
let greeted = false;
let pixelRaf = 0;
let pixelFadeTimer = 0;
let shakeTimer = 0;

function pad(n) {
  return n < 10 ? "0" + n : "" + n;
}

function showGreeting() {
  if (greeted) return;
  greeted = true;
  vcGreet.classList.add("show");
}

function drawPixelFallback() {
  if (!pixelCtx || !vcPixel) return;
  const w = vcPixel.width;
  const h = vcPixel.height;
  const palette = ["#5d4a3f", "#7a4f3a", "#3f322b", "#8a624c", "#2a211c"];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      pixelCtx.fillStyle = palette[(x + y + Math.floor(Math.random() * 3)) % palette.length];
      pixelCtx.fillRect(x, y, 1, 1);
    }
  }
}

function stopPixelate() {
  cancelAnimationFrame(pixelRaf);
  clearTimeout(pixelFadeTimer);
  clearTimeout(shakeTimer);
  vcall.classList.remove("connecting");
  if (vcPixel) vcPixel.classList.remove("on");
}

function startPixelate(durationMs) {
  if (!vcPixel || !pixelCtx) return;
  stopPixelate();
  pixelCtx.imageSmoothingEnabled = false;
  drawPixelFallback();
  vcPixel.classList.add("on");
  vcall.classList.add("connecting");

  shakeTimer = setTimeout(() => {
    vcall.classList.remove("connecting");
  }, 450);

  let lastDraw = 0;
  function renderMosaic(now) {
    if (now - lastDraw >= 55) {
      lastDraw = now;
      if (vcVideo.readyState >= 2) {
        pixelCtx.drawImage(vcVideo, 0, 0, vcPixel.width, vcPixel.height);
      } else {
        drawPixelFallback();
      }
    }
    pixelRaf = requestAnimationFrame(renderMosaic);
  }
  pixelRaf = requestAnimationFrame(renderMosaic);

  pixelFadeTimer = setTimeout(() => {
    cancelAnimationFrame(pixelRaf);
    vcPixel.classList.remove("on");
  }, durationMs);
}

function startVideoCall() {
  triggerSingleHaptic();
  stopRingtone();
  vcall.classList.add("on");
  vcSecs = 0;
  vcTimer.textContent = "00:00";
  greeted = false;
  vcTick = setInterval(() => {
    vcSecs++;
    vcTimer.textContent = pad(Math.floor(vcSecs / 60)) + ":" + pad(vcSecs % 60);
  }, 1000);

  if (vcVideo.getAttribute("src")) {
    vcVideo.currentTime = 0;
    const pr = vcVideo.play();
    if (pr && pr.catch) pr.catch(() => {});
  } else {
    vcSafe = setTimeout(showGreeting, 10000);
  }

  startPixelate(850);
}

function resetVideoCall() {
  clearInterval(vcTick);
  clearTimeout(vcSafe);
  stopPixelate();
  if (vcVideo.getAttribute("src")) vcVideo.pause();
  vcall.classList.remove("on");
  vcGreet.classList.remove("show");
  greeted = false;
}

function closeGift() {
  window.location.hash = "";
}

function resetStages() {
  stage = 0;
  inner.classList.remove("away");
  rimWrap.classList.remove("away");
  resetFinale();
}

tearBtn.addEventListener("click", tearPaper);

page.addEventListener("click", () => {
  if (stage === 1) clearPaper();
});

vcVideo.addEventListener("timeupdate", () => {
  if (!greeted && Number.isFinite(vcVideo.duration) && vcVideo.duration > 0) {
    if (vcVideo.currentTime >= Math.max(0, vcVideo.duration - 3)) {
      showGreeting();
    }
  }
});
vcVideo.addEventListener("ended", showGreeting);
document.getElementById("endBack").addEventListener("click", closeGift);
document.getElementById("answerBtn").addEventListener("click", startVideoCall);
document.getElementById("vcEnd").addEventListener("click", closeGift);
document.getElementById("vcBack").addEventListener("click", closeGift);

window.addEventListener("hashchange", () => {
  if (window.location.hash !== "#qua") resetTear();
});
