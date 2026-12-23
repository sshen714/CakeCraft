const products = [
  {
    id: "berry",
    name: "草莓鮮奶油蛋糕",
    category: "生日與紀念日",
    description: "柔軟蛋糕體搭配草莓與鮮奶油。",
    price: 980,
    image: "cake-strawberry.svg",
  },
  {
    id: "classic",
    name: "經典生日蛋糕",
    category: "生日與紀念日",
    description: "適合寫上祝福的經典奶油蛋糕。",
    price: 880,
    image: "cake-strawberry.svg",
  },
  {
    id: "flower",
    name: "花園奶油蛋糕",
    category: "簡約與花卉",
    description: "柔和色系與花卉裝飾。",
    price: 1080,
    image: "cake-flower.svg",
  },
  {
    id: "simple",
    name: "簡約小花蛋糕",
    category: "簡約與花卉",
    description: "低調而溫柔的日常慶祝款。",
    price: 920,
    image: "cake-flower.svg",
  },
  {
    id: "chocolate",
    name: "巧克力主題蛋糕",
    category: "主題造型",
    description: "濃郁巧克力與專屬文字設計。",
    price: 1180,
    image: "cake-chocolate.svg",
  },
  {
    id: "holiday",
    name: "節慶可可蛋糕",
    category: "節慶限定",
    description: "適合季節聚會分享的可可蛋糕。",
    price: 1150,
    image: "cake-chocolate.svg",
  },
];
const categories = ["全部", "生日與紀念日", "簡約與花卉", "主題造型", "節慶限定"];
const statusLabels = {
  Pending: "待確認",
  Confirmed: "已確認",
  Completed: "已完成",
  Cancelled: "已取消",
};
const statusLabel = (status) => t(statusLabels[status] || status);
const imagePath = (image) => `assets/images/${image}`;
const currentUser = () => JSON.parse(sessionStorage.getItem("cakecraftUser") || "null");
const allOrders = () => JSON.parse(localStorage.getItem("cakecraftOrders") || "[]");
const saveOrders = (orders) => localStorage.setItem("cakecraftOrders", JSON.stringify(orders));
const page = document.body.dataset.page;

if (["menu", "customize", "orders", "success"].includes(page) && !currentUser()) {
  location.replace("index.html");
}

if (page === "home") {
  const form = document.querySelector("#entry-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    if (!name || !/^09\d{8}$/.test(phone)) {
      showMessage(document.querySelector("#entry-error"), () => t("請填寫姓名與 09 開頭的 10 碼手機號碼。"));
      return;
    }
    sessionStorage.setItem("cakecraftUser", JSON.stringify({ name, phone }));
    location.href = "menu.html";
  });
}

if (page === "menu") {
  const bar = document.querySelector("#category-bar");
  const grid = document.querySelector("#product-grid");
  let selectedCategory = "全部";
  function showCategory(category) {
    selectedCategory = category;
    bar.replaceChildren(
      ...categories.map((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = t(item);
        button.className = item === category ? "active" : "";
        button.setAttribute("aria-pressed", String(item === category));
        button.addEventListener("click", () => showCategory(item));
        return button;
      }),
    );
    grid.replaceChildren(
      ...products
        .filter((product) => category === "全部" || product.category === category)
        .map((product) => {
          const card = document.createElement("article");
          card.className = "product-card";
          card.innerHTML = `<img src="${imagePath(product.image)}" alt="${t("{name}示意圖", { name: t(product.name) })}"><div class="product-card-content"><span class="eyebrow">${t(product.category)}</span><h2>${t(product.name)}</h2><p>${t(product.description)}</p><div class="bottom"><span class="price">${t("NT$ {price} 起", { price: product.price })}</span><a class="button secondary" href="customize.html?cake=${product.id}">${t("查看與訂購")}</a></div></div>`;
          return card;
        }),
    );
  }
  showCategory("全部");
  document.addEventListener("cakecraftlanguagechange", () => showCategory(selectedCategory));
  document.querySelector("#recommend-button").addEventListener("click", () => {
    const occasion = document.querySelector("#quiz-occasion").value;
    const style = document.querySelector("#quiz-style").value;
    const color = document.querySelector("#quiz-color").value;
    const recommendation =
      occasion === "festival"
        ? "節慶限定"
        : style === "theme" || color === "bright"
          ? "主題造型"
          : style === "flower" || occasion === "everyday"
            ? "簡約與花卉"
            : "生日與紀念日";
    showMessage(document.querySelector("#recommend-result"), () => t("推薦你看看「{category}」！", { category: t(recommendation) }));
    showCategory(recommendation);
  });
}

