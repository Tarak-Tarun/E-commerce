#!/usr/bin/env python3
"""
Test script to verify bcrypt password hashing and authentication
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_registration():
    """Test user registration with password hashing"""
    print("=" * 60)
    print("Testing User Registration")
    print("=" * 60)
    
    # Test data
    test_user = {
        "email": f"testuser_{hash('test')}@example.com",
        "password": "admin123",
        "name": "Test User",
        "role": "user"
    }
    
    print(f"\n1. Registering user: {test_user['email']}")
    print(f"   Password: {test_user['password']}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/auth/register",
            json=test_user,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\n   Status Code: {response.status_code}")
        
        if response.status_code == 201:
            print("   ✓ Registration successful!")
            data = response.json()
            print(f"   User ID: {data.get('user', {}).get('id')}")
            print(f"   Email: {data.get('user', {}).get('email')}")
            return test_user
        else:
            print(f"   ✗ Registration failed!")
            print(f"   Response: {response.text}")
            return None
            
    except Exception as e:
        print(f"   ✗ Error during registration: {str(e)}")
        return None


def test_login(user_data):
    """Test user login with password verification"""
    print("\n" + "=" * 60)
    print("Testing User Login")
    print("=" * 60)
    
    if not user_data:
        print("   ✗ No user data available for login test")
        return None
    
    login_data = {
        "email": user_data["email"],
        "password": user_data["password"]
    }
    
    print(f"\n2. Logging in user: {login_data['email']}")
    print(f"   Password: {login_data['password']}")
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json=login_data,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"\n   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            print("   ✓ Login successful!")
            data = response.json()
            print(f"   Access Token: {data.get('access_token', '')[:50]}...")
            print(f"   Token Type: {data.get('token_type')}")
            return data.get('access_token')
        else:
            print(f"   ✗ Login failed!")
            print(f"   Response: {response.text}")
            return None
            
    except Exception as e:
        print(f"   ✗ Error during login: {str(e)}")
        return None


def test_password_hashing():
    """Test password hashing directly"""
    print("\n" + "=" * 60)
    print("Testing Password Hashing (Direct)")
    print("=" * 60)
    
    try:
        from passlib.context import CryptContext
        import bcrypt
        
        print(f"\n3. Testing bcrypt version compatibility")
        print(f"   bcrypt version: {bcrypt.__version__}")
        print(f"   passlib version: {__import__('passlib').__version__}")
        
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        
        test_password = "admin123"
        print(f"\n   Test password: {test_password}")
        print(f"   Password length: {len(test_password)} chars")
        print(f"   Password bytes: {len(test_password.encode('utf-8'))} bytes")
        
        # Hash the password
        hashed = pwd_context.hash(test_password)
        print(f"\n   ✓ Password hashed successfully!")
        print(f"   Hash: {hashed[:60]}...")
        
        # Verify the password
        is_valid = pwd_context.verify(test_password, hashed)
        print(f"\n   ✓ Password verification: {is_valid}")
        
        if is_valid:
            print("   ✓ Password hashing and verification working correctly!")
        else:
            print("   ✗ Password verification failed!")
            
    except Exception as e:
        print(f"   ✗ Error during password hashing test: {str(e)}")
        import traceback
        traceback.print_exc()


def main():
    print("\n" + "=" * 60)
    print("BCRYPT/PASSLIB AUTHENTICATION TEST")
    print("=" * 60)
    
    # Test 1: Direct password hashing
    test_password_hashing()
    
    # Test 2: User registration
    user_data = test_registration()
    
    # Test 3: User login
    if user_data:
        test_login(user_data)
    
    print("\n" + "=" * 60)
    print("TEST COMPLETE")
    print("=" * 60)


if __name__ == "__main__":
    main()
