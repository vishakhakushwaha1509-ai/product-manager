// ----- State -----
const STORAGE_KEY = "product-manager-items";
let products = load();

// ----- Elements -----
const form = document.getElementById("product-form");
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const qtyInput = document.getElementById("qty");
const errorEl = document.getElementById("error");
const listEl = document.getElementById("product-list");
const emptyEl = document.getElementById("empty");
const clearBtn = document.getElementById("clear-btn");
const receiptLines = document.getElementById("receipt-lines");
const totalItemsEl = document.getElementById("total-items");
const totalPriceEl = document.getElementById("total-price");

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

// ----- Storage -----
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  } catch {
    /* storage unavailable: app still works for this session */
  }
}

// ----- Actions -----
function addProduct(name, price, qty) {
  const existing = products.find(
    (p) => p.name.toLowerCase() === name.toLowerCase() && p.price === price
  );
  if (existing) {
    existing.qty += qty; // same product + price: just increase quantity
  } else {
    products.push({ id: Date.now() + Math.random(), name, price, qty });
  }
  update();
}

function changeQty(id, delta) {
  const item = products.find((p) => p.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  update();
}

function removeProduct(id) {
  products = products.filter((p) => p.id !== id);
  update();
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = !message;
}

// ----- Render -----
function render() {
  listEl.innerHTML = "";
  receiptLines.innerHTML = "";

  products.forEach((p) => {
    // Product row
    const li = document.createElement("li");
    li.className = "product";
    li.dataset.id = p.id;

    const info = document.createElement("div");
    const nameEl = document.createElement("div");
    nameEl.className = "p-name";
    nameEl.textContent = p.name;
    const unit = document.createElement("div");
    unit.className = "p-unit";
    unit.textContent = money.format(p.price) + " each";
    info.append(nameEl, unit);

    const qty = document.createElement("div");
    qty.className = "qty";
    qty.innerHTML =
      '<button type="button" data-action="dec" aria-label="Decrease quantity">−</button>' +
      "<span></span>" +
      '<button type="button" data-action="inc" aria-label="Increase quantity">+</button>';
    qty.querySelector("span").textContent = p.qty;

    const total = document.createElement("div");
    total.className = "p-total";
    total.textContent = money.format(p.price * p.qty);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove";
    remove.dataset.action = "remove";
    remove.textContent = "Remove";

    li.append(info, qty, total, remove);
    listEl.appendChild(li);

    // Receipt line
    const line = document.createElement("li");
    const left = document.createElement("span");
    left.className = "l-name";
    left.textContent = p.name + " × " + p.qty;
    const right = document.createElement("span");
    right.textContent = money.format(p.price * p.qty);
    line.append(left, right);
    receiptLines.appendChild(line);
  });

  if (products.length === 0) {
    const none = document.createElement("li");
    none.className = "none";
    none.textContent = "Nothing added yet";
    receiptLines.appendChild(none);
  }

  const totalItems = products.reduce((sum, p) => sum + p.qty, 0);
  const totalPrice = products.reduce((sum, p) => sum + p.price * p.qty, 0);
  totalItemsEl.textContent = totalItems;
  totalPriceEl.textContent = money.format(totalPrice);

  emptyEl.hidden = products.length > 0;
  clearBtn.hidden = products.length === 0;
}

function update() {
  save();
  render();
}

// ----- Events -----
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const price = parseFloat(priceInput.value);
  const qty = parseInt(qtyInput.value, 10);

  if (!name) return showError("Enter a product name."), nameInput.focus();
  if (isNaN(price) || price < 0) return showError("Enter a valid price (0 or more)."), priceInput.focus();
  if (isNaN(qty) || qty < 1) return showError("Quantity must be at least 1."), qtyInput.focus();

  showError("");
  addProduct(name, price, qty);
  form.reset();
  qtyInput.value = 1;
  nameInput.focus();
});

listEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = Number(btn.closest(".product").dataset.id);
  const action = btn.dataset.action;
  if (action === "inc") changeQty(id, 1);
  if (action === "dec") changeQty(id, -1);
  if (action === "remove") removeProduct(id);
});

clearBtn.addEventListener("click", () => {
  if (confirm("Remove all products?")) {
    products = [];
    update();
  }
});

render();
