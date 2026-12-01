const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const state = {
  cash: 250,
  orderAccepted: false,
  bandsawOwned: false,
  rawBars: 0,
  precutBlanks: 0,
  cutBlanks: 0,
  milledParts: 0,
  deburredParts: 0,
  inspectedParts: 0,
  shipped: false
};

const player = { x: 110, y: 270, size: 18, speed: 180 };
const keys = new Set();

const stations = [
  { id: "job", name: "Job Board", x: 68, y: 62, w: 180, h: 88, color: "#d0b675" },
  { id: "stock", name: "Stock Rack", x: 68, y: 390, w: 180, h: 88, color: "#a1aab2" },
  { id: "saw", name: "Bandsaw", x: 330, y: 74, w: 150, h: 120, color: "#5d93a8" },
  { id: "cnc", name: "CNC Mill", x: 560, y: 74, w: 180, h: 150, color: "#557da1" },
  { id: "debur", name: "Deburring", x: 720, y: 390, w: 170, h: 88, color: "#aa8064" },
  { id: "inspect", name: "Inspection", x: 500, y: 390, w: 170, h: 88, color: "#7a9f78" },
  { id: "ship", name: "Shipping", x: 68, y: 240, w: 180, h: 88, color: "#77749a" }
];

function stationRect(station) {
  return {
    x: station.x - 24,
    y: station.y - 24,
    w: station.w + 48,
    h: station.h + 48
  };
}

function nearestStation() {
  let nearest = null;
  let nearestDistance = Infinity;
  for (const station of stations) {
    const rect = stationRect(station);
    if (player.x >= rect.x && player.x <= rect.x + rect.w &&
        player.y >= rect.y && player.y <= rect.y + rect.h) {
      const cx = station.x + station.w / 2;
      const cy = station.y + station.h / 2;
      const distance = Math.hypot(player.x - cx, player.y - cy);
      if (distance < nearestDistance) {
        nearest = station;
        nearestDistance = distance;
      }
    }
  }
  return nearest;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#69725f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(255,255,255,.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  for (const station of stations) {
    ctx.fillStyle = "#333b35";
    ctx.fillRect(station.x - 8, station.y - 8, station.w + 16, station.h + 16);
    ctx.fillStyle = station.color;
    ctx.fillRect(station.x, station.y, station.w, station.h);
    ctx.fillStyle = "#182019";
    ctx.font = "800 16px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(station.name, station.x + station.w / 2, station.y + station.h / 2 + 6);
  }

  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1b1e21";
  ctx.beginPath();
  ctx.arc(player.x, player.y - 3, 5, 0, Math.PI * 2);
  ctx.fill();

  const station = nearestStation();
  const prompt = document.getElementById("prompt");
  if (station) {
    prompt.hidden = false;
    prompt.textContent = `E — Use ${station.name}`;
  } else {
    prompt.hidden = true;
  }

  updateInventory();
  requestAnimationFrame(draw);
}

let lastTime = performance.now();
function update(time) {
  const dt = Math.min((time - lastTime) / 1000, 0.05);
  lastTime = time;
  let dx = 0;
  let dy = 0;
  if (keys.has("w") || keys.has("arrowup")) dy -= 1;
  if (keys.has("s") || keys.has("arrowdown")) dy += 1;
  if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
  if (keys.has("d") || keys.has("arrowright")) dx += 1;
  if (dx && dy) {
    dx *= Math.SQRT1_2;
    dy *= Math.SQRT1_2;
  }
  player.x = Math.max(24, Math.min(canvas.width - 24, player.x + dx * player.speed * dt));
  player.y = Math.max(24, Math.min(canvas.height - 24, player.y + dy * player.speed * dt));
  requestAnimationFrame(update);
}

function updateInventory() {
  document.getElementById("cash").textContent = state.cash;
  document.getElementById("inventory").innerHTML = `
    <dt>Raw bars</dt><dd>${state.rawBars}</dd>
    <dt>Pre-cut blanks</dt><dd>${state.precutBlanks}</dd>
    <dt>Cut blanks</dt><dd>${state.cutBlanks}</dd>
    <dt>Milled parts</dt><dd>${state.milledParts}</dd>
    <dt>Deburred</dt><dd>${state.deburredParts}</dd>
    <dt>Inspected</dt><dd>${state.inspectedParts}</dd>
  `;

  const orderContent = document.getElementById("order-content");
  if (!state.orderAccepted) {
    orderContent.innerHTML = `<p><strong>Aluminum bracket batch</strong></p><p>Quantity: 3<br>Payout: $180</p>`;
  } else if (state.shipped) {
    orderContent.innerHTML = `<p><strong>Order complete</strong></p><p class="status-line">Shipped successfully<br>Reward collected</p>`;
  } else {
    const steps = [
      ["Obtain stock", state.precutBlanks > 0 || state.cutBlanks > 0 || state.rawBars > 0],
      ["Machine parts", state.milledParts >= 3],
      ["Deburr parts", state.deburredParts >= 3],
      ["Inspect parts", state.inspectedParts >= 3],
      ["Ship order", state.shipped]
    ];
    orderContent.innerHTML = steps.map(([label, done]) =>
      `<p>${done ? "✓" : "○"} ${label}</p>`
    ).join("");
  }
}

