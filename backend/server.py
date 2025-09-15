from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext
from passlib.hash import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Security
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI(title="HyperLocal Services Marketplace")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Pydantic Models
class UserBase(BaseModel):
    email: EmailStr
    name: str
    user_type: str  # "customer" or "provider"
    city: str = "Coimbatore"

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: str
    created_at: datetime

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

class JobCreate(BaseModel):
    title: str
    description: str
    category: str
    budget_min: float
    budget_max: float
    urgency: str  # "low", "medium", "high"
    city: str
    requirements: Optional[str] = ""

class Job(JobCreate):
    id: str
    customer_id: str
    customer_name: str
    status: str = "open"  # "open", "in_progress", "completed", "cancelled"
    created_at: datetime
    bids_count: int = 0

class BidCreate(BaseModel):
    job_id: str
    proposed_price: float
    message: str
    estimated_duration: str

class Bid(BidCreate):
    id: str
    provider_id: str
    provider_name: str
    provider_rating: float = 0.0
    status: str = "submitted"  # "submitted", "accepted", "rejected"
    created_at: datetime

class ProviderProfile(BaseModel):
    user_id: str
    services: List[str]
    hourly_rate: float
    bio: str
    skills: List[str] = []
    rating: float = 0.0
    completed_jobs: int = 0

# Utility functions
def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=60*24*7)  # 7 days
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    
    user = await db.users.find_one({"id": user_id})
    if user is None:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# Service categories
SERVICE_CATEGORIES = [
    "Plumbing", "Electrician", "Cleaning", "Tutoring", "Photography", 
    "Catering", "Home Repair", "Beauty & Wellness", "Pet Care", "Gardening"
]

