import requests
import sys
import json
from datetime import datetime
import uuid

class HyperLocalMarketplaceAPITester:
    def __init__(self, base_url="https://localserve-hub.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.customer_token = None
        self.provider_token = None
        self.customer_user = None
        self.provider_user = None
        self.test_job_id = None
        self.test_bid_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_categories(self):
        """Test getting service categories"""
        success, response = self.run_test(
            "Get Categories",
            "GET",
            "categories",
            200
        )
        if success and 'categories' in response:
            print(f"   Found {len(response['categories'])} categories")
            return True
        return False

    def test_customer_registration(self):
        """Test customer registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        customer_data = {
            "email": f"customer_{timestamp}@test.com",
            "password": "TestPass123!",
            "name": f"Test Customer {timestamp}",
            "user_type": "customer",
            "city": "Coimbatore"
        }
        
        success, response = self.run_test(
            "Customer Registration",
            "POST",
            "auth/register",
            200,
            data=customer_data
        )
        
        if success and 'access_token' in response:
            self.customer_token = response['access_token']
            self.customer_user = response['user']
            print(f"   Customer registered with ID: {self.customer_user['id']}")
            return True
        return False

    def test_provider_registration(self):
        """Test provider registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        provider_data = {
            "email": f"provider_{timestamp}@test.com",
            "password": "TestPass123!",
            "name": f"Test Provider {timestamp}",
            "user_type": "provider",
            "city": "Coimbatore"
        }
        
        success, response = self.run_test(
            "Provider Registration",
            "POST",
            "auth/register",
            200,
            data=provider_data
        )
        
        if success and 'access_token' in response:
            self.provider_token = response['access_token']
            self.provider_user = response['user']
            print(f"   Provider registered with ID: {self.provider_user['id']}")
            return True
        return False

    def test_customer_login(self):
        """Test customer login"""
        if not self.customer_user:
            print("❌ No customer user to test login")
            return False
            
        login_data = {
            "email": self.customer_user['email'],
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "Customer Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            print(f"   Customer login successful")
            return True
        return False

    def test_auth_me_customer(self):
        """Test getting current customer user"""
        success, response = self.run_test(
            "Get Current Customer User",
            "GET",
            "auth/me",
            200,
            token=self.customer_token
        )
        
        if success and response.get('user_type') == 'customer':
            print(f"   Customer auth verified: {response['name']}")
            return True
        return False

    def test_auth_me_provider(self):
        """Test getting current provider user"""
        success, response = self.run_test(
            "Get Current Provider User",
            "GET",
            "auth/me",
            200,
            token=self.provider_token
        )
        
        if success and response.get('user_type') == 'provider':
            print(f"   Provider auth verified: {response['name']}")
            return True
        return False

    def test_create_job(self):
        """Test creating a job as customer"""
        job_data = {
            "title": "Fix leaky faucet in kitchen",
            "description": "Kitchen faucet is leaking and needs immediate repair. Located in main kitchen sink.",
            "category": "Plumbing",
            "budget_min": 500.0,
            "budget_max": 1000.0,
            "urgency": "high",
            "city": "Coimbatore",
            "requirements": "Must bring own tools"
        }
        
        success, response = self.run_test(
            "Create Job",
            "POST",
            "jobs",
            200,
            data=job_data,
            token=self.customer_token
        )
        
        if success and 'id' in response:
            self.test_job_id = response['id']
            print(f"   Job created with ID: {self.test_job_id}")
            return True
        return False

    def test_get_jobs(self):
        """Test getting all jobs"""
        success, response = self.run_test(
            "Get All Jobs",
            "GET",
            "jobs",
            200,
            token=self.provider_token
        )
        
        if success and isinstance(response, list):
            print(f"   Found {len(response)} jobs")
            return True
        return False

    def test_get_my_jobs(self):
        """Test getting customer's jobs"""
        success, response = self.run_test(
            "Get My Jobs",
            "GET",
            "jobs/my",
            200,
            token=self.customer_token
        )
        
        if success and isinstance(response, list):
            print(f"   Customer has {len(response)} jobs")
            return True
        return False

    def test_get_job_by_id(self):
        """Test getting specific job by ID"""
        if not self.test_job_id:
            print("❌ No job ID to test")
            return False
            
        success, response = self.run_test(
            "Get Job by ID",
            "GET",
            f"jobs/{self.test_job_id}",
            200
        )
        
        if success and response.get('id') == self.test_job_id:
            print(f"   Job retrieved: {response['title']}")
            return True
        return False

    def test_create_bid(self):
        """Test creating a bid as provider"""
        if not self.test_job_id:
            print("❌ No job ID to bid on")
            return False
            
        bid_data = {
            "job_id": self.test_job_id,
            "proposed_price": 750.0,
            "message": "I have 5 years experience in plumbing repairs. I can fix this quickly and efficiently.",
            "estimated_duration": "2-3 hours"
        }
        
        success, response = self.run_test(
            "Create Bid",
            "POST",
            "bids",
            200,
            data=bid_data,
            token=self.provider_token
        )
        
        if success and 'id' in response:
            self.test_bid_id = response['id']
            print(f"   Bid created with ID: {self.test_bid_id}")
            return True
        return False

    def test_get_job_bids(self):
        """Test getting bids for a job"""
        if not self.test_job_id:
            print("❌ No job ID to get bids for")
            return False
            
        success, response = self.run_test(
            "Get Job Bids",
            "GET",
            f"jobs/{self.test_job_id}/bids",
            200,
            token=self.customer_token
        )
        
        if success and isinstance(response, list):
            print(f"   Job has {len(response)} bids")
            return True
        return False

    def test_get_my_bids(self):
        """Test getting provider's bids"""
        success, response = self.run_test(
            "Get My Bids",
            "GET",
            "bids/my",
            200,
            token=self.provider_token
        )
        
        if success and isinstance(response, list):
            print(f"   Provider has {len(response)} bids")
            return True
        return False

    def test_invalid_auth(self):
        """Test invalid authentication"""
        success, response = self.run_test(
            "Invalid Auth Test",
            "GET",
            "auth/me",
            401,
            token="invalid_token"
        )
        return success

    def test_provider_cannot_create_job(self):
        """Test that providers cannot create jobs"""
        job_data = {
            "title": "Test job",
            "description": "This should fail",
            "category": "Plumbing",
            "budget_min": 100.0,
            "budget_max": 200.0,
            "urgency": "low",
            "city": "Coimbatore"
        }
        
        success, response = self.run_test(
            "Provider Cannot Create Job",
            "POST",
            "jobs",
            403,
            data=job_data,
            token=self.provider_token
        )
        return success

    def test_customer_cannot_create_bid(self):
        """Test that customers cannot create bids"""
        if not self.test_job_id:
            print("❌ No job ID to test bid creation")
            return False
            
        bid_data = {
            "job_id": self.test_job_id,
            "proposed_price": 500.0,
            "message": "This should fail",
            "estimated_duration": "1 hour"
        }
        
        success, response = self.run_test(
            "Customer Cannot Create Bid",
            "POST",
            "bids",
            403,
            data=bid_data,
            token=self.customer_token
        )
        return success

def main():
    print("🚀 Starting HyperLocal Services Marketplace API Tests")
    print("=" * 60)
    
    tester = HyperLocalMarketplaceAPITester()
    
    # Test sequence
    tests = [
        ("Categories", tester.test_categories),
        ("Customer Registration", tester.test_customer_registration),
        ("Provider Registration", tester.test_provider_registration),
        ("Customer Login", tester.test_customer_login),
        ("Customer Auth Me", tester.test_auth_me_customer),
        ("Provider Auth Me", tester.test_auth_me_provider),
        ("Create Job", tester.test_create_job),
        ("Get All Jobs", tester.test_get_jobs),
        ("Get My Jobs", tester.test_get_my_jobs),
        ("Get Job by ID", tester.test_get_job_by_id),
        ("Create Bid", tester.test_create_bid),
        ("Get Job Bids", tester.test_get_job_bids),
        ("Get My Bids", tester.test_get_my_bids),
        ("Invalid Auth", tester.test_invalid_auth),
        ("Provider Cannot Create Job", tester.test_provider_cannot_create_job),
        ("Customer Cannot Create Bid", tester.test_customer_cannot_create_bid),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        try:
            if not test_func():
                failed_tests.append(test_name)
        except Exception as e:
            print(f"❌ {test_name} - Exception: {str(e)}")
            failed_tests.append(test_name)
    
    # Print results
    print("\n" + "=" * 60)
    print("📊 TEST RESULTS")
    print("=" * 60)
    print(f"Tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Tests failed: {len(failed_tests)}")
    
    if failed_tests:
        print(f"\n❌ Failed tests:")
        for test in failed_tests:
            print(f"   - {test}")
        return 1
    else:
        print(f"\n✅ All tests passed!")
        return 0

if __name__ == "__main__":
    sys.exit(main())