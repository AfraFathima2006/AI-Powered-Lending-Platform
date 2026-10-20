from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import admin as admin_router

# Import models before create_all so SQLAlchemy knows about the tables.
import models  # noqa: F401

from database import Base, engine
from routers import auth as auth_router
from routers import leads as leads_router
from routers import customers as customers_router
from routers import kyc as kyc_router
from routers import loan_applications as loan_applications_router
from routers import face_verification as face_verification_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Lending Platform API")


app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(auth_router.router)
app.include_router(leads_router.router)
app.include_router(customers_router.router)
app.include_router(kyc_router.router)
app.include_router(loan_applications_router.router)
app.include_router(face_verification_router.router)
app.include_router(admin_router.router)

@app.get("/api/health")
def health_check():
    return {"status": "ok"}