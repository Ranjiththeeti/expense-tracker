import requests
import sys
import json
from datetime import datetime, date

class ExpenseTrackerAPITester:
    def __init__(self, base_url="https://rupee-track-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.test_user_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_create_user(self):
        """Test user creation"""
        test_data = {
            "name": f"Test User {datetime.now().strftime('%H%M%S')}",
            "role": "student"
        }
        success, response = self.run_test("Create User", "POST", "users", 200, data=test_data)
        if success and 'id' in response:
            self.test_user_id = response['id']
            print(f"   Created user with ID: {self.test_user_id}")
        return success

    def test_get_users(self):
        """Test getting all users"""
        return self.run_test("Get All Users", "GET", "users", 200)

    def test_get_user_by_id(self):
        """Test getting user by ID"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        return self.run_test("Get User by ID", "GET", f"users/{self.test_user_id}", 200)

    def test_get_categories(self):
        """Test getting categories for different roles"""
        roles = ["student", "employee", "family"]
        all_passed = True
        
        for role in roles:
            success, _ = self.run_test(f"Get Categories for {role}", "GET", f"categories/{role}", 200)
            if not success:
                all_passed = False
        
        return all_passed

    def test_add_income(self):
        """Test adding income"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
            
        test_data = {
            "user_id": self.test_user_id,
            "amount": 5000.0,
            "source": "Pocket Money",
            "date": date.today().isoformat()
        }
        return self.run_test("Add Income", "POST", "income", 200, data=test_data)

    def test_get_user_income(self):
        """Test getting user income"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        return self.run_test("Get User Income", "GET", f"income/{self.test_user_id}", 200)

    def test_add_expense(self):
        """Test adding expense"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
            
        test_data = {
            "user_id": self.test_user_id,
            "category": "Food",
            "amount": 150.0,
            "description": "Lunch at cafeteria",
            "date": date.today().isoformat()
        }
        success, response = self.run_test("Add Expense", "POST", "expenses", 200, data=test_data)
        if success and 'id' in response:
            self.test_expense_id = response['id']
        return success

    def test_get_user_expenses(self):
        """Test getting user expenses"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        return self.run_test("Get User Expenses", "GET", f"expenses/{self.test_user_id}", 200)

    def test_dashboard_stats(self):
        """Test dashboard analytics"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        return self.run_test("Get Dashboard Stats", "GET", f"dashboard/{self.test_user_id}", 200)

    def test_smart_insights(self):
        """Test smart insights"""
        if not self.test_user_id:
            print("❌ No test user ID available")
            return False
        return self.run_test("Get Smart Insights", "GET", f"insights/{self.test_user_id}", 200)

    def test_delete_expense(self):
        """Test deleting expense"""
        if not hasattr(self, 'test_expense_id'):
            print("❌ No test expense ID available")
            return False
        return self.run_test("Delete Expense", "DELETE", f"expenses/{self.test_expense_id}", 200)

def main():
    print("🚀 Starting Smart Daily Expense Tracker API Tests")
    print("=" * 60)
    
    tester = ExpenseTrackerAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Create User", tester.test_create_user),
        ("Get All Users", tester.test_get_users),
        ("Get User by ID", tester.test_get_user_by_id),
        ("Get Categories", tester.test_get_categories),
        ("Add Income", tester.test_add_income),
        ("Get User Income", tester.test_get_user_income),
        ("Add Expense", tester.test_add_expense),
        ("Get User Expenses", tester.test_get_user_expenses),
        ("Dashboard Stats", tester.test_dashboard_stats),
        ("Smart Insights", tester.test_smart_insights),
        ("Delete Expense", tester.test_delete_expense),
    ]
    
    # Run all tests
    for test_name, test_func in tests:
        try:
            test_func()
        except Exception as e:
            print(f"❌ {test_name} failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed. Check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())