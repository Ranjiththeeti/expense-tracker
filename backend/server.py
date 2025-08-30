from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date
from collections import defaultdict

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Helper functions for MongoDB serialization
def prepare_for_mongo(data):
    if isinstance(data.get('date'), date):
        data['date'] = data['date'].isoformat()
    return data

def parse_from_mongo(item):
    if isinstance(item.get('date'), str):
        item['date'] = datetime.fromisoformat(item['date']).date()
    return item

# Define Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    role: str  # "student", "employee", "family"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    name: str
    role: str

class Income(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    amount: float
    source: str
    date: date
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class IncomeCreate(BaseModel):
    user_id: str
    amount: float
    source: str
    date: date

class Expense(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    category: str
    amount: float
    description: str
    date: date
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExpenseCreate(BaseModel):
    user_id: str
    category: str
    amount: float
    description: str
    date: date

class DashboardStats(BaseModel):
    total_income: float
    total_expenses: float
    available_balance: float
    category_breakdown: dict
    daily_expenses: dict

# Categories based on role
CATEGORIES = {
    "student": ["Food", "Travel", "Education", "Entertainment", "Shopping", "Others"],
    "employee": ["Food", "Travel", "Bills & Utilities", "Entertainment", "Shopping", "Health", "Savings", "Others"],
    "family": ["Food", "Travel", "Education", "Bills & Utilities", "Shopping", "Entertainment", "Health", "Savings", "Others"]
}

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Smart Expense Tracker API"}

# User Management
@api_router.post("/users", response_model=User)
async def create_user(user_input: UserCreate):
    user_dict = user_input.dict()
    user_obj = User(**user_dict)
    await db.users.insert_one(user_obj.dict())
    return user_obj

@api_router.get("/users", response_model=List[User])
async def get_users():
    users = await db.users.find().to_list(length=None)
    return [User(**user) for user in users]

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user)

# Income Management
@api_router.post("/income", response_model=Income)
async def create_income(income_input: IncomeCreate):
    income_dict = prepare_for_mongo(income_input.dict())
    income_obj = Income(**income_input.dict())
    await db.income.insert_one(income_dict)
    return income_obj

@api_router.get("/income/{user_id}", response_model=List[Income])
async def get_user_income(user_id: str):
    income_records = await db.income.find({"user_id": user_id}).to_list(length=None)
    return [Income(**parse_from_mongo(record)) for record in income_records]

# Expense Management  
@api_router.post("/expenses", response_model=Expense)
async def create_expense(expense_input: ExpenseCreate):
    expense_dict = prepare_for_mongo(expense_input.dict())
    expense_obj = Expense(**expense_input.dict())
    await db.expenses.insert_one(expense_dict)
    return expense_obj

@api_router.get("/expenses/{user_id}", response_model=List[Expense])
async def get_user_expenses(user_id: str):
    expenses = await db.expenses.find({"user_id": user_id}).to_list(length=None)
    return [Expense(**parse_from_mongo(expense)) for expense in expenses]

@api_router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str):
    result = await db.expenses.delete_one({"id": expense_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted successfully"}

# Categories
@api_router.get("/categories/{role}")
async def get_categories(role: str):
    if role not in CATEGORIES:
        raise HTTPException(status_code=404, detail="Invalid role")
    return {"categories": CATEGORIES[role]}

# Dashboard Analytics
@api_router.get("/dashboard/{user_id}", response_model=DashboardStats)
async def get_dashboard_stats(user_id: str):
    # Get total income
    income_records = await db.income.find({"user_id": user_id}).to_list(length=None)
    total_income = sum(record["amount"] for record in income_records)
    
    # Get expenses
    expenses = await db.expenses.find({"user_id": user_id}).to_list(length=None)
    total_expenses = sum(expense["amount"] for expense in expenses)
    
    # Available balance
    available_balance = total_income - total_expenses
    
    # Category breakdown
    category_breakdown = defaultdict(float)
    for expense in expenses:
        category_breakdown[expense["category"]] += expense["amount"]
    
    # Daily expenses (last 30 days)
    daily_expenses = defaultdict(float)
    for expense in expenses:
        expense_date = expense["date"] if isinstance(expense["date"], str) else expense["date"].isoformat()
        daily_expenses[expense_date] += expense["amount"]
    
    return DashboardStats(
        total_income=total_income,
        total_expenses=total_expenses,
        available_balance=available_balance,
        category_breakdown=dict(category_breakdown),
        daily_expenses=dict(daily_expenses)
    )

# Smart Insights
@api_router.get("/insights/{user_id}")
async def get_smart_insights(user_id: str):
    # Get recent expenses (last 7 days)
    expenses = await db.expenses.find({"user_id": user_id}).to_list(length=None)
    
    if not expenses:
        return {"insights": ["Start tracking your expenses to get personalized insights!"]}
    
    insights = []
    
    # Calculate category spending
    category_totals = defaultdict(float)
    for expense in expenses:
        category_totals[expense["category"]] += expense["amount"]
    
    # Find highest spending category
    if category_totals:
        highest_category = max(category_totals, key=category_totals.get)
        highest_amount = category_totals[highest_category]
        insights.append(f"💰 You spent ₹{highest_amount:.0f} on {highest_category} - your highest expense category!")
    
    # Check if user is spending more than 80% of income
    income_records = await db.income.find({"user_id": user_id}).to_list(length=None)
    total_income = sum(record["amount"] for record in income_records)
    total_expenses = sum(expense["amount"] for expense in expenses)
    
    if total_income > 0:
        spending_percentage = (total_expenses / total_income) * 100
        if spending_percentage > 80:
            insights.append(f"⚠️ You've spent {spending_percentage:.0f}% of your income. Consider reducing expenses!")
        elif spending_percentage < 50:
            insights.append(f"🎉 Great job! You've only spent {spending_percentage:.0f}% of your income. You're saving well!")
    
    # Recent expense pattern
    recent_total = sum(expense["amount"] for expense in (expenses[-7:] if len(expenses) > 7 else expenses))
    if recent_total > 1000:
        insights.append(f"🚨 You spent ₹{recent_total:.0f} recently. Consider tracking daily expenses more carefully!")
    
    return {"insights": insights if insights else ["Keep tracking your expenses to see personalized insights!"]}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()