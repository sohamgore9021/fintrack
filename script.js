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

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transactionList");

const balanceText = document.getElementById("balance");
const incomeText = document.getElementById("income");
const expenseText = document.getElementById("expense");

const currencySelect = document.getElementById("currency");
const filterButtons = document.querySelectorAll(".filter");

const logoutBtn = document.getElementById("logoutBtn");
const themeBtn = document.getElementById("themeBtn");

const resetModal = document.getElementById("resetModal");
const confirmReset = document.getElementById("confirmReset");
const cancelReset = document.getElementById("cancelReset");

const resetDataBtn = document.getElementById("resetData");
const saveProfileBtn = document.getElementById("saveProfile");
const profileName = document.getElementById("profileName");
const profileCurrency = document.getElementById("profileCurrency");

const navButtons = document.querySelectorAll(".navBtn");
const sections = document.querySelectorAll(".dashSection");

let transactions = [];
let currentFilter = "All";
let currentCurrency = "INR";
let chart = null;

const symbols = {
  INR: "₹",
  USD: "$",
  EUR: "€",
  GBP: "£",
  JPY: "¥",
};

function getUsers() {
  const users = localStorage.getItem("ft_users");

  if (users) {
    return JSON.parse(users);
  }

  return {};
}

function saveUsers(users) {
  localStorage.setItem("ft_users", JSON.stringify(users));
}

function getSession() {
  return localStorage.getItem("ft_session");
}

function saveData() {
  const username = getSession();

  if (!username) {
    return;
  }

  const data = {
    transactions: transactions,
    currency: currentCurrency,
  };

  localStorage.setItem("ft_" + username, JSON.stringify(data));
}

function loadData(username) {
  const savedData = localStorage.getItem("ft_" + username);

  if (savedData) {
    const data = JSON.parse(savedData);
    transactions = data.transactions || [];
    currentCurrency = data.currency || "INR";
  } else {
    transactions = [];
    currentCurrency = "INR";
  }

  currencySelect.value = currentCurrency;
  profileCurrency.value = currentCurrency;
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
  registerForm.reset();
}

function showSection(sectionId) {
  for (let i = 0; i < sections.length; i++) {
    sections[i].classList.add("hidden");
  }

  for (let i = 0; i < navButtons.length; i++) {
    navButtons[i].classList.remove("active");
  }

  const activeSection = document.getElementById(sectionId);

  if (activeSection) {
    activeSection.classList.remove("hidden");
  }

  for (let i = 0; i < navButtons.length; i++) {
    if (navButtons[i].dataset.section === sectionId) {
      navButtons[i].classList.add("active");
    }
  }
}

