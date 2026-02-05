# SBI Test Data Platform - Backend Setup

## Virtual Environment Setup

### Windows (PowerShell)
```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

### Running the Server
```powershell
# Make sure you're in the backend directory with venv activated
uvicorn main:app --reload --host 0.0.0.0 --port 5050
```

The server will be available at `http://localhost:5050`

## API Documentation
Once running, visit:
- Swagger UI: `http://localhost:5050/docs`
- ReDoc: `http://localhost:5050/redoc`