# Auth Routes
@api_router.post("/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Validate user type
    if user_data.user_type not in ["customer", "provider"]:
        raise HTTPException(status_code=400, detail="Invalid user type")
    
    # Create user
    user_id = str(uuid.uuid4())
    hashed_password = hash_password(user_data.password)
    
    user_dict = {
        "id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "user_type": user_data.user_type,
        "city": user_data.city,
        "password_hash": hashed_password,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.users.insert_one(user_dict)
    
    # Create access token
    access_token = create_access_token(data={"sub": user_id})
    
    # Return user without password
    user_response = UserResponse(
        id=user_id,
        email=user_data.email,
        name=user_data.name,
        user_type=user_data.user_type,
        city=user_data.city,
        created_at=user_dict["created_at"]
    )
    
    return Token(access_token=access_token, user=user_response)

@api_router.post("/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    user = await db.users.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = create_access_token(data={"sub": user["id"]})
    
    user_response = UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        user_type=user["user_type"],
        city=user["city"],
        created_at=user["created_at"]
    )
    
    return Token(access_token=access_token, user=user_response)

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    return UserResponse(
        id=current_user["id"],
        email=current_user["email"],
        name=current_user["name"],
        user_type=current_user["user_type"],
        city=current_user["city"],
        created_at=current_user["created_at"]
    )

# Job Routes
@api_router.post("/jobs", response_model=Job)
async def create_job(job_data: JobCreate, current_user: dict = Depends(get_current_user)):
    if current_user["user_type"] != "customer":
        raise HTTPException(status_code=403, detail="Only customers can post jobs")
    
    if job_data.category not in SERVICE_CATEGORIES:
        raise HTTPException(status_code=400, detail="Invalid service category")
    
    job_id = str(uuid.uuid4())
    job_dict = {
        "id": job_id,
        "customer_id": current_user["id"],
        "customer_name": current_user["name"],
        "title": job_data.title,
        "description": job_data.description,
        "category": job_data.category,
        "budget_min": job_data.budget_min,
        "budget_max": job_data.budget_max,
        "urgency": job_data.urgency,
        "city": job_data.city,
        "requirements": job_data.requirements,
        "status": "open",
        "created_at": datetime.now(timezone.utc),
        "bids_count": 0
    }
    
    await db.jobs.insert_one(job_dict)
    return Job(**job_dict)

@api_router.get("/jobs", response_model=List[Job])
async def get_jobs(
    category: Optional[str] = None,
    city: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    filter_query = {"status": "open"}
    
    if category and category in SERVICE_CATEGORIES:
        filter_query["category"] = category
    
    if city:
        filter_query["city"] = city
    
    jobs = await db.jobs.find(filter_query).sort("created_at", -1).to_list(50)
    return [Job(**job) for job in jobs]

@api_router.get("/jobs/my", response_model=List[Job])
async def get_my_jobs(current_user: dict = Depends(get_current_user)):
    if current_user["user_type"] != "customer":
        raise HTTPException(status_code=403, detail="Only customers can view their jobs")
    
    jobs = await db.jobs.find({"customer_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [Job(**job) for job in jobs]

@api_router.get("/jobs/{job_id}", response_model=Job)
async def get_job(job_id: str):
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return Job(**job)

# Bid Routes
@api_router.post("/bids", response_model=Bid)
async def create_bid(bid_data: BidCreate, current_user: dict = Depends(get_current_user)):
    if current_user["user_type"] != "provider":
        raise HTTPException(status_code=403, detail="Only providers can submit bids")
    
    # Check if job exists and is open
    job = await db.jobs.find_one({"id": bid_data.job_id, "status": "open"})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found or not accepting bids")
    
    # Check if provider already bid on this job
    existing_bid = await db.bids.find_one({"job_id": bid_data.job_id, "provider_id": current_user["id"]})
    if existing_bid:
        raise HTTPException(status_code=400, detail="You have already submitted a bid for this job")
    
    # Get provider profile for rating
    provider_profile = await db.provider_profiles.find_one({"user_id": current_user["id"]})
    provider_rating = provider_profile["rating"] if provider_profile else 0.0
    
    bid_id = str(uuid.uuid4())
    bid_dict = {
        "id": bid_id,
        "job_id": bid_data.job_id,
        "provider_id": current_user["id"],
        "provider_name": current_user["name"],
        "provider_rating": provider_rating,
        "proposed_price": bid_data.proposed_price,
        "message": bid_data.message,
        "estimated_duration": bid_data.estimated_duration,
        "status": "submitted",
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.bids.insert_one(bid_dict)
    
    # Update job bids count
    await db.jobs.update_one(
        {"id": bid_data.job_id},
        {"$inc": {"bids_count": 1}}
    )
    
    return Bid(**bid_dict)

@api_router.get("/jobs/{job_id}/bids", response_model=List[Bid])
async def get_job_bids(job_id: str, current_user: dict = Depends(get_current_user)):
    # Check if user owns the job or is a provider who bid
    job = await db.jobs.find_one({"id": job_id})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    if job["customer_id"] != current_user["id"]:
        # If not job owner, check if provider has bid on this job
        provider_bid = await db.bids.find_one({"job_id": job_id, "provider_id": current_user["id"]})
        if not provider_bid:
            raise HTTPException(status_code=403, detail="Access denied")
    
    bids = await db.bids.find({"job_id": job_id}).sort("created_at", -1).to_list(100)
    return [Bid(**bid) for bid in bids]

@api_router.get("/bids/my", response_model=List[Bid])
async def get_my_bids(current_user: dict = Depends(get_current_user)):
    if current_user["user_type"] != "provider":
        raise HTTPException(status_code=403, detail="Only providers can view their bids")
    
    bids = await db.bids.find({"provider_id": current_user["id"]}).sort("created_at", -1).to_list(100)
    return [Bid(**bid) for bid in bids]

# Provider Profile Routes
@api_router.post("/providers/profile")
async def create_provider_profile(profile_data: ProviderProfile, current_user: dict = Depends(get_current_user)):
    if current_user["user_type"] != "provider":
        raise HTTPException(status_code=403, detail="Only providers can create profiles")
    
    # Check if profile already exists
    existing_profile = await db.provider_profiles.find_one({"user_id": current_user["id"]})
    if existing_profile:
        raise HTTPException(status_code=400, detail="Profile already exists. Use PUT to update.")
    
    profile_dict = {
        "user_id": current_user["id"],
        "services": profile_data.services,
        "hourly_rate": profile_data.hourly_rate,
        "bio": profile_data.bio,
        "skills": profile_data.skills,
        "rating": 0.0,
        "completed_jobs": 0,
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.provider_profiles.insert_one(profile_dict)
    return {"message": "Profile created successfully"}

@api_router.get("/providers/profile")
async def get_provider_profile(current_user: dict = Depends(get_current_user)):
    if current_user["user_type"] != "provider":
        raise HTTPException(status_code=403, detail="Only providers can view their profile")
    
    profile = await db.provider_profiles.find_one({"user_id": current_user["id"]})
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    return profile

@api_router.get("/categories")
async def get_categories():
    return {"categories": SERVICE_CATEGORIES}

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