// Smart Daily Expense Tracker - Pure JavaScript Application
class ExpenseTracker {
    constructor() {
        this.currentUser = null;
        this.expenses = [];
        this.income = [];
        this.categories = {
            student: ["Food", "Travel", "Education", "Entertainment", "Shopping", "Others"],
            employee: ["Food", "Travel", "Bills & Utilities", "Entertainment", "Shopping", "Health", "Savings", "Others"],
            family: ["Food", "Travel", "Education", "Bills & Utilities", "Shopping", "Entertainment", "Health", "Savings", "Others"]
        };
        this.categoryIcons = {
            "Food": "🍔",
            "Travel": "🚍",
            "Education": "📚",
            "Bills & Utilities": "💡",
            "Shopping": "🛒",
            "Entertainment": "🎉",
            "Health": "🏥",
            "Savings": "💰",
            "Others": "✨"
        };
        this.charts = {};
        
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.setDefaultDates();
        
        // Show role selection if no user exists
        if (!this.currentUser) {
            this.showScreen('roleSelectionScreen');
        } else {
            this.showDashboard();
        }
    }

    // Data Management
    loadData() {
        const userData = localStorage.getItem('expenseTracker_user');
        const expensesData = localStorage.getItem('expenseTracker_expenses');
        const incomeData = localStorage.getItem('expenseTracker_income');

        if (userData) {
            this.currentUser = JSON.parse(userData);
        }
        
        if (expensesData) {
            this.expenses = JSON.parse(expensesData);
        }
        
        if (incomeData) {
            this.income = JSON.parse(incomeData);
        }
    }

    saveData() {
        localStorage.setItem('expenseTracker_user', JSON.stringify(this.currentUser));
        localStorage.setItem('expenseTracker_expenses', JSON.stringify(this.expenses));
        localStorage.setItem('expenseTracker_income', JSON.stringify(this.income));
    }