if (page === "customize") {
  const product =
    products.find((item) => item.id === new URLSearchParams(location.search).get("cake")) ||
    products[0];
  document.querySelector("#selected-image").src = imagePath(product.image);
  function renderSelection() {
    document.querySelector("#selected-image").alt = t("{name}示意圖", { name: t(product.name) });
    document.querySelector("#selected-category").textContent = t(product.category);
    document.querySelector("#selected-name").textContent = t(product.name);
    document.querySelector("#selected-description").textContent = t(product.description);
    document.querySelector("#selected-price").textContent = t("NT$ {price} 起", { price: product.price });
  }
  renderSelection();
  document.addEventListener("cakecraftlanguagechange", renderSelection);
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  const minDateString = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, "0")}-${String(minDate.getDate()).padStart(2, "0")}`;
  document.querySelector("#pickup-date").min = minDateString;
  document.querySelector("#order-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.pickupDate < minDateString) {
      showMessage(document.querySelector("#order-error"), () => t("取貨日期至少要在 3 天後。"));
      return;
    }
    const user = currentUser();
    const order = {
      id: `CC${Date.now()}`,
      phone: user.phone,
      name: user.name,
      productId: product.id,
      productName: product.name,
      status: "Pending",
      ...data,
    };
    saveOrders([order, ...allOrders()]);
    sessionStorage.setItem("cakecraftLastOrder", order.id);
    location.href = "success.html";
  });
}

function orderCard(order, admin = false) {
  const card = document.createElement("article");
  card.className = "order-card";
  const top = document.createElement("div");
  top.className = "order-top";
  const number = document.createElement("strong");
  number.textContent = t("訂單 {id}", { id: order.id });
  const status = document.createElement("span");
  status.className = `status ${order.status}`;
  status.textContent = statusLabel(order.status);
  top.append(number, status);
  const title = document.createElement("h2");
  title.textContent = t(order.productName);
  card.append(top, title);
  if (admin) {
    const details = document.createElement("dl");
    details.className = "admin-details";
    [
      ["顧客姓名", order.name],
      ["聯絡電話", order.phone],
      ["取貨日期", order.pickupDate],
      ["尺寸", t(order.size || "")],
      ["口味", t(order.flavor || "")],
      ["風格", t(order.style || "")],
      ["主要色系", order.color],
      ["蛋糕文字", order.message],
      ["備註", order.notes, "wide"],
    ].forEach(([label, value, className]) => {
      const item = document.createElement("div");
      if (className) item.className = className;
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = t(label);
      description.textContent = value || "—";
      item.append(term, description);
      details.append(item);
    });
    card.append(details);

    const actions = document.createElement("div");
    actions.className = "admin-actions";
    const label = document.createElement("label");
    label.textContent = t("更新狀態");
    const select = document.createElement("select");
    select.setAttribute("aria-label", t("訂單 {id} 狀態", { id: order.id }));
    Object.entries(statusLabels).forEach(([value, text]) => {
      select.add(new Option(t(text), value, false, order.status === value));
    });
    select.addEventListener("change", () => {
      if (!changeAdminStatus(order, select.value)) select.value = order.status;
    });
    label.append(select);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "button secondary";
    edit.textContent = t("修改訂單");
    edit.addEventListener("click", () => openAdminEdit(order));
    actions.append(label, edit);
    if (order.status !== "Cancelled") {
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.className = "button danger";
      cancel.textContent = t("取消訂單");
      cancel.addEventListener("click", () => changeAdminStatus(order, "Cancelled"));
      actions.append(cancel);
    }
    card.append(actions);
  } else {
    const details = document.createElement("div");
    details.className = "order-meta";
    [order.name, order.phone, t(order.size || ""), t(order.flavor || ""), t("取貨 {date}", { date: order.pickupDate })].forEach(
      (value) => {
        const span = document.createElement("span");
        span.textContent = value;
        details.append(span);
      },
    );
    card.append(details);
  }
  return card;
}

function renderCustomerOrders() {
  const user = currentUser();
  document.querySelector("#customer-greeting").textContent = t("{name} 的訂單紀錄", { name: user.name });
  const orders = allOrders().filter(
    (order) => order.phone === user.phone && order.name === user.name,
  );
  const list = document.querySelector("#orders-list");
  if (orders.length) list.replaceChildren(...orders.map((order) => orderCard(order)));
  else
    list.innerHTML = `<div class="empty-state"><h2>${t("目前沒有訂單")}</h2><p>${t("從菜單挑一款蛋糕，開始填寫你的訂購需求。")}</p><a class="button primary" href="menu.html">${t("前往蛋糕菜單")}</a></div>`;
}

if (page === "orders" && currentUser()) {
  renderCustomerOrders();
  document.addEventListener("cakecraftlanguagechange", renderCustomerOrders);
}

function renderSuccessSummary() {
  const id = sessionStorage.getItem("cakecraftLastOrder");
  const order = allOrders().find((item) => item.id === id && item.phone === currentUser().phone);
  if (!order) location.replace("orders.html");
  else {
    const box = document.querySelector("#success-summary");
    const rows = [
      ["訂單編號", order.id],
      ["蛋糕", t(order.productName)],
      ["尺寸與口味", `${t(order.size)} · ${t(order.flavor)}`],
      ["取貨日期", order.pickupDate],
      ["狀態", statusLabel(order.status)],
    ].map(([label, value]) => {
      const row = document.createElement("p");
      row.textContent = t("{label}：{value}", { label: t(label), value });
      return row;
    });
    box.replaceChildren(...rows);
  }
}

if (page === "success" && currentUser()) {
  renderSuccessSummary();
  document.addEventListener("cakecraftlanguagechange", renderSuccessSummary);
}

function renderAdmin() {
  const orders = allOrders();
  document.querySelector("#admin-total").textContent = orders.length;
  Object.keys(statusLabels).forEach((status) => {
    document.querySelector(`#admin-${status.toLowerCase()}`).textContent = orders.filter(
      (order) => order.status === status,
    ).length;
  });
  const search = document.querySelector("#admin-search").value.trim().toLowerCase();
  const status = document.querySelector("#admin-status").value;
  const date = document.querySelector("#admin-pickup-date").value;
  const visible = orders.filter(
    (order) =>
      (!status || order.status === status) &&
      (!date || order.pickupDate === date) &&
      (!search ||
        [order.id, order.name, order.phone, order.productName, t(order.productName, {}, "en")].some((value) =>
          String(value || "").toLowerCase().includes(search),
        )),
  );
  document.querySelector("#admin-count").textContent = t("顯示 {visible} / {total} 筆訂單", { visible: visible.length, total: orders.length });
  const list = document.querySelector("#admin-list");
  if (visible.length) {
    list.replaceChildren(...visible.map((order) => orderCard(order, true)));
  } else if (!orders.length) {
    list.innerHTML = `<div class="empty-state"><h2>${t("目前沒有訂單")}</h2><p>${t("顧客送出訂購需求後，訂單就會顯示在這裡。")}</p><a class="button primary" href="menu.html">${t("前往蛋糕菜單")}</a></div>`;
  } else {
    list.innerHTML = `<div class="empty-state"><h2>${t("沒有符合條件的訂單")}</h2><p>${t("請調整搜尋或篩選條件。")}</p></div>`;
  }
}

