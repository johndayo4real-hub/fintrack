let totalBalance = document.getElementById("totalBalance");

let totalIncome = document.getElementById("totalIncome");

let totalExpenses = document.getElementById("totalExpenses");

let transactionList = document.getElementById("transactionList");

let transactionOverlay = document.getElementById("transactionOverlay");

let addTransaction = document.getElementById("addTransaction");

let closeTransaction = document.getElementById("closeTransaction");

let cancelTransaction = document.getElementById("cancelTransaction");

let transactionForm = document.getElementById("transactionForm");

let transactionType = document.getElementById("transactionType");

let transactionTitle = document.getElementById("transactionTitle");

let transactionAmount = document.getElementById("transactionAmount");

let transactionCategory = document.getElementById("transactionCategory");

let transactionDate = document.getElementById("transactionDate");
let searchInput = document.getElementById("searchInput");
let typeFilter = document.getElementById("typeFilter");
let categoryFilter = document.getElementById("categoryFilter");

let monthFilter = document.getElementById("monthFilter");

let monthlyIncome = document.getElementById("monthlyIncome");

let monthlyExpenses = document.getElementById("monthlyExpenses");

let monthlyBalance = document.getElementById("monthlyBalance");
let currentDate = new Date();

let currentYear = currentDate.getFullYear();

let currentMonth = currentDate.getMonth() + 1;

if(currentMonth < 10) {
    currentMonth = "0" + currentMonth;
}

monthFilter.value = currentYear + "-" + currentMonth;

let dateFilter = document.getElementById("dateFilter");

let expenseChart = document.getElementById("expenseChart");

let expenseLegend = document.getElementById("expenseLegend");

let transactions = [];

let savedTransactions = localStorage.getItem("transactions");

if(savedTransactions != null) {
    transactions = JSON.parse(savedTransactions);
}





addTransaction.onclick = function() {
    transactionOverlay.style.display = "flex";
};


cancelTransaction.onclick = function() {
    transactionOverlay.style.display = "none";
};

closeTransaction.onclick = function(){
    transactionOverlay.style.display = "none";
};


transactionForm.onsubmit = function(event) {

    event.preventDefault();

    let transaction = {
        id: Date.now(),
        title: transactionTitle.value,
        amount: Number(transactionAmount.value),
        type: transactionType.value,
        category: transactionCategory.value,
        date: transactionDate.value
    };

    transactions.push(transaction);

    localStorage.setItem("transactions", JSON.stringify(transactions));

    filterTransactions();
    updateSummary();
    updateMonthlyOverview();
    updateExpenseChart();

    transactionForm.reset();

    console.log(transactions);

    transactionOverlay.style.display ="none"

};


function displayTransactions(transactionArray = transactions) {

    transactionList.innerHTML = "";

    transactionArray.forEach(function(transaction) {

        let transactionItem = document.createElement("div");

        transactionItem.classList.add("transaction-item");
        
        transactionItem.classList.add(transaction.type);

        transactionItem.innerHTML = `
            <div class="transaction-details">
                <h4>${transaction.title}</h4>
                <p>${transaction.category} · ${transaction.date}</p>
            </div>

            
           <div class="transaction-right">
               <div class="transaction-amount">
               ${transaction.type == "expense" ? "-" : "+"}₦${transaction.amount}
           </div>

           <button class="delete-transaction" onclick="deleteTransaction(${transaction.id})">
                <i class="fa-solid fa-trash"></i>
           </button>
           </div>

        `;

        transactionList.appendChild(transactionItem);

    });

}


function filterTransactions() {
    let selectedType = typeFilter.value;
    let selectedCategory = categoryFilter.value;
    let selectedDate = dateFilter.value;

    let filteredTransactions = transactions.filter(function(transaction) {

        let typeMatch = selectedType == "all" || transaction.type == selectedType;

        let categoryMatch = selectedCategory == "all" || transaction.category == selectedCategory;

        return typeMatch && categoryMatch;
    });

    // DATE FILTER
    if(selectedDate != "") {
        filteredTransactions = filteredTransactions.filter(function(transaction) {
            return transaction.date == selectedDate;
        });
    }

    // SEARCH FILTER
    let searchText = searchInput.value.toLowerCase();

    filteredTransactions = filteredTransactions.filter(function(transaction) {
        return transaction.title.toLowerCase().includes(searchText);
    });

    displayTransactions(filteredTransactions);
}