    // Event Listeners
    setupEventListeners() {
        // Role Selection
        document.getElementById('userName').addEventListener('input', this.validateRoleForm.bind(this));
        document.querySelectorAll('.role-option').forEach(option => {
            option.addEventListener('click', this.selectRole.bind(this));
        });
        document.getElementById('startTrackingBtn').addEventListener('click', this.createUser.bind(this));

        // Navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', this.switchTab.bind(this));
        });

        // Add Income/Expense buttons
        document.getElementById('addIncomeBtn').addEventListener('click', () => this.showModal('incomeModal'));
        document.getElementById('addExpenseBtn').addEventListener('click', () => this.showModal('expenseModal'));

        // Modal controls
        document.querySelectorAll('.close, [data-modal]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.dataset.modal || e.target.getAttribute('data-modal');
                if (modal) this.hideModal(modal);
            });
        });

        // Form submissions
        document.getElementById('submitIncomeBtn').addEventListener('click', this.addIncome.bind(this));
        document.getElementById('submitExpenseBtn').addEventListener('click', this.addExpense.bind(this));

        // Close modal on backdrop click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideModal(modal.id);
                }
            });
        });
    }

    setDefaultDates() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('incomeDate').value = today;
        document.getElementById('expenseDate').value = today;
    }

    // Screen Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    // Role Selection
    selectRole(e) {
        const roleOption = e.currentTarget;
        const role = roleOption.dataset.role;
        
        // Remove previous selections
        document.querySelectorAll('.role-option').forEach(opt => {
            opt.classList.remove('selected');
        });
        
        // Select current role
        roleOption.classList.add('selected');
        
        // Store selected role
        this.selectedRole = role;
        
        this.validateRoleForm();
    }

    validateRoleForm() {
        const userName = document.getElementById('userName').value.trim();
        const startBtn = document.getElementById('startTrackingBtn');
        
        if (userName && this.selectedRole) {
            startBtn.disabled = false;
        } else {
            startBtn.disabled = true;
        }
    }

    createUser() {
        const userName = document.getElementById('userName').value.trim();
        
        if (!userName || !this.selectedRole) {
            this.showNotification('Please enter your name and select a role!', 'error');
            return;
        }

        this.currentUser = {
            id: this.generateId(),
            name: userName,
            role: this.selectedRole,
            createdAt: new Date().toISOString()
        };

        this.saveData();
        this.showDashboard();
    }

    showDashboard() {
        this.showScreen('dashboardScreen');
        this.updateWelcomeText();
        this.populateExpenseCategories();
        this.updateDashboard();
        this.updateAllTabs();
    }

    updateWelcomeText() {
        if (this.currentUser) {
            document.getElementById('welcomeText').textContent = `Welcome back, ${this.currentUser.name}!`;
        }
    }

    populateExpenseCategories() {
        const select = document.getElementById('expenseCategory');
        select.innerHTML = '<option value="">Select category</option>';
        
        if (this.currentUser && this.categories[this.currentUser.role]) {
            this.categories[this.currentUser.role].forEach(category => {
                const option = document.createElement('option');
                option.value = category;
                option.textContent = `${this.categoryIcons[category]} ${category}`;
                select.appendChild(option);
            });
        }
    }

    // Tab Management
    switchTab(e) {
        const tabName = e.target.dataset.tab;
        
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        e.target.classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}Tab`).classList.add('active');
        
        // Update specific tab content
        switch (tabName) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'expenses':
                this.updateExpensesTab();
                break;
            case 'analytics':
                this.updateAnalyticsTab();
                break;
            case 'insights':
                this.updateInsightsTab();
                break;
        }
    }

    // Modal Management
    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        document.body.style.overflow = '';
        
        // Clear form
        const modal = document.getElementById(modalId);
        const inputs = modal.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            if (input.type !== 'date') {
                input.value = '';
            }
        });
    }

    // Income Management
    addIncome() {
        const amount = parseFloat(document.getElementById('incomeAmount').value);
        const source = document.getElementById('incomeSource').value.trim();
        const date = document.getElementById('incomeDate').value;

        if (!amount || !source || !date) {
            this.showNotification('Please fill all income fields!', 'error');
            return;
        }

        if (amount <= 0) {
            this.showNotification('Amount must be greater than 0!', 'error');
            return;
        }

        const incomeEntry = {
            id: this.generateId(),
            userId: this.currentUser.id,
            amount: amount,
            source: source,
            date: date,
            createdAt: new Date().toISOString()
        };

        this.income.push(incomeEntry);
        this.saveData();
        this.hideModal('incomeModal');
        this.showNotification('Income added successfully!', 'success');
        this.updateAllTabs();
    }

    // Expense Management
    addExpense() {
        const category = document.getElementById('expenseCategory').value;
        const amount = parseFloat(document.getElementById('expenseAmount').value);
        const description = document.getElementById('expenseDescription').value.trim();
        const date = document.getElementById('expenseDate').value;

        if (!category || !amount || !description || !date) {
            this.showNotification('Please fill all expense fields!', 'error');
            return;
        }

        if (amount <= 0) {
            this.showNotification('Amount must be greater than 0!', 'error');
            return;
        }

        const expenseEntry = {
            id: this.generateId(),
            userId: this.currentUser.id,
            category: category,
            amount: amount,
            description: description,
            date: date,
            createdAt: new Date().toISOString()
        };

        this.expenses.push(expenseEntry);
        this.saveData();
        this.hideModal('expenseModal');
        this.showNotification('Expense added successfully!', 'success');
        this.updateAllTabs();
    }

    deleteExpense(expenseId) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(expense => expense.id !== expenseId);
            this.saveData();
            this.showNotification('Expense deleted successfully!', 'success');
            this.updateAllTabs();
        }
    }

    // Dashboard Updates
    updateDashboard() {
        const dashboardData = this.calculateDashboardData();
        
        // Update metric cards
        document.getElementById('totalIncome').textContent = `₹${dashboardData.totalIncome.toLocaleString()}`;
        document.getElementById('totalExpenses').textContent = `₹${dashboardData.totalExpenses.toLocaleString()}`;
        document.getElementById('availableBalance').textContent = `₹${dashboardData.availableBalance.toLocaleString()}`;
        
        // Update category breakdown
        this.updateCategoryBreakdown(dashboardData.categoryBreakdown);
    }

    updateCategoryBreakdown(categoryBreakdown) {
        const container = document.getElementById('categoryBreakdown');
        const listContainer = document.getElementById('categoryList');
        
        if (Object.keys(categoryBreakdown).length === 0) {
            container.style.display = 'none';
            return;
        }
        
        container.style.display = 'block';
        listContainer.innerHTML = '';
        
        Object.entries(categoryBreakdown).forEach(([category, amount]) => {
            const item = document.createElement('div');
            item.className = 'category-item';
            item.innerHTML = `
                <div class="category-info">
                    <span class="category-icon">${this.categoryIcons[category]}</span>
                    <span class="category-name">${category}</span>
                </div>
                <span class="category-amount">₹${amount.toLocaleString()}</span>
            `;
            listContainer.appendChild(item);
        });
    }

    // Expenses Tab
    updateExpensesTab() {
        const container = document.getElementById('expensesList');
        
        if (this.expenses.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No expenses recorded yet.</p>
                    <p>Start adding expenses to see them here!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        
        // Sort expenses by date (newest first)
        const sortedExpenses = [...this.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        sortedExpenses.forEach(expense => {
            const item = document.createElement('div');
            item.className = 'expense-item';
            item.innerHTML = `
                <div class="expense-details">
                    <span class="expense-category-icon">${this.categoryIcons[expense.category]}</span>
                    <div class="expense-info">
                        <h4>${expense.description}</h4>
                        <div class="expense-meta">${expense.category} • ${this.formatDate(expense.date)}</div>
                    </div>
                </div>
                <div class="expense-actions">
                    <span class="expense-amount">₹${expense.amount.toLocaleString()}</span>
                    <button class="btn-danger" onclick="tracker.deleteExpense('${expense.id}')" title="Delete expense">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            container.appendChild(item);
        });
    }

    // Analytics Tab
    updateAnalyticsTab() {
        const dashboardData = this.calculateDashboardData();
        
        // Update statistics
        this.updateStatistics(dashboardData);
        
        // Update charts
        setTimeout(() => {
            this.updatePieChart(dashboardData.categoryBreakdown);
            this.updateBarChart(dashboardData.dailyExpenses);
        }, 100);
    }

    updateStatistics(dashboardData) {
        const savingsRate = dashboardData.totalIncome > 0 
            ? Math.round((dashboardData.availableBalance / dashboardData.totalIncome) * 100) 
            : 0;
            
        const categoriesUsed = Object.keys(dashboardData.categoryBreakdown).length;
        const avgPerCategory = categoriesUsed > 0 
            ? Math.round(dashboardData.totalExpenses / categoriesUsed) 
            : 0;
            
        const daysTracked = new Set(this.expenses.map(e => e.date)).size;
        
        document.getElementById('savingsRate').textContent = `${savingsRate}%`;
        document.getElementById('categoriesUsed').textContent = categoriesUsed;
        document.getElementById('avgPerCategory').textContent = `₹${avgPerCategory.toLocaleString()}`;
        document.getElementById('daysTracked').textContent = daysTracked;
    }

    updatePieChart(categoryBreakdown) {
        const ctx = document.getElementById('pieChart');
        if (!ctx) return;

        // Destroy existing chart
        if (this.charts.pie) {
            this.charts.pie.destroy();
        }

        if (Object.keys(categoryBreakdown).length === 0) {
            ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
            return;
        }

        const data = Object.entries(categoryBreakdown).map(([category, amount]) => ({
            label: category,
            data: amount
        }));

        this.charts.pie = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.map(d => d.label),
                datasets: [{
                    data: data.map(d => d.data),
                    backgroundColor: [
                        '#10b981', '#ef4444', '#3b82f6', '#f59e0b',
                        '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ₹${context.parsed.toLocaleString()}`;
                            }
                        }
                    }
                }
            }
        });
    }

    updateBarChart(dailyExpenses) {
        const ctx = document.getElementById('barChart');
        if (!ctx) return;

        // Destroy existing chart
        if (this.charts.bar) {
            this.charts.bar.destroy();
        }

        if (Object.keys(dailyExpenses).length === 0) {
            ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
            return;
        }

        // Sort by date and take last 7 days
        const sortedData = Object.entries(dailyExpenses)
            .sort(([a], [b]) => new Date(a) - new Date(b))
            .slice(-7);

        this.charts.bar = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: sortedData.map(([date]) => this.formatDate(date, true)),
                datasets: [{
                    label: 'Daily Spending',
                    data: sortedData.map(([, amount]) => amount),
                    backgroundColor: '#10b981',
                    borderColor: '#059669',
                    borderWidth: 1,
                    borderRadius: 4,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString();
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Spent: ₹${context.parsed.y.toLocaleString()}`;
                            }
                        }
                    }
                }
            }
        });
    }

    // Insights Tab
    updateInsightsTab() {
        const container = document.getElementById('insightsList');
        const insights = this.generateInsights();
        
        if (insights.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-brain"></i>
                    <p>No insights available yet.</p>
                    <p>Add some expenses to get personalized insights!</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = '';
        insights.forEach(insight => {
            const item = document.createElement('div');
            item.className = 'insight-item';
            item.innerHTML = `<p class="insight-text">${insight}</p>`;
            container.appendChild(item);
        });
    }

    generateInsights() {
        const insights = [];
        
        if (this.expenses.length === 0) {
            return ["Start tracking your expenses to get personalized insights!"];
        }
        
        const dashboardData = this.calculateDashboardData();
        
        // Find highest spending category
        if (Object.keys(dashboardData.categoryBreakdown).length > 0) {
            const highestCategory = Object.entries(dashboardData.categoryBreakdown)
                .reduce((a, b) => a[1] > b[1] ? a : b);
            insights.push(`💰 You spent ₹${highestCategory[1].toLocaleString()} on ${highestCategory[0]} - your highest expense category!`);
        }
        
        // Savings rate insight
        if (dashboardData.totalIncome > 0) {
            const savingsRate = (dashboardData.availableBalance / dashboardData.totalIncome) * 100;
            if (savingsRate > 70) {
                insights.push(`🎉 Excellent! You've saved ${savingsRate.toFixed(0)}% of your income. You're doing great!`);
            } else if (savingsRate > 50) {
                insights.push(`👍 Good job! You've saved ${savingsRate.toFixed(0)}% of your income. Keep it up!`);
            } else if (savingsRate < 20) {
                insights.push(`⚠️ You've only saved ${savingsRate.toFixed(0)}% of your income. Consider reducing expenses!`);
            }
        }
        
        // Recent spending pattern
        const recentTotal = this.expenses
            .filter(expense => {
                const expenseDate = new Date(expense.date);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return expenseDate >= weekAgo;
            })
            .reduce((sum, expense) => sum + expense.amount, 0);
            
        if (recentTotal > 5000) {
            insights.push(`🚨 You spent ₹${recentTotal.toLocaleString()} in the last week. Consider tracking daily expenses more carefully!`);
        } else if (recentTotal > 0) {
            insights.push(`📊 You spent ₹${recentTotal.toLocaleString()} in the last week. ${recentTotal < 1000 ? 'Great self-control!' : 'Keep monitoring your spending.'}`);
        }
        
        return insights;
    }

    // Data Calculations
    calculateDashboardData() {
        const totalIncome = this.income.reduce((sum, inc) => sum + inc.amount, 0);
        const totalExpenses = this.expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const availableBalance = totalIncome - totalExpenses;
        
        // Category breakdown
        const categoryBreakdown = {};
        this.expenses.forEach(expense => {
            if (categoryBreakdown[expense.category]) {
                categoryBreakdown[expense.category] += expense.amount;
            } else {
                categoryBreakdown[expense.category] = expense.amount;
            }
        });
        
        // Daily expenses
        const dailyExpenses = {};
        this.expenses.forEach(expense => {
            if (dailyExpenses[expense.date]) {
                dailyExpenses[expense.date] += expense.amount;
            } else {
                dailyExpenses[expense.date] = expense.amount;
            }
        });
        
        return {
            totalIncome,
            totalExpenses,
            availableBalance,
            categoryBreakdown,
            dailyExpenses
        };
    }

    updateAllTabs() {
        this.updateDashboard();
        this.updateExpensesTab();
        this.updateAnalyticsTab();
        this.updateInsightsTab();
    }

    // Utility Functions
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    formatDate(dateString, short = false) {
        const date = new Date(dateString);
        if (short) {
            return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        }
        return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 10000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        `;
        
        // Set background color based on type
        switch (type) {
            case 'success':
                notification.style.background = '#22c55e';
                break;
            case 'error':
                notification.style.background = '#ef4444';
                break;
            default:
                notification.style.background = '#3b82f6';
        }
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Clear all data (for testing/reset)
    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            localStorage.removeItem('expenseTracker_user');
            localStorage.removeItem('expenseTracker_expenses');
            localStorage.removeItem('expenseTracker_income');
            location.reload();
        }
    }
}

// Initialize the application
const tracker = new ExpenseTracker();

// Add some CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(300px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
    
    .notification {
        animation: slideIn 0.3s ease;
    }
`;
document.head.appendChild(style);