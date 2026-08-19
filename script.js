// ============================================
// SpendSmart - Student Expense Tracker
// ============================================


// ---------- DOM ELEMENTS ----------

const expenseForm =
    document.getElementById("expenseForm");

const expenseTitle =
    document.getElementById("expenseTitle");

const expenseAmount =
    document.getElementById("expenseAmount");

const expenseCategory =
    document.getElementById("expenseCategory");

const expenseDate =
    document.getElementById("expenseDate");

const expenseTableBody =
    document.getElementById("expenseTableBody");

const emptyState =
    document.getElementById("emptyState");

const totalExpense =
    document.getElementById("totalExpense");

const todayExpense =
    document.getElementById("todayExpense");

const monthExpense =
    document.getElementById("monthExpense");

const budgetInput =
    document.getElementById("budgetInput");

const saveBudget =
    document.getElementById("saveBudget");

const budgetAmount =
    document.getElementById("budgetAmount");

const budgetSpent =
    document.getElementById("budgetSpent");

const remainingBudget =
    document.getElementById("remainingBudget");

const budgetProgress =
    document.getElementById("budgetProgress");

const budgetMessage =
    document.getElementById("budgetMessage");

const clearAll =
    document.getElementById("clearAll");

const themeToggle =
    document.getElementById("themeToggle");

const categoryList =
    document.getElementById("categoryList");

const chartCanvas =
    document.getElementById("expenseChart");


// ---------- DEFAULT DATE ----------

expenseDate.value =
    new Date().toISOString().split("T")[0];


// ---------- DATA ----------

let expenses =
    JSON.parse(
        localStorage.getItem("spendsmart_expenses")
    ) || [];

let budget =
    Number(
        localStorage.getItem("spendsmart_budget")
    ) || 0;

let expenseChart = null;


// ---------- CATEGORY EMOJIS ----------

const categoryEmoji = {

    Food: "🍔",

    Travel: "🚗",

    Shopping: "🛍️",

    Hostel: "🏠",

    Books: "📚",

    Entertainment: "🎮",

    Other: "📦"

};


// ---------- FORMAT MONEY ----------

function formatMoney(amount) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }
    ).format(amount);

}


// ---------- SAVE DATA ----------

function saveExpenses() {

    localStorage.setItem(
        "spendsmart_expenses",
        JSON.stringify(expenses)
    );

}


function saveBudgetData() {

    localStorage.setItem(
        "spendsmart_budget",
        budget
    );

}


// ---------- ADD EXPENSE ----------

expenseForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        const title =
            expenseTitle.value.trim();

        const amount =
            Number(expenseAmount.value);

        const category =
            expenseCategory.value;

        const date =
            expenseDate.value;


        if (
            !title ||
            amount <= 0 ||
            !category ||
            !date
        ) {

            alert("Please enter valid expense details.");

            return;
        }


        const expense = {

            id: Date.now(),

            title: title,

            amount: amount,

            category: category,

            date: date

        };


        expenses.unshift(expense);

        saveExpenses();

        expenseForm.reset();

        expenseDate.value =
            new Date()
                .toISOString()
                .split("T")[0];

        updateUI();

    }
);


// ---------- DELETE EXPENSE ----------

function deleteExpense(id) {

    expenses =
        expenses.filter(
            expense => expense.id !== id
        );

    saveExpenses();

    updateUI();

}


// ---------- CLEAR ALL ----------

clearAll.addEventListener(
    "click",
    function() {

        if (expenses.length === 0) {

            return;

        }


        const confirmed =
            confirm(
                "Are you sure you want to delete all expenses?"
            );


        if (!confirmed) {

            return;

        }


        expenses = [];

        saveExpenses();

        updateUI();

    }
);


// ---------- BUDGET ----------

saveBudget.addEventListener(
    "click",
    function() {

        const newBudget =
            Number(budgetInput.value);


        if (newBudget < 0) {

            alert("Please enter a valid budget.");

            return;

        }


        budget = newBudget;

        saveBudgetData();

        updateUI();

    }
);


// ---------- TOTAL EXPENSE ----------

function calculateTotal() {

    return expenses.reduce(
        (total, expense) =>
            total + expense.amount,
        0
    );

}


// ---------- TODAY EXPENSE ----------

function calculateToday() {

    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    return expenses
        .filter(
            expense =>
                expense.date === today
        )
        .reduce(
            (total, expense) =>
                total + expense.amount,
            0
        );

}


// ---------- MONTH EXPENSE ----------

function calculateMonth() {

    const now = new Date();

    const currentYear =
        now.getFullYear();

    const currentMonth =
        now.getMonth();


    return expenses
        .filter(expense => {

            const date =
                new Date(
                    expense.date + "T00:00:00"
                );

            return (
                date.getFullYear() === currentYear &&
                date.getMonth() === currentMonth
            );

        })
        .reduce(
            (total, expense) =>
                total + expense.amount,
            0
        );

}


// ---------- UPDATE SUMMARY ----------

function updateSummary() {

    const total =
        calculateTotal();

    const today =
        calculateToday();

    const month =
        calculateMonth();


    totalExpense.textContent =
        formatMoney(total);

    todayExpense.textContent =
        formatMoney(today);

    monthExpense.textContent =
        formatMoney(month);


    const remaining =
        budget - month;


    remainingBudget.textContent =
        formatMoney(remaining);

}


// ---------- UPDATE BUDGET ----------

