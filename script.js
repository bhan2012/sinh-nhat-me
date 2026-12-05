function openGift() {
const redirect = document.getElementById("redirect");
redirect.classList.add("active");

setTimeout(() => {
    window.location.hash = "qua";
    redirect.classList.remove("active");
}, 3000);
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