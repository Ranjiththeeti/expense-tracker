import React, { useState, useEffect } from "react";
import "./App.css";
import axios from "axios";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Label } from "./components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Badge } from "./components/ui/badge";
import { Separator } from "./components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./components/ui/dialog";
import { Textarea } from "./components/ui/textarea";
import { Calendar } from "./components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Plus, TrendingUp, TrendingDown, Wallet, PieChart, BarChart3, Activity } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, Legend } from 'recharts';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  // Main States
  const [currentUser, setCurrentUser] = useState(null);
  const [showRoleSelection, setShowRoleSelection] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [insights, setInsights] = useState([]);
  
  // Form States
  const [userName, setUserName] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [categories, setCategories] = useState([]);
  
  // Expense Form States
  const [expenseForm, setExpenseForm] = useState({
    category: "",
    amount: "",
    description: "",
    date: new Date()
  });
  
  // Income Form States  
  const [incomeForm, setIncomeForm] = useState({
    amount: "",
    source: "",
    date: new Date()
  });

  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showIncomeDialog, setShowIncomeDialog] = useState(false);

  // Role Selection Functions
  const handleRoleSelection = async () => {
    if (!userName || !selectedRole) {
      alert("Please enter your name and select a role!");
      return;
    }

    try {
      const response = await axios.post(`${API}/users`, {
        name: userName,
        role: selectedRole
      });
      
      setCurrentUser(response.data);
      setShowRoleSelection(false);
      
      // Load categories for the selected role
      const categoriesResponse = await axios.get(`${API}/categories/${selectedRole}`);
      setCategories(categoriesResponse.data.categories);
      
      // Load dashboard data
      loadDashboardData(response.data.id);
      loadExpenses(response.data.id);
      loadInsights(response.data.id);
    } catch (error) {
      console.error("Error creating user:", error);
      alert("Error creating user. Please try again.");
    }
  };

  // Data Loading Functions
  const loadDashboardData = async (userId) => {
    try {
      const response = await axios.get(`${API}/dashboard/${userId}`);
      setDashboardData(response.data);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    }
  };

  const loadExpenses = async (userId) => {
    try {
      const response = await axios.get(`${API}/expenses/${userId}`);
      setExpenses(response.data);
    } catch (error) {
      console.error("Error loading expenses:", error);
    }
  };

  const loadInsights = async (userId) => {
    try {
      const response = await axios.get(`${API}/insights/${userId}`);
      setInsights(response.data.insights);
    } catch (error) {
      console.error("Error loading insights:", error);
    }
  };

  // Add Income Function
  const handleAddIncome = async () => {
    if (!incomeForm.amount || !incomeForm.source) {
      alert("Please fill all income fields!");
      return;
    }

    try {
      console.log("Adding income:", {
        user_id: currentUser.id,
        amount: parseFloat(incomeForm.amount),
        source: incomeForm.source,
        date: format(incomeForm.date, "yyyy-MM-dd")
      });

      const response = await axios.post(`${API}/income`, {
        user_id: currentUser.id,
        amount: parseFloat(incomeForm.amount),
        source: incomeForm.source,
        date: format(incomeForm.date, "yyyy-MM-dd")
      });
      
      console.log("Income added successfully:", response.data);
      
      setIncomeForm({ amount: "", source: "", date: new Date() });
      setShowIncomeDialog(false);
      
      // Refresh all data
      await loadDashboardData(currentUser.id);
      await loadInsights(currentUser.id);
      
      alert("Income added successfully!");
    } catch (error) {
      console.error("Error adding income:", error);
      alert(`Error adding income: ${error.response?.data?.detail || error.message}`);
    }
  };

  // Add Expense Function
  const handleAddExpense = async () => {
    if (!expenseForm.category || !expenseForm.amount || !expenseForm.description) {
      alert("Please fill all expense fields!");
      return;
    }

    try {
      console.log("Adding expense:", {
        user_id: currentUser.id,
        category: expenseForm.category,
        amount: parseFloat(expenseForm.amount),
        description: expenseForm.description,
        date: format(expenseForm.date, "yyyy-MM-dd")
      });

      const response = await axios.post(`${API}/expenses`, {
        user_id: currentUser.id,
        category: expenseForm.category,
        amount: parseFloat(expenseForm.amount),
        description: expenseForm.description,
        date: format(expenseForm.date, "yyyy-MM-dd")
      });
      
      console.log("Expense added successfully:", response.data);
      
      setExpenseForm({ category: "", amount: "", description: "", date: new Date() });
      setShowExpenseDialog(false);
      
      // Refresh all data
      await loadDashboardData(currentUser.id);
      await loadExpenses(currentUser.id);
      await loadInsights(currentUser.id);
      
      alert("Expense added successfully!");
    } catch (error) {
      console.error("Error adding expense:", error);
      alert(`Error adding expense: ${error.response?.data?.detail || error.message}`);
    }
  };

  // Delete Expense Function
  const handleDeleteExpense = async (expenseId) => {
    try {
      await axios.delete(`${API}/expenses/${expenseId}`);
      loadDashboardData(currentUser.id);
      loadExpenses(currentUser.id);
      loadInsights(currentUser.id);
    } catch (error) {
      console.error("Error deleting expense:", error);
    }
  };

  // Category Icons
  const getCategoryIcon = (category) => {
    const icons = {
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
    return icons[category] || "💸";
  };

  // Role Selection Screen
  if (showRoleSelection) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center">
              <Wallet className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-800">Smart Expense Tracker</CardTitle>
            <p className="text-gray-600">Track your daily expenses smartly</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-700 font-medium">Your Name</Label>
              <Input
                id="name"
                placeholder="Enter your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="border-gray-200 focus:border-emerald-500"
              />
            </div>
            
            <div className="space-y-3">
              <Label className="text-gray-700 font-medium">Select Your Role</Label>
              <div className="grid gap-3">
                {[
                  { value: "student", label: "Student", desc: "Pocket money & daily expenses", icon: "🎓" },
                  { value: "employee", label: "Employee", desc: "Salary & monthly bills", icon: "💼" }, 
                  { value: "family", label: "Family", desc: "Household income & expenses", icon: "🏠" }
                ].map((role) => (
                  <div
                    key={role.value}
                    onClick={() => setSelectedRole(role.value)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                      selectedRole === role.value
                        ? "border-emerald-500 bg-emerald-50 shadow-sm"
                        : "border-gray-200 hover:border-emerald-300"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{role.icon}</span>
                      <div>
                        <div className="font-medium text-gray-800">{role.label}</div>
                        <div className="text-sm text-gray-600">{role.desc}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <Button 
              onClick={handleRoleSelection}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium py-6 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
              disabled={!userName || !selectedRole}
            >
              Start Tracking Expenses
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Main Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Smart Expense Tracker</h1>
                <p className="text-sm text-gray-600">Welcome back, {currentUser?.name}!</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Dialog open={showIncomeDialog} onOpenChange={setShowIncomeDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-green-500 hover:bg-green-600 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Income
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md pointer-events-auto" onPointerDownOutside={(e) => e.preventDefault()}>
                  <DialogHeader>
                    <DialogTitle>Add Income</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Amount (₹)</Label>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        value={incomeForm.amount}
                        onChange={(e) => setIncomeForm({ ...incomeForm, amount: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Source</Label>
                      <Input
                        placeholder="Salary, Pocket Money, etc."
                        value={incomeForm.source}
                        onChange={(e) => setIncomeForm({ ...incomeForm, source: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(incomeForm.date, "PPP")}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={incomeForm.date}
                            onSelect={(date) => setIncomeForm({ ...incomeForm, date: date || new Date() })}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setShowIncomeDialog(false)} 
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleAddIncome} 
                        className="flex-1 bg-green-500 hover:bg-green-600"
                      >
                        Add Income
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-500 hover:bg-emerald-600 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Expense
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md pointer-events-auto" onPointerDownOutside={(e) => e.preventDefault()}>
                  <DialogHeader>
                    <DialogTitle>Add Expense</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Category</Label>
                      <Select value={expenseForm.category} onValueChange={(value) => setExpenseForm({ ...expenseForm, category: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {getCategoryIcon(category)} {category}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Amount (₹)</Label>
                      <Input
                        type="number"
                        placeholder="Enter amount"
                        value={expenseForm.amount}
                        onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        placeholder="What did you spend on?"
                        value={expenseForm.description}
                        onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Date</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(expenseForm.date, "PPP")}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={expenseForm.date}
                            onSelect={(date) => setExpenseForm({ ...expenseForm, date: date || new Date() })}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        onClick={() => setShowExpenseDialog(false)} 
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleAddExpense} 
                        className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                      >
                        Add Expense
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 bg-white/50 backdrop-blur-sm">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="expenses" className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Expenses
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="insights" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Insights
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {dashboardData && (
              <div className="grid gap-6 md:grid-cols-3">
                <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-100">Total Income</p>
                        <p className="text-3xl font-bold">₹{dashboardData.total_income.toFixed(0)}</p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-green-200" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-red-500 to-rose-600 text-white border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-red-100">Total Spent</p>
                        <p className="text-3xl font-bold">₹{dashboardData.total_expenses.toFixed(0)}</p>
                      </div>
                      <TrendingDown className="w-8 h-8 text-red-200" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-0">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-100">Available Balance</p>
                        <p className="text-3xl font-bold">₹{dashboardData.available_balance.toFixed(0)}</p>
                      </div>
                      <Wallet className="w-8 h-8 text-blue-200" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Category Breakdown */}
            {dashboardData && Object.keys(dashboardData.category_breakdown).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="w-5 h-5" />
                    Category Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3">
                    {Object.entries(dashboardData.category_breakdown).map(([category, amount]) => (
                      <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getCategoryIcon(category)}</span>
                          <span className="font-medium">{category}</span>
                        </div>
                        <Badge variant="secondary">₹{amount.toFixed(0)}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Expenses</CardTitle>
              </CardHeader>
              <CardContent>
                {expenses.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No expenses recorded yet. Start adding expenses to see them here!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {expenses.slice(0, 10).map((expense) => (
                      <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{getCategoryIcon(expense.category)}</span>
                          <div>
                            <p className="font-medium">{expense.description}</p>
                            <p className="text-sm text-gray-600">{expense.category} • {expense.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-red-600">₹{expense.amount}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteExpense(expense.id)}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            {dashboardData && (
              <div className="grid gap-6 md:grid-cols-2">
                {/* Category Spending Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="w-5 h-5" />
                      Category Spending Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {Object.keys(dashboardData.category_breakdown).length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <RechartsPieChart>
                          <Pie
                            data={Object.entries(dashboardData.category_breakdown).map(([category, amount]) => ({
                              name: category,
                              value: amount,
                              icon: getCategoryIcon(category)
                            }))}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {Object.entries(dashboardData.category_breakdown).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={[
                                '#10b981', '#ef4444', '#3b82f6', '#f59e0b', 
                                '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316'
                              ][index % 9]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`₹${value}`, 'Amount']} />
                        </RechartsPieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-[300px] flex items-center justify-center text-gray-500">
                        <div className="text-center">
                          <PieChart className="w-16 h-16 mx-auto mb-4 opacity-50" />
                          <p>No expense data yet</p>
                          <p className="text-sm">Start adding expenses to see the breakdown</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Daily Spending Trend */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Daily Spending Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {Object.keys(dashboardData.daily_expenses).length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={Object.entries(dashboardData.daily_expenses)
                            .map(([date, amount]) => ({
                              date: new Date(date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
                              amount: amount,
                              fullDate: date
                            }))
                            .sort((a, b) => new Date(a.fullDate) - new Date(b.fullDate))
                            .slice(-7) // Last 7 days
                          }
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Tooltip formatter={(value) => [`₹${value}`, 'Spent']} />
                          <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-[300px] flex items-center justify-center text-gray-500">
                        <div className="text-center">
                          <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                          <p>No daily data yet</p>
                          <p className="text-sm">Add some expenses to see trends</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Monthly Overview */}
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Monthly Financial Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart
                        data={[
                          {
                            name: 'Current Month',
                            income: dashboardData.total_income,
                            expenses: dashboardData.total_expenses,
                            savings: dashboardData.available_balance
                          }
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => [`₹${value}`, '']} />
                        <Legend />
                        <Line type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} name="Income" />
                        <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} name="Expenses" />
                        <Line type="monotone" dataKey="savings" stroke="#3b82f6" strokeWidth={3} name="Available Balance" />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Spending Statistics */}
                <Card className="md:col-span-2">
                  <CardHeader>
                    <CardTitle>Spending Statistics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-4">
                      <div className="p-4 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">
                          {dashboardData.total_income > 0 ? 
                            Math.round((dashboardData.available_balance / dashboardData.total_income) * 100) : 0}%
                        </div>
                        <div className="text-sm text-green-700">Savings Rate</div>
                      </div>
                      
                      <div className="p-4 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">
                          {Object.keys(dashboardData.category_breakdown).length}
                        </div>
                        <div className="text-sm text-blue-700">Categories Used</div>
                      </div>
                      
                      <div className="p-4 bg-purple-50 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">
                          ₹{Object.keys(dashboardData.category_breakdown).length > 0 ? 
                            Math.round(dashboardData.total_expenses / Object.keys(dashboardData.category_breakdown).length) : 0}
                        </div>
                        <div className="text-sm text-purple-700">Avg per Category</div>
                      </div>
                      
                      <div className="p-4 bg-orange-50 rounded-lg">
                        <div className="text-2xl font-bold text-orange-600">
                          {Object.keys(dashboardData.daily_expenses).length}
                        </div>
                        <div className="text-sm text-orange-700">Days Tracked</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
            
            {!dashboardData && (
              <Card>
                <CardContent className="p-8">
                  <div className="text-center">
                    <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No data available for analytics</p>
                    <p className="text-sm text-gray-400 mt-2">Start by adding some income and expenses</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Smart Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No insights available yet. Add some expenses to get personalized insights!</p>
                    </div>
                  ) : (
                    insights.map((insight, index) => (
                      <div key={index} className="p-4 bg-gradient-to-r from-cyan-50 to-blue-50 border-l-4 border-cyan-500 rounded-r-lg">
                        <p className="text-gray-700">{insight}</p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-emerald-100 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center">
          <p className="text-gray-600">Created by <span className="font-semibold text-emerald-600">Ranjith</span></p>
        </div>
      </footer>
    </div>
  );
}

export default App;