# Setup script for Windows PowerShell
# Run this script to set up the backend environment

Write-Host "Setting up SBI Test Data Platform Backend..." -ForegroundColor Green

# Create virtual environment
Write-Host "`nCreating virtual environment..." -ForegroundColor Yellow
python -m venv venv

# Activate virtual environment
Write-Host "`nActivating virtual environment..." -ForegroundColor Yellow
& .\venv\Scripts\Activate.ps1

# Upgrade pip
Write-Host "`nUpgrading pip..." -ForegroundColor Yellow
python -m pip install --upgrade pip

# Install dependencies
Write-Host "`nInstalling dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt

Write-Host "`n✓ Setup complete!" -ForegroundColor Green
Write-Host "`nTo start the server, run:" -ForegroundColor Cyan
Write-Host "  uvicorn main:app --reload --host 0.0.0.0 --port 5050" -ForegroundColor White
Write-Host "`nAPI will be available at: http://localhost:5050" -ForegroundColor Cyan
Write-Host "API Documentation: http://localhost:5050/docs" -ForegroundColor Cyan
