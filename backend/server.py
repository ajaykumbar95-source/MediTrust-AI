from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import qrcode
from io import BytesIO
import base64
import json
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'meditrust_ai')]

# Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'meditrust-secret')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ============= MODELS =============
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    name: str
    role: str
    did: str
    password_hash: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class AIMessage(BaseModel):
    role: str
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AIReport(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    patient_did: str
    symptoms: List[str]
    conversation_history: List[Dict[str, str]]
    ai_summary: str
    triage_score: str
    precautions: List[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    shared_with_doctors: bool = False

class LabRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    patient_did: str
    doctor_id: str
    doctor_did: str
    test_type: str
    status: str = "pending"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LabResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    lab_request_id: str
    patient_id: str
    doctor_id: str
    test_measurements: Dict[str, Any]
    observations: str
    vc_issued: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Prescription(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    doctor_id: str
    diagnosis: str
    medications: List[Dict[str, str]]
    advice: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class BloodBank(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    hospital_name: str
    blood_group: str
    units_available: int
    latitude: float
    longitude: float
    last_updated: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AuditLog(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    action: str
    resource: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ============= HELPER FUNCTIONS =============
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_jwt(user_id: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

def verify_jwt(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    payload = verify_jwt(credentials.credentials)
    user = await db.users.find_one({"id": payload['user_id']}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return User(**user)

def generate_qr_code(data: dict) -> str:
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(json.dumps(data))
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    img.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode()

async def log_audit(user_id: str, action: str, resource: str):
    log = AuditLog(user_id=user_id, action=action, resource=resource)
    await db.audit_logs.insert_one(log.model_dump())

# ============= AUTH ROUTES =============
@api_router.post("/auth/signup")
async def signup(req: SignupRequest):
    existing = await db.users.find_one({"email": req.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    
    user = User(
        email=req.email,
        name=req.name,
        role=req.role,
        did=f"did:meditrust:{uuid.uuid4()}",
        password_hash=hash_password(req.password)
    )
    
    await db.users.insert_one(user.model_dump())
    token = create_jwt(user.id, user.role)
    
    user_dict = user.model_dump()
    user_dict.pop('password_hash', None)
    
    return {"token": token, "user": user_dict}

@api_router.post("/auth/login")
async def login(req: LoginRequest):
    user = await db.users.find_one({"email": req.email}, {"_id": 0})
    if not user or not verify_password(req.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_jwt(user['id'], user['role'])
    user.pop('password_hash', None)
    
    return {"token": token, "user": user}

@api_router.get("/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    user_dict = current_user.model_dump()
    user_dict.pop('password_hash', None)
    return user_dict

# ============= AI CHAT ROUTES =============
@api_router.post("/ai/chat")
async def ai_chat(data: dict, current_user: User = Depends(get_current_user)):
    message = data.get('message', '')
    session_id = data.get('session_id', current_user.id)
    conversation_history = data.get('conversation_history', [])
    
    system_message = """You are a medical AI assistant. Your role is to:
1. Ask follow-up questions about symptoms (duration, severity, associated symptoms)
2. Extract structured symptom information
3. Provide a triage score (low/medium/high) based on urgency
4. Generate a brief medical summary
5. Suggest precautions

Be empathetic, professional, and thorough. Always ask clarifying questions before making assessments."""
    
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_message
    ).with_model("openai", "gpt-5.1")
    
    user_message = UserMessage(text=message)
    ai_response = await chat.send_message(user_message)
    
    # Parse response to extract structured data
    symptoms = data.get('symptoms', [])
    triage_score = "medium"
    
    if any(word in message.lower() for word in ['chest pain', 'difficulty breathing', 'severe', 'unbearable']):
        triage_score = "high"
    elif any(word in message.lower() for word in ['mild', 'slight', 'minor']):
        triage_score = "low"
    
    return {
        "ai_reply": ai_response,
        "symptoms": symptoms,
        "triage_score": triage_score
    }

# ============= REPORT ROUTES =============
@api_router.post("/reports/generate")
async def generate_report(data: dict, current_user: User = Depends(get_current_user)):
    report = AIReport(
        patient_id=current_user.id,
        patient_did=current_user.did,
        symptoms=data.get('symptoms', []),
        conversation_history=data.get('conversation_history', []),
        ai_summary=data.get('ai_summary', ''),
        triage_score=data.get('triage_score', 'medium'),
        precautions=data.get('precautions', [])
    )
    
    await db.ai_reports.insert_one(report.model_dump())
    await log_audit(current_user.id, "generate_report", report.id)
    
    qr_data = {
        "report_id": report.id,
        "patient_did": report.patient_did,
        "type": "medical_report"
    }
    qr_code = generate_qr_code(qr_data)
    
    return {"report": report.model_dump(), "qr_code": qr_code}

@api_router.get("/reports/my")
async def get_my_reports(current_user: User = Depends(get_current_user)):
    reports = await db.ai_reports.find({"patient_id": current_user.id}, {"_id": 0}).to_list(100)
    return reports

@api_router.get("/reports/shared")
async def get_shared_reports(current_user: User = Depends(get_current_user)):
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can access shared reports")
    
    reports = await db.ai_reports.find({"shared_with_doctors": True}, {"_id": 0}).to_list(100)
    return reports

@api_router.post("/reports/{report_id}/share")
async def share_report(report_id: str, current_user: User = Depends(get_current_user)):
    result = await db.ai_reports.update_one(
        {"id": report_id, "patient_id": current_user.id},
        {"$set": {"shared_with_doctors": True}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Report not found")
    return {"message": "Report shared successfully"}

@api_router.post("/reports/verify-qr")
async def verify_qr(data: dict, current_user: User = Depends(get_current_user)):
    try:
        qr_data = data.get('qr_data', {})
        report_id = qr_data.get('report_id')
        
        report = await db.ai_reports.find_one({"id": report_id}, {"_id": 0})
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")
        
        await log_audit(current_user.id, "verify_qr", report_id)
        return {"verified": True, "report": report}
    except:
        raise HTTPException(status_code=400, detail="Invalid QR code")

# ============= LAB ROUTES =============
@api_router.post("/lab/request")
async def create_lab_request(data: dict, current_user: User = Depends(get_current_user)):
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can create lab requests")
    
    patient = await db.users.find_one({"id": data['patient_id']}, {"_id": 0})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    lab_request = LabRequest(
        patient_id=data['patient_id'],
        patient_did=patient['did'],
        doctor_id=current_user.id,
        doctor_did=current_user.did,
        test_type=data['test_type']
    )
    
    await db.lab_requests.insert_one(lab_request.model_dump())
    
    qr_data = {
        "lab_request_id": lab_request.id,
        "patient_did": lab_request.patient_did,
        "doctor_did": lab_request.doctor_did,
        "type": "lab_request"
    }
    qr_code = generate_qr_code(qr_data)
    
    return {"lab_request": lab_request.model_dump(), "qr_code": qr_code}

@api_router.get("/lab/requests")
async def get_lab_requests(current_user: User = Depends(get_current_user)):
    if current_user.role == "lab":
        requests = await db.lab_requests.find({"status": "pending"}, {"_id": 0}).to_list(100)
    elif current_user.role == "doctor":
        requests = await db.lab_requests.find({"doctor_id": current_user.id}, {"_id": 0}).to_list(100)
    else:
        raise HTTPException(status_code=403, detail="Access denied")
    return requests

@api_router.post("/lab/results")
async def submit_lab_result(data: dict, current_user: User = Depends(get_current_user)):
    if current_user.role != "lab":
        raise HTTPException(status_code=403, detail="Only lab staff can submit results")
    
    lab_request = await db.lab_requests.find_one({"id": data['lab_request_id']}, {"_id": 0})
    if not lab_request:
        raise HTTPException(status_code=404, detail="Lab request not found")
    
    lab_result = LabResult(
        lab_request_id=data['lab_request_id'],
        patient_id=lab_request['patient_id'],
        doctor_id=lab_request['doctor_id'],
        test_measurements=data['test_measurements'],
        observations=data['observations']
    )
    
    await db.lab_results.insert_one(lab_result.model_dump())
    await db.lab_requests.update_one({"id": data['lab_request_id']}, {"$set": {"status": "completed"}})
    
    return {"lab_result": lab_result.model_dump()}

@api_router.get("/lab/results/{patient_id}")
async def get_lab_results(patient_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role not in ["doctor", "lab"]:
        if current_user.id != patient_id:
            raise HTTPException(status_code=403, detail="Access denied")
    
    results = await db.lab_results.find({"patient_id": patient_id}, {"_id": 0}).to_list(100)
    return results

# ============= PRESCRIPTION ROUTES =============
@api_router.post("/prescriptions")
async def create_prescription(data: dict, current_user: User = Depends(get_current_user)):
    if current_user.role != "doctor":
        raise HTTPException(status_code=403, detail="Only doctors can create prescriptions")
    
    prescription = Prescription(
        patient_id=data['patient_id'],
        doctor_id=current_user.id,
        diagnosis=data['diagnosis'],
        medications=data['medications'],
        advice=data.get('advice', '')
    )
    
    await db.prescriptions.insert_one(prescription.model_dump())
    return {"prescription": prescription.model_dump()}

@api_router.get("/prescriptions/my")
async def get_my_prescriptions(current_user: User = Depends(get_current_user)):
    prescriptions = await db.prescriptions.find({"patient_id": current_user.id}, {"_id": 0}).to_list(100)
    return prescriptions

# ============= BLOOD BANK ROUTES =============
@api_router.get("/blood-bank/all")
async def get_all_blood_banks(current_user: User = Depends(get_current_user)):
    blood_banks = await db.blood_banks.find({}, {"_id": 0}).to_list(100)
    return blood_banks

@api_router.get("/blood-bank/search")
async def search_blood_bank(blood_group: str, current_user: User = Depends(get_current_user)):
    blood_banks = await db.blood_banks.find({"blood_group": blood_group}, {"_id": 0}).to_list(100)
    return blood_banks

@api_router.post("/blood-bank")
async def add_blood_bank(data: dict, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Only admins can add blood banks")
    
    blood_bank = BloodBank(**data)
    await db.blood_banks.insert_one(blood_bank.model_dump())
    return {"blood_bank": blood_bank.model_dump()}

# ============= EMERGENCY ROUTES (AMBULANCE) =============
@api_router.post("/emergency/scan-qr")
async def emergency_scan(data: dict, current_user: User = Depends(get_current_user)):
    if current_user.role != "ambulance":
        raise HTTPException(status_code=403, detail="Only ambulance staff can access emergency data")
    
    try:
        qr_data = data.get('qr_data', {})
        patient_did = qr_data.get('patient_did')
        
        patient = await db.users.find_one({"did": patient_did}, {"_id": 0})
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Return limited emergency data only
        emergency_data = {
            "name": patient.get('name'),
            "did": patient.get('did'),
            "blood_group": "O+",
            "allergies": ["Penicillin"],
            "critical_conditions": ["Diabetes"],
            "emergency_contact": "+91-9876543210"
        }
        
        await log_audit(current_user.id, "emergency_access", patient_did)
        return emergency_data
    except:
        raise HTTPException(status_code=400, detail="Invalid QR code")

# ============= ADMIN ROUTES =============
@api_router.get("/admin/users")
async def get_all_users(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return users

@api_router.get("/admin/audit-logs")
async def get_audit_logs(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    logs = await db.audit_logs.find({}, {"_id": 0}).sort("timestamp", -1).to_list(200)
    return logs

# ============= SEED DATA =============
@api_router.post("/seed-data")
async def seed_data():
    # Seed blood banks
    blood_banks = [
        {"hospital_name": "KLE Hospital", "blood_group": "O+", "units_available": 12, "latitude": 15.8497, "longitude": 74.4977},
        {"hospital_name": "KLE Hospital", "blood_group": "A+", "units_available": 8, "latitude": 15.8497, "longitude": 74.4977},
        {"hospital_name": "Civil Hospital", "blood_group": "O+", "units_available": 4, "latitude": 15.8610, "longitude": 74.5050},
        {"hospital_name": "Civil Hospital", "blood_group": "B+", "units_available": 6, "latitude": 15.8610, "longitude": 74.5050},
        {"hospital_name": "KIMS Hospital", "blood_group": "AB+", "units_available": 3, "latitude": 15.8450, "longitude": 74.4900},
        {"hospital_name": "Manipal Hospital", "blood_group": "O-", "units_available": 2, "latitude": 15.8520, "longitude": 74.4980}
    ]
    
    for bb in blood_banks:
        bb_obj = BloodBank(**bb)
        await db.blood_banks.insert_one(bb_obj.model_dump())
    
    return {"message": "Seed data created successfully"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()