function updateBudget() {

    const month =
        calculateMonth();


    budgetAmount.textContent =
        formatMoney(budget);

    budgetSpent.textContent =
        formatMoney(month);


    if (budget <= 0) {

        budgetProgress.style.width =
            "0%";

        budgetMessage.textContent =
            "Set a budget to start tracking.";

        return;

    }


    const percentage =
        Math.min(
            (month / budget) * 100,
            100
        );


    budgetProgress.style.width =
        percentage + "%";


    const remaining =
        budget - month;


    if (remaining >= 0) {

        budgetMessage.textContent =
            `${formatMoney(remaining)} remaining this month.`;

    } else {

        budgetMessage.textContent =
            `You are ${formatMoney(
                Math.abs(remaining)
            )} over your budget.`;

    }

}


// ---------- RENDER TABLE ----------

function renderExpenses() {

    expenseTableBody.innerHTML = "";


    if (expenses.length === 0) {

        emptyState.style.display =
            "block";

        return;

    }


    emptyState.style.display =
        "none";


    expenses.forEach(expense => {

        const row =
            document.createElement("tr");


        const formattedDate =
            new Date(
                expense.date + "T00:00:00"
            ).toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                }
            );


        row.innerHTML = `

            <td>
                <strong>
                    ${escapeHTML(expense.title)}
                </strong>
            </td>

            <td>
                <span class="category-badge">
                    ${categoryEmoji[expense.category] || "📦"}
                    ${expense.category}
                </span>
            </td>

            <td>
                ${formattedDate}
            </td>

            <td class="amount">
                ${formatMoney(expense.amount)}
            </td>

            <td>
                <button
                    class="delete-btn"
                    onclick="deleteExpense(${expense.id})"
                    aria-label="Delete expense"
                >
                    🗑️
                </button>
            </td>

        `;


        expenseTableBody.appendChild(row);

    });

}


// ---------- CATEGORY ANALYTICS ----------

function calculateCategories() {

    const categories = {};


    expenses.forEach(expense => {

        if (!categories[expense.category]) {

            categories[expense.category] = 0;

        }


        categories[expense.category] +=
            expense.amount;

    });


    return categories;

}


// ---------- CATEGORY LIST ----------

function renderCategories() {

    const categories =
        calculateCategories();


    categoryList.innerHTML = "";


    const entries =
        Object.entries(categories)
            .sort(
                (a, b) => b[1] - a[1]
            );


    if (entries.length === 0) {

        categoryList.innerHTML =
            `<p class="empty-text">
                No expenses yet.
             </p>`;

        return;

    }


    entries.forEach(
        ([category, amount]) => {

            const item =
                document.createElement("div");

            item.className =
                "category-item";


            item.innerHTML = `

                <div class="category-left">

                    <span>
                        ${categoryEmoji[category] || "📦"}
                    </span>

                    <span>
                        ${category}
                    </span>

                </div>

                <span class="category-amount">
                    ${formatMoney(amount)}
                </span>

            `;


            categoryList.appendChild(item);

        }
    );

}


// ---------- CHART ----------

function renderChart() {

    const categories =
        calculateCategories();


    const labels =
        Object.keys(categories);

    const values =
        Object.values(categories);


    if (expenseChart) {

        expenseChart.destroy();

    }


    if (labels.length === 0) {

        return;

    }


    expenseChart =
        new Chart(
            chartCanvas,
            {

                type: "doughnut",

                data: {

                    labels: labels,

                    datasets: [
                        {
                            data: values,

                            borderWidth: 0
                        }
                    ]

                },

                options: {

                    responsive: true,

                    maintainAspectRatio: false,

                    plugins: {

                        legend: {

                            position: "bottom",

                            labels: {

                                color:
                                    getComputedStyle(
                                        document.body
                                    ).getPropertyValue(
                                        "--text"
                                    ),

                                padding: 15,

                                usePointStyle: true

                            }

                        }

                    },

                    cutout: "68%"

                }

            }
        );

}


// ---------- ESCAPE HTML ----------

function escapeHTML(value) {

    const div =
        document.createElement("div");

    div.textContent =
        value;

    return div.innerHTML;

}


// ---------- UPDATE EVERYTHING ----------

function updateUI() {

    updateSummary();

    updateBudget();

    renderExpenses();

    renderCategories();

    renderChart();

}


// ---------- DARK MODE ----------

function updateThemeIcon() {

    if (
        document.body.classList.contains(
            "dark"
        )
    ) {

        themeToggle.textContent =
            "☀️";

    } else {

        themeToggle.textContent =
            "🌙";

    }

}


themeToggle.addEventListener(
    "click",
    function() {

        document.body.classList.toggle(
            "dark"
        );


        const darkMode =
            document.body.classList.contains(
                "dark"
            );


        localStorage.setItem(
            "spendsmart_theme",
            darkMode
                ? "dark"
                : "light"
        );


        updateThemeIcon();

        renderChart();

    }
);


// ---------- LOAD THEME ----------

const savedTheme =
    localStorage.getItem(
        "spendsmart_theme"
    );


if (savedTheme === "dark") {

    document.body.classList.add("dark");

}


updateThemeIcon();


// ---------- LOAD BUDGET ----------

budgetInput.value =
    budget || "";


// ---------- INITIALIZE ----------

updateUI();


// ---------- REGISTER SERVICE WORKER ----------

if ("serviceWorker" in navigator) {

    window.addEventListener(
        "load",
        function() {

            navigator.serviceWorker
                .register("service-worker.js")
                .then(() => {

                    console.log(
                        "Service Worker registered."
                    );

                })
                .catch(error => {

                    console.error(
                        "Service Worker registration failed:",
                        error
                    );

                });

        }
    );

}