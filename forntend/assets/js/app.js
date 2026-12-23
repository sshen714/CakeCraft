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
      document.querySelector("#entry-error").textContent = "請填寫姓名與 09 開頭的 10 碼手機號碼。";
      return;
    }
    sessionStorage.setItem("cakecraftUser", JSON.stringify({ name, phone }));
    location.href = "menu.html";
  });
}

if (page === "menu") {
  const bar = document.querySelector("#category-bar");
  const grid = document.querySelector("#product-grid");
  function showCategory(category) {
    bar.replaceChildren(
      ...categories.map((item) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = item;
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
          card.innerHTML = `<img src="${imagePath(product.image)}" alt="${product.name}示意圖"><div class="product-card-content"><span class="eyebrow">${product.category}</span><h2>${product.name}</h2><p>${product.description}</p><div class="bottom"><span class="price">NT$ ${product.price} 起</span><a class="button secondary" href="customize.html?cake=${product.id}">查看與訂購</a></div></div>`;
          return card;
        }),
    );
  }
  showCategory("全部");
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
    document.querySelector("#recommend-result").textContent = `推薦你看看「${recommendation}」！`;
    showCategory(recommendation);
  });
}

if (page === "customize") {
  const product =
    products.find((item) => item.id === new URLSearchParams(location.search).get("cake")) ||
    products[0];
  document.querySelector("#selected-image").src = imagePath(product.image);
  document.querySelector("#selected-image").alt = `${product.name}示意圖`;
  document.querySelector("#selected-category").textContent = product.category;
  document.querySelector("#selected-name").textContent = product.name;
  document.querySelector("#selected-description").textContent = product.description;
  document.querySelector("#selected-price").textContent = `NT$ ${product.price} 起`;
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  const minDateString = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, "0")}-${String(minDate.getDate()).padStart(2, "0")}`;
  document.querySelector("#pickup-date").min = minDateString;
  document.querySelector("#order-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (data.pickupDate < minDateString) {
      document.querySelector("#order-error").textContent = "取貨日期至少要在 3 天後。";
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
  number.textContent = `訂單 ${order.id}`;
  const status = document.createElement("span");
  status.className = `status ${order.status}`;
  status.textContent = order.status;
  top.append(number, status);
  const title = document.createElement("h2");
  title.textContent = order.productName;
  const details = document.createElement("div");
  details.className = "order-meta";
  [order.name, order.phone, order.size, order.flavor, `取貨 ${order.pickupDate}`].forEach(
    (value) => {
      const span = document.createElement("span");
      span.textContent = value;
      details.append(span);
    },
  );
  card.append(top, title, details);
  if (admin) {
    const actions = document.createElement("div");
    actions.className = "admin-actions";
    const select = document.createElement("select");
    select.setAttribute("aria-label", `訂單 ${order.id} 狀態`);
    ["Pending", "Confirmed", "Completed", "Cancelled"].forEach((value) => {
      const option = new Option(value, value, false, order.status === value);
      select.add(option);
    });
    select.addEventListener("change", () => {
      const orders = allOrders();
      const target = orders.find((item) => item.id === order.id);
      if (target) target.status = select.value;
      saveOrders(orders);
      renderAdmin();
    });
    actions.append(select);
    card.append(actions);
  }
  return card;
}

if (page === "orders") {
  const user = currentUser();
  document.querySelector("#customer-greeting").textContent = `${user.name} 的訂單紀錄`;
  const orders = allOrders().filter(
    (order) => order.phone === user.phone && order.name === user.name,
  );
  const list = document.querySelector("#orders-list");
  if (orders.length) list.replaceChildren(...orders.map((order) => orderCard(order)));
  else
    list.innerHTML =
      '<div class="empty-state"><h2>目前沒有訂單</h2><p>從菜單挑一款蛋糕，開始填寫你的訂購需求。</p><a class="button primary" href="menu.html">前往蛋糕菜單</a></div>';
}

if (page === "success") {
  const id = sessionStorage.getItem("cakecraftLastOrder");
  const order = allOrders().find((item) => item.id === id && item.phone === currentUser().phone);
  if (!order) location.replace("orders.html");
  else {
    const box = document.querySelector("#success-summary");
    [
      ["訂單編號", order.id],
      ["蛋糕", order.productName],
      ["尺寸與口味", `${order.size} · ${order.flavor}`],
      ["取貨日期", order.pickupDate],
      ["狀態", order.status],
    ].forEach(([label, value]) => {
      const row = document.createElement("p");
      row.textContent = `${label}：${value}`;
      box.append(row);
    });
  }
}

function renderAdmin() {
  const search = document.querySelector("#admin-search").value.trim().toLowerCase();
  const status = document.querySelector("#admin-status").value;
  const visible = allOrders().filter(
    (order) =>
      (!status || order.status === status) &&
      (!search ||
        [order.id, order.name, order.phone].some((value) => value.toLowerCase().includes(search))),
  );
  const list = document.querySelector("#admin-list");
  if (visible.length) list.replaceChildren(...visible.map((order) => orderCard(order, true)));
  else list.innerHTML = '<div class="empty-state">沒有符合條件的訂單。</div>';
}
if (page === "admin") {
  document.querySelector("#admin-search").addEventListener("input", renderAdmin);
  document.querySelector("#admin-status").addEventListener("change", renderAdmin);
  renderAdmin();
}