// EVENT LISTENERS
typeFilter.onchange = function() {
    filterTransactions();
};

categoryFilter.onchange = function() {
    filterTransactions();
};

dateFilter.onchange = function() {
    filterTransactions();
};
monthFilter.onchange = function() {
    updateMonthlyOverview();
    updateExpenseChart();
};

function deleteTransaction(id) {

    transactions = transactions.filter(function(transaction) {

        return transaction.id != id;

    });

    localStorage.setItem("transactions", JSON.stringify(transactions));

    filterTransactions();

    updateSummary();
    updateMonthlyOverview();
    updateExpenseChart();
}



function updateSummary() {

    let income = transactions.reduce(function(total, transaction) {

        if(transaction.type == "income") {
            return total + transaction.amount;
        }

        return total;

    }, 0);


    let expenses = transactions.reduce(function(total, transaction) {

        if(transaction.type == "expense") {
            return total + transaction.amount;
        }

        return total;

    }, 0);

    let balance = income - expenses;


    totalIncome.textContent = "₦" + income;

    totalExpenses.textContent = "₦" + expenses;

    totalBalance.textContent = "₦" + balance;

}

function updateMonthlyOverview() {

    let selectedMonth = monthFilter.value;

    let monthlyTransactions = transactions.filter(function(transaction) {
        return transaction.date.slice(0, 7) == selectedMonth;
    });

    let income = monthlyTransactions.reduce(function(total, transaction) {

        if(transaction.type == "income") {
            return total + transaction.amount;
        }

        return total;

    }, 0);


    let expenses = monthlyTransactions.reduce(function(total, transaction) {

        if(transaction.type == "expense") {
            return total + transaction.amount;
        }

        return total;

    }, 0);


    let balance = income - expenses;


    monthlyIncome.textContent = "₦" + income;

    monthlyExpenses.textContent = "₦" + expenses;

    monthlyBalance.textContent = "₦" + balance;

}

function updateExpenseChart() {
    let selectedMonth = monthFilter.value;

    let monthlyTransactions = transactions.filter(function(transaction) {
        return transaction.date.slice(0, 7) == selectedMonth;
    });

    let expenseTransactions = monthlyTransactions.filter(function(transaction) {
        return transaction.type == "expense";
    });

    let categoryTotals = [];

    expenseTransactions.forEach(function(transaction) {

        let categoryFound = false;

        categoryTotals.forEach(function(category) {

            if(category.name == transaction.category) {
                category.amount += transaction.amount;
                categoryFound = true;
            }

        });

        if(categoryFound == false) {
            categoryTotals.push({
                name: transaction.category,
                amount: transaction.amount
            });
        }

    });

    let totalExpenses = categoryTotals.reduce(function(total, category) {
        return total + category.amount;
    }, 0);

    if(totalExpenses == 0) {
    expenseChart.style.background = "#e5e7eb";
    expenseLegend.innerHTML = "No expenses for this month";
    return;
    }

    let chartColors = [
        "#10b981",
        "#3b82f6",
        "#f59e0b",
        "#ef4444",
        "#8b5cf6",
        "#06b6d4",
        "#ec4899",
        "#84cc16",
        "#64748b",
        "#f97316"
    ];

    let gradient = "";
    let start = 0;
    let legendHTML = "";

    categoryTotals.forEach(function(category, index) {

        let percentage = (category.amount / totalExpenses) * 100;

        let end = start + percentage;

        let color = chartColors[index % chartColors.length];

        gradient += color + " " + start + "% " + end + "%, ";

        start = end;
        legendHTML += `
    <div class="legend-item">
        <span class="legend-color" style="background: ${color}"></span>
        <span>${category.name} - ₦${category.amount} (${percentage.toFixed(1)}%)</span>
    </div>
`;

    });
    gradient = gradient.slice(0, -2);

expenseChart.style.background = "conic-gradient(" + gradient + ")";

expenseLegend.innerHTML = legendHTML;

}

searchInput.oninput = function() {
    filterTransactions();
};


displayTransactions();
updateSummary();
updateMonthlyOverview();
updateExpenseChart();