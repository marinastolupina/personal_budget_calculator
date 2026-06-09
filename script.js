document.addEventListener("DOMContentLoaded", function () {
  const budgetState = {
    incomes: [],
    expenses: [],
    savings: [],
  };

  const elements = {
    totalIncome: document.getElementById("total-income"),
    totalExpenses: document.getElementById("total-expenses"),
    totalSavings: document.getElementById("total-savings"),
    monthlyLimit: document.getElementById("monthly-limit"),
    dailyBudget: document.getElementById("daily-budget"),
    monthName: document.getElementById("month-name"),
    daysCount: document.getElementById("days-count"),
  };

  function updateTotals() {
    const totalIncome = budgetState.incomes.reduce(
      (sum, item) => sum + item.amount,
      0,
    );
    const totalExpenses = budgetState.expenses.reduce(
      (sum, item) => sum + item.amount,
      0,
    );
    const totalSavings = budgetState.savings.reduce(
      (sum, item) => sum + item.amount,
      0,
    );

    elements.totalIncome.textContent = formatAmount(totalIncome);
    elements.totalExpenses.textContent = formatAmount(totalExpenses);
    elements.totalSavings.textContent = formatAmount(totalSavings);

    const monthlyLimit = totalIncome - totalExpenses - totalSavings;
    const daysInMonth = getDaysInCurrentMonth();
    const dailyBudget = Math.max(0, Math.floor(monthlyLimit / daysInMonth));

    // elements.monthlyLimit.value = formatAmount(monthlyLimit);
    // elements.dailyBudget.value = formatDailyAmount(dailyBudget);
    elements.monthlyLimit.textContent = formatAmount(monthlyLimit);
    elements.dailyBudget.textContent = formatDailyAmount(dailyBudget);
    elements.monthName.textContent = getCurrentMonthName();
    elements.daysCount.textContent = daysInMonth;
  }

  let itemIdCounter = 0;

  function generateId() {
    itemIdCounter++;
    return itemIdCounter;
  }

  function parseAmount(str) {
    const cleanStr = str.replace(/\D/g, "");
    const amount = parseInt(cleanStr, 10);
    return isNaN(amount) ? 0 : amount;
  }

  function formatAmount(amount) {
    const numAmount = Number(amount) || 0;

    const formatted = numAmount
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return formatted + " руб/мес";
  }

  function formatDailyAmount(amount) {
    const numAmount = Number(amount) || 0;
    const formatted = numAmount
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return formatted + " руб/день";
  }

  function formatNumber(amount) {
    const numAmount = Number(amount) || 0;
    return numAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function getDaysInCurrentMonth() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  }

  function getCurrentMonthName() {
    const now = new Date();
    const month = [
      "Январь",
      "Февраль",
      "Март",
      "Апрель",
      "Май",
      "Июнь",
      "Июль",
      "Август",
      "Сентябрь",
      "Октябрь",
      "Ноябрь",
      "Декабрь",
    ];
    return `${month[now.getMonth()]} ${now.getFullYear()}`;
  }

  function createItemRow(type, item) {
    let placeholderDesc;
    if (type === "incomes") {
      placeholderDesc = "Доход";
    } else if (type === "expenses") {
      placeholderDesc = "Расход";
    } else {
      placeholderDesc = "Коплю на ...";
    }

    const amountValue = item.amount > 0 ? formatAmount(item.amount) : "";

    let html = `
    <div class="item-row" data-id="${item.id}" data-type="${type}">

        <div class="item-description">
            <label for="desc-${type}-${item.id}" class="visually-hidden">
                Описание
            </label>
            <input
                type="text"
                id="desc-${type}-${item.id}"
                class="input-description"
                placeholder="${placeholderDesc}"
                value="${item.description}"
                data-field="description"
                autocomplete="off"
            >
        </div>

        <div class="item-sum">
            <label for="amount-${type}-${item.id}" class="visually-hidden">
                Сумма
            </label>
            <input 
                type="text"
                id="amount-${type}-${item.id}"
                class="input-sum"
                placeholder="0 руб/мес"
                value="${amountValue}"
                data-field="amount"
                inputmode="numeric"
                pattern="[0-9\\s]*"
                autocomplete="off"
                title="Только цифры"
            >
        </div>
    `;

    if (type === "savings") {
      const yearlyAmount = item.amount * 12;
      const yearlyFormatted =
        yearlyAmount > 0 ? formatNumber(yearlyAmount) : "";

      html += `
            <div class="item-yearly">
                <label for="yearly-${item.id}" class="visually-hidden">
                    Сумма накоплений за год
                </label>
                <input 
                    type="text"
                    id="yearly-${item.id}"
                    class="input-yearly"
                    placeholder="0 руб/год"
                    value="${yearlyFormatted ? yearlyFormatted + " руб/год" : ""}"
                    readonly
                >
            </div>
        `;
    }

    html += `
        <button 
            type="button"
            class="delete-btn"
            aria-label="Удалить строку"
            data-action="delete"
        >
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M26.4747 11.904L23.616 28.9706C23.5712 29.2155 23.4422 29.437 23.2513 29.5967C23.0603 29.7564 22.8196 29.8444 22.5707 29.8453H9.42933C9.18041 29.8444 8.93965 29.7564 8.74874 29.5967C8.55783 29.437 8.4288 29.2155 8.384 28.9706L5.52533 11.904C5.50071 11.7521 5.50924 11.5967 5.55034 11.4484C5.59144 11.3001 5.66413 11.1624 5.76344 11.0449C5.86274 10.9274 5.9863 10.8327 6.12564 10.7674C6.26498 10.7021 6.41679 10.6677 6.57066 10.6666H25.408C25.5637 10.6646 25.7179 10.6967 25.8598 10.7607C26.0018 10.8246 26.128 10.9188 26.2297 11.0367C26.3313 11.1547 26.4059 11.2934 26.4482 11.4432C26.4906 11.593 26.4996 11.7503 26.4747 11.904ZM27.7333 7.46663C27.7333 7.74953 27.621 8.02084 27.4209 8.22088C27.2209 8.42092 26.9496 8.5333 26.6667 8.5333H5.33333C5.05043 8.5333 4.77912 8.42092 4.57908 8.22088C4.37904 8.02084 4.26666 7.74953 4.26666 7.46663C4.26666 7.18374 4.37904 6.91243 4.57908 6.71239C4.77912 6.51235 5.05043 6.39997 5.33333 6.39997H10.6667V3.19997C10.6667 2.91707 10.779 2.64576 10.9791 2.44572C11.1791 2.24568 11.4504 2.1333 11.7333 2.1333H20.2667C20.5496 2.1333 20.8209 2.24568 21.0209 2.44572C21.221 2.64576 21.3333 2.91707 21.3333 3.19997V6.39997H26.6667C26.9496 6.39997 27.2209 6.51235 27.4209 6.71239C27.621 6.91243 27.7333 7.18374 27.7333 7.46663ZM19.2 6.39997V4.26663H12.8V6.39997H19.2Z" fill="#D9D9D9" />
            </svg>
        </button>
    </div>
    `;

    return html;
  }

  function renderItems(type) {
    const container = document.getElementById(`${type}-list`);
    const items = budgetState[type];

    container.innerHTML = "";

    items.forEach((item) => {
      container.insertAdjacentHTML("beforeend", createItemRow(type, item));
    });
  }

  function addItem(type, description = "", amount = 0) {
    const newItem = {
      id: generateId(),
      description: description,
      amount: amount,
    };

    budgetState[type].push(newItem);
    renderItems(type);
    updateTotals();
  }

  function removeItem(type, id) {
    budgetState[type] = budgetState[type].filter((item) => item.id !== id);
    renderItems(type);
    updateTotals();
  }

  function updateItem(type, id, field, value) {
    const item = budgetState[type].find((item) => item.id === id);

    if (item) {
      if (field === "amount") {
        item.amount = parseAmount(value);
        if (type === "savings") {
          const yearlyInput = document.getElementById(`yearly-${id}`);
          if (yearlyInput) {
            const yearlyAmount = item.amount * 12;
            if (yearlyAmount > 0) {
              yearlyInput.value = formatNumber(yearlyAmount) + " руб/год";
            } else {
              yearlyInput.value = "";
            }
          }
        }
      } else {
        item.description = value;
      }
      updateTotals();
    }
  }

  function initEventListeners() {
    document.getElementById("add-incomes-btn").addEventListener("click", () => {
      addItem("incomes");
    });

    document
      .getElementById("add-expenses-btn")
      .addEventListener("click", () => {
        addItem("expenses");
      });

    document.getElementById("add-savings-btn").addEventListener("click", () => {
      addItem("savings");
    });

    document.addEventListener("click", (event) => {
      const deleteBtn = event.target.closest(".delete-btn");

      if (deleteBtn) {
        const row = deleteBtn.closest(".item-row");
        const type = row.dataset.type;
        const id = parseInt(row.dataset.id, 10);

        removeItem(type, id);
      }
    });

    document.addEventListener("input", (event) => {
      const input = event.target;

      if (input.closest(".item-row")) {
        const row = input.closest(".item-row");
        const type = row.dataset.type;
        const id = parseInt(row.dataset.id, 10);
        const field = input.dataset.field;
        const value = input.value;

        updateItem(type, id, field, value);
      }
    });

    document.addEventListener(
      "focus",
      (event) => {
        const input = event.target;

        if (
          input.classList.contains("input-sum") ||
          input.classList.contains("input-goal")
        ) {
          input.value = input.value.replace(/\sруб\/мес$/, "");
        }
      },
      true,
    );

    document.addEventListener(
      "blur",
      (event) => {
        const input = event.target;

        if (
          input.classList.contains("input-sum") ||
          input.classList.contains("input-goal")
        ) {
          let cleanValue = input.value.replace(/\D/g, "");

          if (cleanValue) {
            const formatted = cleanValue.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
            input.value = formatted + " руб/мес";
          } else {
            input.value = "";
          }

          if (input.closest(".item-row")) {
            const row = input.closest(".item-row");
            const type = row.dataset.type;
            const id = parseInt(row.dataset.id, 10);
            const field = input.dataset.field;
            updateItem(type, id, field, input.value);
          }
        }
      },
      true,
    );
  }

  addItem("incomes", "Зарплата", 80000);
  addItem("expenses", "Ипотека", 6500);
  addItem("savings", "На ferrari", 15000);

  initEventListeners();
});
