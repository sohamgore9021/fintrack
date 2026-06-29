const loginPage = document.getElementById("loginPage");
const dashboard = document.getElementById("dashboard");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const userName = document.getElementById("userName");
const userPass = document.getElementById("userPass");
const loginError = document.getElementById("loginError");

const regName = document.getElementById("regName");
const regUser = document.getElementById("regUser");
const regPass = document.getElementById("regPass");
const regConfirm = document.getElementById("regConfirm");
const registerError = document.getElementById("registerError");

const toLogin = document.getElementById("toLogin");
const toRegister = document.getElementById("toRegister");
const switchToReg = document.getElementById("switchToReg");
const switchToLogin = document.getElementById("switchToLogin");

const welcomeText = document.getElementById("welcomeText");

const addTransactionForm = document.getElementById("addTransaction");

const titleInp = document.getElementById("title");
const amountInp = document.getElementById("amount");
const typeInp = document.getElementById("type");
const categoryInp = document.getElementById("category");
const dateInp = document.getElementById("date");

const transactionList = document.getElementById("transactionList");

const balance = document.getElementById("balance");
const income = document.getElementById("income");
const expense = document.getElementById("expense");

const currency = document.getElementById("currency");

const filterBtns = document.querySelectorAll(".filter");

const logoutBtn = document.getElementById("logoutBtn");
const themeBtn = document.getElementById("themeBtn");

const resetModal = document.getElementById("resetModal");
const confirmReset = document.getElementById("confirmReset");
const cancelReset = document.getElementById("cancelReset");

const resetDataBtn = document.getElementById("resetData");
const saveProfileBtn = document.getElementById("saveProfile");
const profileName = document.getElementById("profileName");
const profileCurrency = document.getElementById("profileCurrency");

const navBtns = document.querySelectorAll(".navBtn");
const dashSections = document.querySelectorAll(".dashSection");


let transactions = [];

let currentFilter = "All";

let currentCurrency = "INR";

let chart;

const symbols = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
};


function getUsers() {
  return JSON.parse(localStorage.getItem("ft_users")) || {};
}

function saveUsers(u) {
  localStorage.setItem("ft_users", JSON.stringify(u));
}

function getSession() {
  return localStorage.getItem("ft_session");
}

function loadData(uname) {
  const raw = localStorage.getItem("ft_" + uname);
  const data = raw ? JSON.parse(raw) : {};

  transactions = data.transactions || [];

  currentCurrency = data.currency || "INR";

  currency.value = currentCurrency;

  profileCurrency.value = currentCurrency;
}

function saveData() {
  const uname = getSession();

  if (!uname) return;

  const data = {
    transactions: transactions,
    currency: currentCurrency,
  };

  localStorage.setItem("ft_" + uname, JSON.stringify(data));
}


function showDashboard(name) {
  loginPage.classList.add("hidden");

  dashboard.classList.remove("hidden");

  welcomeText.textContent = name;
}

function showLogin() {
  loginPage.classList.remove("hidden");

  dashboard.classList.add("hidden");

  loginError.classList.add("hidden");

  loginForm.reset();
}

function showSection(id) {
  dashSections.forEach(function (sec) {
    sec.classList.add("hidden");
  });

  navBtns.forEach(function (btn) {
    btn.classList.remove("active");
  });

  document.getElementById(id).classList.remove("hidden");

  navBtns.forEach(function (btn) {
    if (btn.dataset.section === id) btn.classList.add("active");
  });
}

function showTab(tab) {
  if (tab === "login") {
    loginForm.classList.remove("hidden");

    registerForm.classList.add("hidden");

    toLogin.classList.add("active");

    toRegister.classList.remove("active");
  } else {
    registerForm.classList.remove("hidden");

    loginForm.classList.add("hidden");

    toRegister.classList.add("active");

    toLogin.classList.remove("active");
  }
}


toLogin.addEventListener("click", function () {
  showTab("login");
});

toRegister.addEventListener("click", function () {
  showTab("register");
});

switchToReg.addEventListener("click", function () {
  showTab("register");
});

switchToLogin.addEventListener("click", function () {
  showTab("login");
});


loginForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const uname = userName.value.trim().toLowerCase();
  const pass = userPass.value;

  const users = getUsers();

  if (!users[uname] || users[uname].pass !== pass) {
    loginError.classList.remove("hidden");
    return;
  }

  loginError.classList.add("hidden");

  localStorage.setItem("ft_session", uname);

  loadData(uname);

  showDashboard(users[uname].name);

  renderTransactions();

  updateSummary();

  updateChart();

  showSection("overview");
});


registerForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = regName.value.trim();
  const uname = regUser.value.trim().toLowerCase();
  const pass = regPass.value;
  const confirm = regConfirm.value;

  registerError.classList.add("hidden");

  if (!name || !uname || !pass || !confirm) {
    registerError.textContent = "All fields are required.";
    registerError.classList.remove("hidden");
    return;
  }

  if (pass !== confirm) {
    registerError.textContent = "Passwords do not match.";
    registerError.classList.remove("hidden");
    return;
  }

  if (pass.length < 4) {
    registerError.textContent = "Password must be at least 4 characters.";
    registerError.classList.remove("hidden");
    return;
  }

  const users = getUsers();

  if (users[uname]) {
    registerError.textContent = "Username already taken.";
    registerError.classList.remove("hidden");
    return;
  }

  users[uname] = { name: name, pass: pass };

  saveUsers(users);

  localStorage.setItem("ft_session", uname);

  transactions = [];

  currentCurrency = "INR";

  saveData();

  registerForm.reset();

  showDashboard(name);

  renderTransactions();

  updateSummary();

  updateChart();

  showSection("overview");
});


