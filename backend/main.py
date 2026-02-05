"""
SBI Test Data Platform - FastAPI Backend
Mock implementation for testing frontend functionality
"""

from fastapi import FastAPI, HTTPException, Depends, File, UploadFile, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
import random
import string
import json
import hashlib
from datetime import datetime, timedelta
from jose import JWTError, jwt
import pandas as pd
import io

# ============================================================================
# CONFIGURATION
# ============================================================================

SECRET_KEY = "sbi-test-data-platform-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

app = FastAPI(title="SBI Test Data Platform API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# ============================================================================
# IN-MEMORY DATABASE (Mock)
# ============================================================================

# Users database with enhanced fields for admin panel
users_db = {
    "admin": {
        "username": "admin",
        "hashed_password": hashlib.sha256("admin123".encode()).hexdigest(),
        "first_name": "System",
        "last_name": "Administrator",
        "department_code": 0,
        "role": "admin",  # NEW: admin or user
        "is_locked": False,  # NEW: lock status
        "created_at": datetime.now().isoformat(),
        "created_by": "system",
        "last_login": None
    }
}

# Activity logs database
activity_logs = []

# Error codes database
error_codes_db = {
    "ERR_500": {
        "error_code": "ERR_500",
        "error_description": "Internal Server Error",
        "cause1": "Database connection timeout",
        "cause2": "Server overload or resource exhaustion",
        "action1": "Check database connectivity and server logs",
        "action2": "Restart the service and monitor resource usage"
    },
    "ERR_401": {
        "error_code": "ERR_401",
        "error_description": "Unauthorized Access",
        "cause1": "Invalid or expired authentication token",
        "cause2": "Missing authentication credentials",
        "action1": "Re-authenticate and obtain a new token",
        "action2": "Verify authentication headers are properly set"
    }
}

# ============================================================================
# PYDANTIC MODELS
# ============================================================================

class UserCreate(BaseModel):
    username: str
    password: str
    firstName: str
    lastName: str
    departmentCode: int

class Token(BaseModel):
    access_token: str
    token_type: str

class CIFRequest(BaseModel):
    region: str
    no_cif: int
    acc_type: str

class DepositRequest(BaseModel):
    region: str
    cif: str
    p_code: str
    seg_code: str
    no_acc: int

class LoanRequest(BaseModel):
    region: str
    loan_type: str
    cif: str

class ToggleRequest(BaseModel):
    region: str
    action: str

class CCODRequest(BaseModel):
    region: str
    cif: str
    p_code: str
    seg_code: str
    no_acc: int

class CKYCRequest(BaseModel):
    cif: str
    category: str
    region: str

class AmendFlagRequest(BaseModel):
    cif: str
    mobile: str
    server: str

class AmendAccountRequest(BaseModel):
    cif: str
    region: str
    pan_no: str
    mobile_no: str

class FundTransferRequest(BaseModel):
    transfer_type: str
    region: str
    from_account: str
    to_account: str
    txn_amt: str

class KCCRequest(BaseModel):
    region: str
    cif: str

class FullOnboardingRequest(BaseModel):
    region: str
    no_cif: int
    acc_type: str
    category: str
    p_code: str
    seg_code: str
    no_acc: int

class FirstCIFRequest(BaseModel):
    region: str
    acc_type: str
    firstname: str
    lastname: str
    pancard: str
    mobile_no: str

class ModAccountRequest(BaseModel):
    region: str
    user_input: str

class NocRequest(BaseModel):
    region: str
    cif: str

class RdRequest(BaseModel):
    region: str
    user_input: str

class PPFRequest(BaseModel):
    region: str
    cif: str
    p_code: str
    seg_code: str
    no_acc: int

class SocialAttributeRequest(BaseModel):
    cif: str
    relcat: str
    region: str

class TellerRequest(BaseModel):
    server: str
    bog: str
    teller_no: str

# ============================================================================
# HELPER FUNCTIONS
# ============================================================================

def generate_random_number(length: int) -> str:
    """Generate random numeric string"""
    return ''.join(random.choices(string.digits, k=length))

def generate_rrn() -> str:
    """Generate Random Reference Number"""
    return f"RRN{generate_random_number(12)}"

def generate_customer_number(region: str) -> str:
    """Generate Customer Number"""
    return f"{region}{generate_random_number(10)}"

def generate_account_number(region: str) -> str:
    """Generate Account Number"""
    return f"{generate_random_number(11)}"

def generate_journal_number() -> str:
    """Generate Journal Number"""
    return f"JRN{generate_random_number(10)}"

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password using SHA256"""
    password_hash = hashlib.sha256(plain_password.encode()).hexdigest()
    return password_hash == hashed_password

def get_password_hash(password: str) -> str:
    """Hash password using SHA256"""
    return hashlib.sha256(password.encode()).hexdigest()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = users_db.get(username)
    if not user:
        raise credentials_exception
    return user

async def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=403, 
            detail="Admin access required"
        )
    return current_user

# ============================================================================
# AUTHENTICATION ENDPOINTS
# ============================================================================

@app.post("/token", response_model=Token)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """Login endpoint - returns JWT token"""
    user = users_db.get(form_data.username)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if user.get("is_locked", False):
        raise HTTPException(
            status_code=403,
            detail="Account is locked. Please contact administrator.",
        )
    
    # Update last login
    user["last_login"] = datetime.now().isoformat()
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": form_data.username, "role": user.get("role", "user")}, 
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/user")
async def create_user(user: UserCreate):
    """Register new user"""
    if user.username in users_db:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = get_password_hash(user.password)
    users_db[user.username] = {
        "username": user.username,
        "hashed_password": hashed_password,
        "first_name": user.firstName,
        "last_name": user.lastName,
        "department_code": user.departmentCode,
        "role": "user",
        "is_locked": False,
        "created_at": datetime.now().isoformat(),
        "created_by": "self",
        "last_login": None
    }
    
    return {"message": "User created successfully", "username": user.username}

@app.get("/users/me/")
async def get_current_user_profile(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
    return {
        "username": current_user["username"],
        "firstName": current_user["first_name"],
        "lastName": current_user["last_name"],
        "departmentCode": current_user["department_code"],
        "role": current_user.get("role", "user"),
        "is_locked": current_user.get("is_locked", False),
        "last_login": current_user.get("last_login")
    }

# ============================================================================
# SERVICE ENDPOINTS
# ============================================================================

def log_user_activity(username: str, action: str, details: dict, status: str = "success"):
    """Helper to log user activity"""
    activity_logs.append({
        "username": username,
        "action": action,
        "details": details,
        "timestamp": datetime.now().isoformat(),
        "status": status,
        "id": len(activity_logs) + 1
    })

@app.post("/create_cif")
async def create_cif(request: CIFRequest, current_user: dict = Depends(get_current_user)):
    """Create CIF records"""
    results = []
    for i in range(request.no_cif):
        customer_number = generate_customer_number(request.region)
        results.append({
            "res_data": json.dumps({
                "CUSTOMER_NUMBER": customer_number,
                "REGION": request.region,
                "ACCOUNT_TYPE": request.acc_type
            })
        })
    
    log_user_activity(current_user["username"], "create_cif", 
                     {"region": request.region, "count": request.no_cif, "type": request.acc_type})
    
    return results

@app.post("/create_deposit_account/")
async def create_deposit_account(request: DepositRequest, current_user: dict = Depends(get_current_user)):
    """Create deposit accounts"""
    results = []
    for i in range(request.no_acc):
        rrn = generate_rrn()
        account_number = generate_account_number(request.region)
        results.append({
            "RRN": rrn,
            "res_data": json.dumps({
                "REGION": request.region,
                "CUSTOMER_NUMBER": request.cif,
                "PRODUCT_CODE": request.p_code,
                "ACCOUNT_SEGMENT_CODE": request.seg_code,
                "STATUS": "SUCCESS",
                "ACCOUNT_NUMBER": account_number
            })
        })
    
    log_user_activity(current_user["username"], "create_deposit", 
                     {"region": request.region, "cif": request.cif, "count": request.no_acc})
                     
    return results

@app.post("/toggle/")
async def toggle_service(request: ToggleRequest, current_user: dict = Depends(get_current_user)):
    """Toggle service activation"""
    return {
        "status": "SUCCESS",
        "action": request.action,
        "region": request.region
    }

@app.post("/loan_account_creation/")
async def create_loan_account(request: LoanRequest, current_user: dict = Depends(get_current_user)):
    """Create loan account"""
    account_number = generate_account_number(request.region)
    rrn = generate_rrn()
    
    log_user_activity(current_user["username"], "create_loan", 
                     {"region": request.region, "cif": request.cif, "type": request.loan_type})
    
    return {
        "status": "SUCCESS",
        "region": request.region,
        "cif": request.cif,
        "loan_type": request.loan_type,
        "account_number": account_number,
        "rrn": rrn
    }

@app.post("/create_ccod/")
async def create_ccod(request: CCODRequest, current_user: dict = Depends(get_current_user)):
    """Create CCOD accounts"""
    results = []
    for i in range(request.no_acc):
        rrn = generate_rrn()
        account_number = generate_account_number(request.region)
        results.append({
            "RRN": rrn,
            "res_data": json.dumps({
                "REGION": request.region,
                "CUSTOMER_NUMBER": request.cif,
                "PRODUCT_CODE": request.p_code,
                "ACCOUNT_SEGMENT_CODE": request.seg_code,
                "STATUS": "SUCCESS",
                "ACCOUNT_NUMBER": account_number
            })
        })
        
    log_user_activity(current_user["username"], "create_ccod", 
                     {"region": request.region, "cif": request.cif, "count": request.no_acc})
                     
    return results

@app.post("/create_ckyc/")
async def create_ckyc(request: CKYCRequest, current_user: dict = Depends(get_current_user)):
    """Create CKYC record"""
    rrn = generate_rrn()
    journal_number = generate_journal_number()
    
    log_user_activity(current_user["username"], "create_ckyc", 
                     {"region": request.region, "cif": request.cif, "category": request.category})
    
    return [{
        "RRN": rrn,
        "res_data": json.dumps({
            "REMARKS": "CKYC created successfully",
            "JOURNAL_NUMBER": journal_number
        })
    }]

@app.post("/cif_amend_flag")
async def cif_amend_flag(request: AmendFlagRequest, current_user: dict = Depends(get_current_user)):
    """Verify mobile number for CIF amendment"""
    return {
        "extracted": "Mobile number verified successfully",
        "cif": request.cif,
        "mobile": request.mobile
    }

@app.post("/amend_cif_account/")
async def amend_cif_account(request: AmendAccountRequest, current_user: dict = Depends(get_current_user)):
    """Amend CIF account details"""
    journal_number = generate_journal_number()
    
    log_user_activity(current_user["username"], "amend_cif", 
                     {"region": request.region, "cif": request.cif})
    
    return [{
        "res_data": json.dumps({
            "CUSTOMER_AMEND": journal_number,
            "CIF": request.cif,
            "REGION": request.region
        })
    }]

@app.post("/fund_transfer/")
async def fund_transfer(request: FundTransferRequest, current_user: dict = Depends(get_current_user)):
    """Transfer funds between accounts"""
    rrn = generate_rrn()
    
    log_user_activity(current_user["username"], "fund_transfer", 
                     {"region": request.region, "amount": request.txn_amt, "type": request.transfer_type})
    
    return {
        "status": "SUCCESS",
        "transfer_type": request.transfer_type,
        "from_account": request.from_account,
        "to_account": request.to_account,
        "amount": request.txn_amt,
        "rrn": rrn,
        "timestamp": datetime.now().isoformat()
    }

@app.post("/kcc_account")
async def create_kcc_account(request: KCCRequest, current_user: dict = Depends(get_current_user)):
    """Create KCC account"""
    account_number = generate_account_number(request.region)
    
    log_user_activity(current_user["username"], "create_kcc", 
                     {"region": request.region, "cif": request.cif})
    
    return {
        "region": request.region,
        "cif": request.cif,
        "extracted_value": account_number,
        "status": "SUCCESS"
    }

@app.post("/full_onboarding/")
async def full_onboarding(request: FullOnboardingRequest, current_user: dict = Depends(get_current_user)):
    """Complete onboarding flow: CIF -> CKYC -> Deposit"""
    results = []
    
    for i in range(request.no_cif):
        cif_number = generate_customer_number(request.region)
        cif_rrn = generate_rrn()
        ckyc_journal = generate_journal_number()
        ckyc_rrn = generate_rrn()
        
        deposit_accounts = []
        for j in range(request.no_acc):
            deposit_accounts.append({
                "account_number": generate_account_number(request.region),
                "rrn": generate_rrn()
            })
        
        results.append({
            "status": "success",
            "cif_account_number": cif_number,
            "cif_rrn": cif_rrn,
            "ckyc_journal_number": ckyc_journal,
            "ckyc_rrn": ckyc_rrn,
            "deposit_accounts": deposit_accounts
        })
    
    log_user_activity(current_user["username"], "full_onboarding", 
                     {"region": request.region, "count": request.no_cif})
    
    return {
        "message": f"Successfully created {len(results)} complete onboarding records",
        "results": results
    }

@app.post("/full_onboarding_with_excel/")
async def full_onboarding_excel(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    """Process Excel file for bulk onboarding"""
    try:
        # Read Excel file
        contents = await file.read()
        df = pd.read_excel(io.BytesIO(contents))
        
        # Process each row and add result columns
        df['CIF_Number'] = df.apply(lambda x: generate_customer_number(x.get('Region', 'O')), axis=1)
        df['Account_Number'] = df.apply(lambda x: generate_account_number(x.get('Region', 'O')), axis=1)
        df['RRN'] = df.apply(lambda x: generate_rrn(), axis=1)
        df['Status'] = 'SUCCESS'
        
        # Create output Excel
        output = io.BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Results')
        output.seek(0)
        
        log_user_activity(current_user["username"], "excel_onboarding", 
                         {"filename": file.filename})
        
        return StreamingResponse(
            output,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": "attachment; filename=onboarding_result.xlsx"}
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing Excel file: {str(e)}")

@app.get("/error")
async def get_error_details(error_code: str = Query(...)):
    """Get error details by error code"""
    error = error_codes_db.get(error_code)
    if not error:
        raise HTTPException(status_code=404, detail="Error code not found")
    return error

@app.post("/create_first_cif/")
async def create_first_cif(request: FirstCIFRequest, current_user: dict = Depends(get_current_user)):
    """Create first CIF with PAN and mobile"""
    customer_number = generate_customer_number(request.region)
    journal_number = generate_journal_number()
    
    log_user_activity(current_user["username"], "create_first_cif", 
                     {"region": request.region, "type": request.acc_type})
    
    return [{
        "res_data": json.dumps({
            "CUSTOMER_NUMBER": customer_number,
            "CIF_CREATION": journal_number,
            "REGION": request.region,
            "ACCOUNT_TYPE": request.acc_type,
            "PAN": request.pancard,
            "MOBILE": request.mobile_no
        })
    }]

@app.post("/mod_acc")
async def create_mod_account(request: ModAccountRequest, current_user: dict = Depends(get_current_user)):
    """Create MOD account"""
    account_number = generate_account_number(request.region)
    
    log_user_activity(current_user["username"], "create_mod", 
                     {"region": request.region})
    
    return {
        "status": "success",
        "region": request.region,
        "response": account_number
    }

@app.post("/noc")
async def create_noc(request: NocRequest, current_user: dict = Depends(get_current_user)):
    """Create NOC"""
    log_user_activity(current_user["username"], "create_noc", 
                     {"region": request.region, "cif": request.cif})
    
    return {
        "region": request.region,
        "cif": request.cif,
        "extracted_value": "NOC generated successfully",
        "status": "SUCCESS"
    }

@app.post("/rd")
async def create_rd_account(request: RdRequest, current_user: dict = Depends(get_current_user)):
    """Create RD account"""
    account_number = generate_account_number(request.region)
    
    log_user_activity(current_user["username"], "create_rd", 
                     {"region": request.region})
    
    return {
        "region": request.region,
        "message": account_number,
        "status": "SUCCESS"
    }

@app.post("/create_ppf_account/")
async def create_ppf_account(request: PPFRequest, current_user: dict = Depends(get_current_user)):
    """Create PPF accounts"""
    results = []
    for i in range(request.no_acc):
        rrn = generate_rrn()
        account_number = generate_account_number(request.region)
        results.append({
            "RRN": rrn,
            "res_data": json.dumps({
                "REGION": request.region,
                "CUSTOMER_NUMBER": request.cif,
                "PRODUCT_CODE": request.p_code,
                "ACCOUNT_SEGMENT_CODE": request.seg_code,
                "STATUS": "SUCCESS",
                "ACCOUNT_NUMBER": account_number
            })
        })
        
    log_user_activity(current_user["username"], "create_ppf", 
                     {"region": request.region, "cif": request.cif, "count": request.no_acc})
                     
    return results

@app.post("/social_attribute/")
async def create_social_attribute(request: SocialAttributeRequest, current_user: dict = Depends(get_current_user)):
    """Create social attribute"""
    rrn = generate_rrn()
    journal_number = generate_journal_number()
    
    log_user_activity(current_user["username"], "create_social_attr", 
                     {"region": request.region, "cif": request.cif})
    
    return [{
        "RRN": rrn,
        "res_data": json.dumps({
            "REMARKS": "Social attribute created successfully",
            "JOURNAL_NUMBER": journal_number,
            "CIF": request.cif,
            "RELCAT": request.relcat
        })
    }]

@app.post("/tellerr")
async def teller_reset(request: TellerRequest):
    """Teller reset"""
    return {
        "bog": request.bog,
        "extracted": f"Teller {request.teller_no} reset successfully on BOG {request.bog}",
        "status": "SUCCESS"
    }

@app.post("/sigon")
async def teller_signon(request: TellerRequest):
    """Teller sign on"""
    return {
        "bog": request.bog,
        "extracted": f"Teller {request.teller_no} signed on successfully on BOG {request.bog}",
        "status": "SUCCESS"
    }

# ============================================================================
# ADMIN PANEL ENDPOINTS
# ============================================================================

@app.get("/admin/users")
async def admin_list_users(current_user: dict = Depends(require_admin)):
    """List all users (Admin only)"""
    users_list = []
    for username, user_data in users_db.items():
        users_list.append({
            "username": username,
            "firstName": user_data["first_name"],
            "lastName": user_data["last_name"],
            "departmentCode": user_data["department_code"],
            "role": user_data.get("role", "user"),
            "isLocked": user_data.get("is_locked", False),
            "createdAt": user_data.get("created_at"),
            "lastLogin": user_data.get("last_login")
        })
    return users_list

@app.post("/admin/users/{username}/lock")
async def admin_lock_user(username: str, current_user: dict = Depends(require_admin)):
    """Lock user account (Admin only)"""
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    if username == "admin":
        raise HTTPException(status_code=400, detail="Cannot lock main admin account")
        
    users_db[username]["is_locked"] = True
    
    log_user_activity(current_user["username"], "lock_user", 
                     {"target_user": username})
                     
    return {"message": f"User {username} has been locked", "status": "success"}

@app.post("/admin/users/{username}/unlock")
async def admin_unlock_user(username: str, current_user: dict = Depends(require_admin)):
    """Unlock user account (Admin only)"""
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
        
    users_db[username]["is_locked"] = False
    
    log_user_activity(current_user["username"], "unlock_user", 
                     {"target_user": username})
                     
    return {"message": f"User {username} has been unlocked", "status": "success"}

@app.post("/admin/users/{username}/promote")
async def admin_promote_user(username: str, current_user: dict = Depends(require_admin)):
    """Promote user to admin (Admin only)"""
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
        
    users_db[username]["role"] = "admin"
    
    log_user_activity(current_user["username"], "promote_user", 
                     {"target_user": username})
                     
    return {"message": f"User {username} has been promoted to admin", "status": "success"}

@app.delete("/admin/users/{username}")
async def admin_delete_user(username: str, current_user: dict = Depends(require_admin)):
    """Delete user account (Admin only)"""
    if username not in users_db:
        raise HTTPException(status_code=404, detail="User not found")
    
    if username == "admin":
        raise HTTPException(status_code=400, detail="Cannot delete main admin account")
    
    if username == current_user["username"]:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
        
    del users_db[username]
    
    log_user_activity(current_user["username"], "delete_user", 
                     {"target_user": username})
                     
    return {"message": f"User {username} has been deleted", "status": "success"}

@app.get("/admin/activities")
async def admin_list_activities(current_user: dict = Depends(require_admin)):
    """List all activities (Admin only)"""
    # Return reversed list (newest first)
    return sorted(activity_logs, key=lambda x: x["timestamp"], reverse=True)

@app.get("/admin/dashboard/stats")
async def admin_dashboard_stats(current_user: dict = Depends(require_admin)):
    """Get dashboard statistics (Admin only)"""
    total_users = len(users_db)
    locked_users = sum(1 for u in users_db.values() if u.get("is_locked", False))
    active_users = total_users - locked_users
    total_activities = len(activity_logs)
    
    # Calculate recent activities (last 24h)
    now = datetime.now()
    recent_activities = sum(1 for a in activity_logs 
                          if datetime.fromisoformat(a["timestamp"]) > now - timedelta(hours=24))
    
    return {
        "totalUsers": total_users,
        "activeUsers": active_users,
        "lockedUsers": locked_users,
        "totalActivities": total_activities,
        "recentActivities": recent_activities
    }

# ============================================================================
# ROOT ENDPOINT
# ============================================================================

@app.get("/")
async def root():
    """API root endpoint"""
    return {
        "message": "SBI Test Data Platform API",
        "version": "1.0.0",
        "docs": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5050)