function showTab(tabName) {
  if (tabName === "login") {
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

function formatCurrency(value) {
  const symbol = symbols[currentCurrency] || "₹";
  return symbol + Number(value).toFixed(2);
}

function updateSummary() {
  let totalIncome = 0;
  let totalExpense = 0;

  for (let i = 0; i < transactions.length; i++) {
    const item = transactions[i];

    if (item.type === "Income") {
      totalIncome += item.amount;
    } else {
      totalExpense += item.amount;
    }
  }

  incomeText.textContent = formatCurrency(totalIncome);
  expenseText.textContent = formatCurrency(totalExpense);
  balanceText.textContent = formatCurrency(totalIncome - totalExpense);
}

function createTransactionItem(item, index) {
  const listItem = document.createElement("li");

  const leftSide = document.createElement("div");
  leftSide.className = "transactionInfo";

  const title = document.createElement("span");
  title.className = "transactionTitle";
  title.textContent = item.title;

  const category = document.createElement("span");
  category.className = "transactionCategory";
  category.textContent = item.category + " • " + item.type;

  const date = document.createElement("span");
  date.className = "transactionDate";
  date.textContent = item.date;

  leftSide.appendChild(title);
  leftSide.appendChild(category);
  leftSide.appendChild(date);

  const rightSide = document.createElement("div");

  const amount = document.createElement("span");
  amount.className = "transactionAmount";

  if (item.type === "Income") {
    amount.classList.add("incomeAmount");
    amount.textContent = "+ " + formatCurrency(item.amount);
  } else {
    amount.classList.add("expenseAmount");
    amount.textContent = "- " + formatCurrency(item.amount);
  }

  const deleteButton = document.createElement("button");
  deleteButton.className = "deleteBtn";
  deleteButton.textContent = "Delete";

  deleteButton.addEventListener("click", function () {
    transactions.splice(index, 1);
    saveData();
    renderTransactions();
    updateSummary();
    updateChart();
  });

  rightSide.appendChild(amount);
  rightSide.appendChild(document.createElement("br"));
  rightSide.appendChild(deleteButton);

  listItem.appendChild(leftSide);
  listItem.appendChild(rightSide);
  transactionList.appendChild(listItem);
}

function renderTransactions() {
  transactionList.innerHTML = "";

  for (let i = 0; i < transactions.length; i++) {
    const item = transactions[i];

    if (currentFilter === "All" || currentFilter === item.type) {
      createTransactionItem(item, i);
    }
  }
}

function updateChart() {
  let incomeTotal = 0;
  let expenseTotal = 0;

  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].type === "Income") {
      incomeTotal += transactions[i].amount;
    } else {
      expenseTotal += transactions[i].amount;
    }
  }

  const canvas = document.getElementById("financeChart");

  if (chart) {
    chart.destroy();
  }

  if (canvas) {
    chart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: ["Income", "Expense"],
        datasets: [
          {
            label: "Amount",
            data: [incomeTotal, expenseTotal],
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

  const username = userName.value.trim().toLowerCase();
  const password = userPass.value;
  const users = getUsers();

  if (!users[username] || users[username].pass !== password) {
    loginError.classList.remove("hidden");
    return;
  }

  loginError.classList.add("hidden");
  localStorage.setItem("ft_session", username);

  loadData(username);
  showDashboard(users[username].name);
  renderTransactions();
  updateSummary();
  updateChart();
  showSection("overview");
});

registerForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = regName.value.trim();
  const username = regUser.value.trim().toLowerCase();
  const password = regPass.value;
  const confirmPassword = regConfirm.value;

  registerError.classList.add("hidden");

  if (!name || !username || !password || !confirmPassword) {
    registerError.textContent = "All fields are required.";
    registerError.classList.remove("hidden");
    return;
  }

  if (password !== confirmPassword) {
    registerError.textContent = "Passwords do not match.";
    registerError.classList.remove("hidden");
    return;
  }

  if (password.length < 4) {
    registerError.textContent = "Password must be at least 4 characters.";
    registerError.classList.remove("hidden");
    return;
  }

  const users = getUsers();

  if (users[username]) {
    registerError.textContent = "Username already taken.";
    registerError.classList.remove("hidden");
    return;
  }

  users[username] = {
    name: name,
    pass: password,
  };

  saveUsers(users);
  localStorage.setItem("ft_session", username);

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

addTransactionForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const newTransaction = {
    title: titleInput.value,
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value,
  };

  transactions.push(newTransaction);
  saveData();
  renderTransactions();
  updateSummary();
  updateChart();
  addTransactionForm.reset();
});

for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    for (let j = 0; j < filterButtons.length; j++) {
      filterButtons[j].classList.remove("active");
    }

    this.classList.add("active");
    currentFilter = this.dataset.filter;
    renderTransactions();
  });
}

currencySelect.addEventListener("change", function () {
  currentCurrency = currencySelect.value;
  saveData();
  updateSummary();
  renderTransactions();
});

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

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
  document.body.classList.add("dark");
  themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i> Theme';
}

resetDataBtn.addEventListener("click", function () {
  resetModal.classList.remove("hidden");
});

cancelReset.addEventListener("click", function () {
  resetModal.classList.add("hidden");
});

confirmReset.addEventListener("click", function () {
  const username = getSession();

  if (username) {
    localStorage.removeItem("ft_" + username);
  }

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
  const username = getSession();

  if (!username) {
    return;
  }

  const users = getUsers();

  if (newName && users[username]) {
    users[username].name = newName;
    saveUsers(users);
    welcomeText.textContent = newName;
  }

  currentCurrency = newCurrency;
  currencySelect.value = currentCurrency;
  saveData();
  updateSummary();
  renderTransactions();
});

for (let i = 0; i < navButtons.length; i++) {
  navButtons[i].addEventListener("click", function () {
    showSection(this.dataset.section);
  });
}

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
