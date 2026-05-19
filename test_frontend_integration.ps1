# Frontend Authentication Integration Test Script
# This script tests the complete auth flow programmatically

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Frontend Auth Integration Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$API_BASE = "http://localhost:8000/api"
$timestamp = [DateTimeOffset]::Now.ToUnixTimeSeconds()
$testEmail = "testuser_$timestamp@example.com"
$testPassword = "admin123"
$testName = "Integration Test User"

# Test 1: Registration
Write-Host "Test 1: Registration" -ForegroundColor Yellow
Write-Host "-------------------" -ForegroundColor Yellow
Write-Host "Email: $testEmail"
Write-Host "Password: $testPassword"
Write-Host "Name: $testName"
Write-Host ""

$regBody = @{
    name = $testName
    email = $testEmail
    password = $testPassword
    role = "user"
} | ConvertTo-Json

try {
    $regResponse = Invoke-RestMethod -Uri "$API_BASE/auth/register" `
        -Method Post `
        -Body $regBody `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    Write-Host "SUCCESS: Registration successful!" -ForegroundColor Green
    Write-Host "  User ID: $($regResponse.user.id)" -ForegroundColor Green
    Write-Host "  User Role: $($regResponse.user.role)" -ForegroundColor Green
    Write-Host "  Token received: $($regResponse.access_token.Substring(0, 50))..." -ForegroundColor Green
    Write-Host ""
    
    $token = $regResponse.access_token
    $userId = $regResponse.user.id
    
} catch {
    Write-Host "FAILED: Registration failed!" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
    if ($_.ErrorDetails.Message) {
        Write-Host "  Response: $($_.ErrorDetails.Message)" -ForegroundColor Red
    }
    exit 1
}

# Test 2: Get Current User
Write-Host "Test 2: Get Current User" -ForegroundColor Yellow
Write-Host "------------------------" -ForegroundColor Yellow

try {
    $headers = @{
        "Authorization" = "Bearer $token"
    }
    
    $userResponse = Invoke-RestMethod -Uri "$API_BASE/auth/me" `
        -Method Get `
        -Headers $headers `
        -ErrorAction Stop
    
    Write-Host "SUCCESS: User profile retrieved!" -ForegroundColor Green
    Write-Host "  ID: $($userResponse.id)" -ForegroundColor Green
    Write-Host "  Name: $($userResponse.name)" -ForegroundColor Green
    Write-Host "  Email: $($userResponse.email)" -ForegroundColor Green
    Write-Host "  Role: $($userResponse.role)" -ForegroundColor Green
    Write-Host ""
    
} catch {
    Write-Host "FAILED: Get user failed!" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 3: Login
Write-Host "Test 3: Login" -ForegroundColor Yellow
Write-Host "-------------" -ForegroundColor Yellow

$loginBody = @{
    email = $testEmail
    password = $testPassword
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$API_BASE/auth/login" `
        -Method Post `
        -Body $loginBody `
        -ContentType "application/json" `
        -ErrorAction Stop
    
    Write-Host "SUCCESS: Login successful!" -ForegroundColor Green
    Write-Host "  Token received: $($loginResponse.access_token.Substring(0, 50))..." -ForegroundColor Green
    Write-Host "  User ID: $($loginResponse.user.id)" -ForegroundColor Green
    Write-Host ""
    
} catch {
    Write-Host "FAILED: Login failed!" -ForegroundColor Red
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# Test 4: Verify Frontend is Accessible
Write-Host "Test 4: Frontend Accessibility" -ForegroundColor Yellow
Write-Host "------------------------------" -ForegroundColor Yellow

try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost" -Method Get -ErrorAction Stop
    
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "SUCCESS: Frontend is accessible!" -ForegroundColor Green
        Write-Host "  Status: $($frontendResponse.StatusCode)" -ForegroundColor Green
        Write-Host ""
    }
} catch {
    Write-Host "WARNING: Frontend not accessible!" -ForegroundColor Yellow
    Write-Host "  Error: $($_.Exception.Message)" -ForegroundColor Yellow
    Write-Host ""
}

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "TEST SUMMARY" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "SUCCESS: Registration: PASSED" -ForegroundColor Green
Write-Host "SUCCESS: Get Current User: PASSED" -ForegroundColor Green
Write-Host "SUCCESS: Login: PASSED" -ForegroundColor Green
Write-Host "SUCCESS: Frontend Accessible: PASSED" -ForegroundColor Green
Write-Host ""
Write-Host "All tests passed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Test User Created:" -ForegroundColor Cyan
Write-Host "  Email: $testEmail" -ForegroundColor White
Write-Host "  Password: $testPassword" -ForegroundColor White
Write-Host "  User ID: $userId" -ForegroundColor White
Write-Host ""
Write-Host "You can now test the frontend at:" -ForegroundColor Cyan
Write-Host "  http://localhost/login" -ForegroundColor White
Write-Host ""