function updateAdminOrder(id, changes, message) {
  const orders = allOrders();
  const target = orders.find((order) => order.id === id);
  if (target) {
    Object.assign(target, changes);
    saveOrders(orders);
  }
  showMessage(document.querySelector("#admin-feedback"), target ? message : () => t("找不到這筆訂單，請重新查詢。"));
  renderAdmin();
}

function changeAdminStatus(order, status) {
  if (status === "Cancelled" && !window.confirm(t("確定取消訂單 {id} 嗎？", { id: order.id }))) return false;
  updateAdminOrder(order.id, { status }, () => t("訂單 {id} 已更新為「{status}」。", { id: order.id, status: statusLabel(status) }));
  return true;
}

function openAdminEdit(order) {
  const form = document.querySelector("#admin-edit-form");
  form.dataset.orderId = order.id;
  for (const name of ["productId", "size", "flavor", "style", "color", "message", "pickupDate", "notes"]) {
    form.elements[name].value = order[name] || "";
    form.elements[name].setCustomValidity("");
  }
  showMessage(document.querySelector("#admin-edit-order"), () => t("訂單 {id} · {name}", { id: order.id, name: order.name }));
  document.querySelector("#admin-edit-dialog").showModal();
}

if (page === "admin") {
  document.querySelector("#admin-search").addEventListener("input", renderAdmin);
  document.querySelector("#admin-status").addEventListener("change", renderAdmin);
  document.querySelector("#admin-pickup-date").addEventListener("change", renderAdmin);
  document.querySelector("#admin-reset").addEventListener("click", () => {
    document.querySelector("#admin-search").value = "";
    document.querySelector("#admin-status").value = "";
    document.querySelector("#admin-pickup-date").value = "";
    renderAdmin();
  });

  const dialog = document.querySelector("#admin-edit-dialog");
  const form = document.querySelector("#admin-edit-form");
  const productSelect = form.elements.productId;
  function renderProductOptions() {
    const selected = productSelect.value;
    productSelect.replaceChildren(...products.map((product) => new Option(t(product.name), product.id)));
    if (selected) productSelect.value = selected;
  }
  renderProductOptions();
  document.addEventListener("cakecraftlanguagechange", () => {
    renderProductOptions();
    renderAdmin();
  });
  document.querySelector("#admin-edit-close").addEventListener("click", () => dialog.close());
  document.querySelector("#admin-edit-cancel").addEventListener("click", () => dialog.close());
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const product = products.find((item) => item.id === data.productId);
    if (!product) return;
    const id = form.dataset.orderId;
    dialog.close();
    updateAdminOrder(id, { ...data, productName: product.name }, () => t("訂單 {id} 已儲存修改。", { id }));
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "cakecraftOrders" || event.key === null) renderAdmin();
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) renderAdmin();
  });
  renderAdmin();
}