function openModal(title, content) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-content").innerHTML = content;
  document.getElementById("modal-backdrop").hidden = false;
}

function closeModal() {
  document.getElementById("modal-backdrop").hidden = true;
}

function toast(message) {
  const element = document.getElementById("toast");
  element.textContent = message;
  element.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { element.hidden = true; }, 2600);
}

function interactJobBoard() {
  if (!state.orderAccepted) {
    openModal("Customer Order: Aluminum Brackets", `
      <p>Material: 6061 aluminum<br>Quantity: 3<br>Payout: $180</p>
      <p>${state.bandsawOwned ? "Your bandsaw is available." : "You can use pre-cut stock, or unlock a bandsaw for cheaper material."}</p>
      <button class="action" id="accept-order">Accept Order</button>
      ${state.bandsawOwned ? "" : `<button class="action secondary" id="buy-saw" ${state.cash < 180 ? "disabled" : ""}>Buy Bandsaw — $180</button>`}
    `);
    document.getElementById("accept-order").onclick = () => {
      state.orderAccepted = true;
      closeModal();
      toast("Order accepted");
    };
    const buySaw = document.getElementById("buy-saw");
    if (buySaw) buySaw.onclick = () => {
      state.cash -= 180;
      state.bandsawOwned = true;
      closeModal();
      toast("Bandsaw purchased");
    };
  } else if (state.shipped) {
    openModal("Order Complete", `<p>The bracket batch has been shipped.</p><button class="action" id="close-only">Close</button>`);
    document.getElementById("close-only").onclick = closeModal;
  } else {
    openModal("Order Status", `
      <p>${state.inspectedParts} of 3 brackets inspected.</p>
      <p>Complete the remaining process steps, then ship at the shipping area.</p>
      <button class="action" id="close-only">Close</button>
    `);
    document.getElementById("close-only").onclick = closeModal;
  }
}

function interactStock() {
  openModal("Stock Rack", `
    <p>Pre-cut aluminum blanks cost $20 each.</p>
    <p>Buy one batch of 3 blanks for $50.</p>
    ${state.bandsawOwned ? "<p>Raw 6061 bar stock costs $12 and can be cut at the bandsaw.</p>" : ""}
    <button class="action" id="buy-precut" ${state.cash < 50 ? "disabled" : ""}>Buy 3 Pre-cut Blanks — $50</button>
    ${state.bandsawOwned ? `<button class="action secondary" id="buy-bars" ${state.cash < 12 ? "disabled" : ""}>Buy 1 Raw Bar — $12</button>` : ""}
  `);
  document.getElementById("buy-precut").onclick = () => {
    if (!state.orderAccepted) {
      toast("Accept the order first");
      return;
    }
    state.cash -= 50;
    state.precutBlanks += 3;
    closeModal();
    toast("Pre-cut blanks added to inventory");
  };
  const buyBars = document.getElementById("buy-bars");
  if (buyBars) buyBars.onclick = () => {
    if (!state.orderAccepted) {
      toast("Accept the order first");
      return;
    }
    state.cash -= 12;
    state.rawBars += 1;
    closeModal();
    toast("Raw bar stock added to inventory");
  };
}

function interactSaw() {
  if (!state.bandsawOwned) {
    openModal("Bandsaw", `<p>This machine is not owned. Purchase it at the job board.</p><button class="action" id="close-only">Close</button>`);
    document.getElementById("close-only").onclick = closeModal;
    return;
  }
  openModal("Bandsaw Setup", `
    <p>Cut a 6061 bar to one bracket blank.</p>
    <div class="control"><label><span>Length stop</span><output id="saw-stop-output">100 mm</output></label><input id="saw-stop" type="range" min="98" max="102" value="100" step="0.1"></div>
    <div class="status-line" id="saw-status">Position the stop exactly at 100 mm.</div>
    <button class="action" id="run-saw" ${state.rawBars < 1 ? "disabled" : ""}>Clamp and Cut</button>
  `);
  const stop = document.getElementById("saw-stop");
  stop.oninput = () => {
    document.getElementById("saw-stop-output").value = `${stop.value} mm`;
  };
  document.getElementById("run-saw").onclick = () => {
    state.rawBars -= 1;
    const error = Math.abs(Number(stop.value) - 100);
    state.cutBlanks += 1;
    document.getElementById("saw-status").textContent =
      error <= 0.2 ? "Good cut: 100 mm, minimal waste." : `Cut complete with ${error.toFixed(1)} mm setup error.`;
    document.getElementById("run-saw").disabled = state.rawBars < 1;
  };
}