logoutBtn.addEventListener("click", function () {
  localStorage.removeItem("ft_session");

  transactions = [];

  showLogin();
});


function formatCurrency(val) {
  return symbols[currentCurrency] + val.toFixed(2);
}

function updateSummary() {
  let tot_inc = 0;
  let tot_exp = 0;

  transactions.forEach(function (t) {
    if (t.type === "Income") {
      tot_inc += t.amount;
    } else {
      tot_exp += t.amount;
    }
  });

  income.textContent = formatCurrency(tot_inc);

  expense.textContent = formatCurrency(tot_exp);

  balance.textContent = formatCurrency(tot_inc - tot_exp);
}

function createTxn(t, index) {
  const li = document.createElement("li");

  const left = document.createElement("div");
  left.className = "transactionInfo";

  const tTitle = document.createElement("span");
  tTitle.className = "transactionTitle";
  tTitle.textContent = t.title;

  const tCat = document.createElement("span");
  tCat.className = "transactionCategory";
  tCat.textContent = t.category + " • " + t.type;

  const tDate = document.createElement("span");
  tDate.className = "transactionDate";
  tDate.textContent = t.date;

  left.append(tTitle);
  left.append(tCat);
  left.append(tDate);

  const right = document.createElement("div");

  const amt = document.createElement("span");
  amt.className = "transactionAmount";

  if (t.type === "Income") {
    amt.classList.add("incomeAmount");

    amt.textContent = "+ " + formatCurrency(t.amount);
  } else {
    amt.classList.add("expenseAmount");

    amt.textContent = "- " + formatCurrency(t.amount);
  }

  const delBtn = document.createElement("button");
  delBtn.className = "deleteBtn";
  delBtn.textContent = "Delete";

  delBtn.addEventListener("click", function () {
    transactions.splice(index, 1);

    saveData();

    renderTransactions();

    updateSummary();

    updateChart();
  });

  right.append(amt);
  right.append(document.createElement("br"));
  right.append(delBtn);

  li.append(left);
  li.append(right);

  transactionList.append(li);
}

function renderTransactions() {
  transactionList.innerHTML = "";

  transactions.forEach(function (t, index) {
    if (currentFilter === "All") {
      createTxn(t, index);
    } else if (currentFilter === t.type) {
      createTxn(t, index);
    }
  });
}


addTransactionForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const t = {
    title: titleInp.value,
    amount: Number(amountInp.value),
    type: typeInp.value,
    category: categoryInp.value,
    date: dateInp.value,
  };

  transactions.push(t);

  saveData();

  renderTransactions();

  updateSummary();

  updateChart();

  addTransactionForm.reset();
});


filterBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    filterBtns.forEach(function (b) {
      b.classList.remove("active");
    });

    btn.classList.add("active");

    currentFilter = btn.dataset.filter;

    renderTransactions();
  });
});


currency.addEventListener("change", function () {
  currentCurrency = currency.value;

  saveData();

  updateSummary();

  renderTransactions();
});


function updateChart() {
  let inc = 0;
  let exp = 0;

  transactions.forEach(function (t) {
    if (t.type === "Income") inc += t.amount;
    else exp += t.amount;
  });

  const ctx = document.getElementById("financeChart");

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Income", "Expense"],
      datasets: [
        {
          label: "Amount",
          data: [inc, exp],
          backgroundColor: ["#16a34a", "#dc2626"],
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "rgba(0,0,0,0.05)" },
        },
      },
    },
  });
}


const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");

  themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i> Theme';
}

themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");

    themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i> Theme';
  } else {
    localStorage.setItem("theme", "light");

    themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i> Theme';
  }
});


resetDataBtn.addEventListener("click", function () {
  resetModal.classList.remove("hidden");
});

cancelReset.addEventListener("click", function () {
  resetModal.classList.add("hidden");
});

confirmReset.addEventListener("click", function () {
  const uname = getSession();

  if (uname) localStorage.removeItem("ft_" + uname);

  transactions = [];

  transactionList.innerHTML = "";

  updateSummary();

  updateChart();

  resetModal.classList.add("hidden");

  localStorage.removeItem("ft_session");

  showLogin();
});

window.addEventListener("click", function (e) {
  if (e.target === resetModal) {
    resetModal.classList.add("hidden");
  }
});


saveProfileBtn.addEventListener("click", function () {
  const newName = profileName.value.trim();
  const newCurrency = profileCurrency.value;

  const uname = getSession();

  if (!uname) return;

  const users = getUsers();

  if (newName && users[uname]) {
    users[uname].name = newName;

    saveUsers(users);

    welcomeText.textContent = newName;
  }

  currentCurrency = newCurrency;

  currency.value = currentCurrency;

  saveData();

  updateSummary();

  renderTransactions();
});


navBtns.forEach(function (btn) {
  btn.addEventListener("click", function () {
    showSection(btn.dataset.section);
  });
});


const session = getSession();

if (session) {
  const users = getUsers();
  const name = users[session] ? users[session].name : session;

  loadData(session);

  showDashboard(name);

  renderTransactions();

  updateSummary();

  updateChart();

  showSection("overview");
} else {
  showLogin();
}