function interactCnc() {
  const availableBlanks = state.precutBlanks + state.cutBlanks;
  openModal("CNC Mill", `
    <p>Load a blank and set up the bracket operation.</p>
    <div class="control"><label><span>Work-zero X</span><output id="zero-output">0.00 mm</output></label><input id="zero" type="range" min="-0.4" max="0.4" value="0" step="0.01"></div>
    <div class="control"><label><span>Feed rate</span><output id="feed-output">180 mm/min</output></label><input id="feed" type="range" min="100" max="260" value="180" step="10"></div>
    <div class="status-line" id="cnc-status">${availableBlanks} usable blank(s) available.</div>
    <button class="action" id="run-cnc" ${availableBlanks < 1 ? "disabled" : ""}>Run Machining Cycle</button>
  `);
  const zero = document.getElementById("zero");
  const feed = document.getElementById("feed");
  zero.oninput = () => { document.getElementById("zero-output").value = `${Number(zero.value).toFixed(2)} mm`; };
  feed.oninput = () => { document.getElementById("feed-output").value = `${feed.value} mm/min`; };
  document.getElementById("run-cnc").onclick = () => {
    if (state.precutBlanks > 0) state.precutBlanks -= 1;
    else state.cutBlanks -= 1;
    const zeroError = Math.abs(Number(zero.value));
    const feedPenalty = Math.abs(Number(feed.value) - 180) / 100;
    const quality = Math.max(40, Math.round(100 - zeroError * 30 - feedPenalty));
    state.milledParts += 1;
    document.getElementById("cnc-status").textContent =
      `Part complete. Quality ${quality}%. ${zeroError > 0.12 ? "Reference offset affected dimensions." : "Work-zero is well aligned."}`;
    document.getElementById("run-cnc").disabled = state.precutBlanks + state.cutBlanks < 1;
  };
}

function interactDebur() {
  openModal("Deburring Station", `
    <p>Deburr the machined brackets and remove sharp edges.</p>
    <div class="status-line" id="debur-status">${state.milledParts} milled part(s) waiting.</div>
    <button class="action" id="run-debur" ${state.milledParts < 1 ? "disabled" : ""}>Deburr One Part</button>
  `);
  document.getElementById("run-debur").onclick = () => {
    state.milledParts -= 1;
    state.deburredParts += 1;
    document.getElementById("debur-status").textContent =
      `${state.milledParts} milled, ${state.deburredParts} deburred`;
    document.getElementById("run-debur").disabled = state.milledParts < 1;
  };
}

function interactInspect() {
  openModal("Inspection Station", `
    <p>Inspect one deburred bracket using the 100 mm length gauge.</p>
    <div class="control"><label><span>Gauge alignment</span><output id="gauge-output">50%</output></label><input id="gauge" type="range" min="0" max="100" value="50"></div>
    <div class="status-line" id="inspect-status">${state.deburredParts} deburred part(s) waiting.</div>
    <button class="action" id="run-inspect" ${state.deburredParts < 1 ? "disabled" : ""}>Measure and Record</button>
  `);
  const gauge = document.getElementById("gauge");
  gauge.oninput = () => { document.getElementById("gauge-output").value = `${gauge.value}%`; };
  document.getElementById("run-inspect").onclick = () => {
    state.deburredParts -= 1;
    const alignment = Math.abs(Number(gauge.value) - 50);
    if (alignment <= 8) {
      state.inspectedParts += 1;
      document.getElementById("inspect-status").textContent = "Accepted: length 100.0 mm is within tolerance.";
    } else {
      state.milledParts += 1;
      document.getElementById("inspect-status").textContent = "Misread or failed gauge: return part for rework.";
    }
    document.getElementById("run-inspect").disabled = state.deburredParts < 1;
  };
}

function interactShip() {
  if (!state.orderAccepted) {
    openModal("Shipping Area", `<p>Accept the customer order at the job board first.</p><button class="action" id="close-only">Close</button>`);
  } else if (state.inspectedParts < 3) {
    openModal("Shipping Area", `<p>You need 3 inspected brackets. Currently: ${state.inspectedParts}/3.</p><button class="action" id="close-only">Close</button>`);
  } else {
    openModal("Shipping Area", `
      <p>Ready to ship 3 inspected brackets.</p>
      <button class="action" id="ship-order">Ship Order — $180 Payout</button>
    `);
  }
  const closeOnly = document.getElementById("close-only");
  if (closeOnly) closeOnly.onclick = closeModal;
  const shipOrder = document.getElementById("ship-order");
  if (shipOrder) shipOrder.onclick = () => {
    state.cash += 180;
    state.inspectedParts = 0;
    state.shipped = true;
    closeModal();
    toast("Order shipped — $180 received");
  };
}

function interact() {
  if (!document.getElementById("modal-backdrop").hidden) return;
  const station = nearestStation();
  if (!station) return;
  if (station.id === "job") interactJobBoard();
  if (station.id === "stock") interactStock();
  if (station.id === "saw") interactSaw();
  if (station.id === "cnc") interactCnc();
  if (station.id === "debur") interactDebur();
  if (station.id === "inspect") interactInspect();
  if (station.id === "ship") interactShip();
}

window.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
    event.preventDefault();
  }
  if (key === "e") interact();
  if (key === "escape") closeModal();
  keys.add(key);
});

window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
document.getElementById("modal-close").onclick = closeModal;

requestAnimationFrame(update);
requestAnimationFrame(draw);
