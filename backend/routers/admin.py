from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth import get_current_user
from database import get_db
from models import User, Lead, Customer, LoanApplication, KYCDocument

router = APIRouter(
    prefix="/api/admin",
    tags=["admin"],
)


def require_admin(
    current_user: User = Depends(get_current_user),
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return current_user


@router.get("/profile")
def get_admin_profile(
    current_user: User = Depends(require_admin),
):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "mobile_number": current_user.mobile_number,
        "role": current_user.role.value,
        "is_active": current_user.is_active,
        "created_at": current_user.created_at,
    }


@router.get("/users")
def get_users(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.query(User).all()
@router.get("/leads")
def get_admin_leads(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    leads = (
        db.query(Lead)
        .order_by(Lead.created_at.desc())
        .all()
    )

    return [
        {
            "id": lead.id,
            "name": lead.name,
            "mobile_number": lead.mobile_number,
            "email": lead.email,
            "nationality": lead.nationality,
            "employment_status": lead.employment_status,
            "monthly_income": lead.monthly_income,
            "status": lead.status,
            "created_at": lead.created_at,
        }
        for lead in leads
    ]

@router.get("/customers")
def get_admin_customers(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    customers = (
        db.query(Customer)
        .order_by(Customer.created_at.desc())
        .all()
    )

    return [
        {
            "id": customer.id,
            "user_id": customer.user_id,
            "lead_id": customer.lead_id,
            "full_name": customer.full_name,
            "date_of_birth": customer.date_of_birth,
            "nationality": customer.nationality,
            "address": customer.address,
            "city": customer.city,
            "country": customer.country,
            "employment_status": customer.employment_status,
            "employer_name": customer.employer_name,
            "monthly_income": customer.monthly_income,
            "status": customer.status,
            "created_at": customer.created_at,
            "updated_at": customer.updated_at,
        }
        for customer in customers
    ]

@router.get("/leads/{lead_id}")
def get_admin_lead(
    lead_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()

    if not lead:
        raise HTTPException(
            status_code=404,
            detail="Lead not found",
        )

    return {
        "id": lead.id,
        "name": lead.name,
        "mobile_number": lead.mobile_number,
        "email": lead.email,
        "nationality": lead.nationality,
        "employment_status": lead.employment_status,
        "monthly_income": lead.monthly_income,
        "status": lead.status,
        "created_at": lead.created_at,
        "updated_at": lead.updated_at,
    }

@router.get("/dashboard")
def get_admin_dashboard(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_leads = db.query(Lead).count()
    new_leads = db.query(Lead).filter(Lead.status == "new").count()
    converted_leads = db.query(Lead).filter(Lead.status == "converted").count()

    total_customers = db.query(Customer).count()

    total_loans = db.query(LoanApplication).count()
    approved_loans = db.query(LoanApplication).filter(
        LoanApplication.status == "approved"
    ).count()
    rejected_loans = db.query(LoanApplication).filter(
        LoanApplication.status == "rejected"
    ).count()
    review_loans = db.query(LoanApplication).filter(
        LoanApplication.status.in_(["review", "review_required", "submitted"])
    ).count()

    total_kyc = db.query(KYCDocument).count()
    verified_kyc = db.query(KYCDocument).filter(
        KYCDocument.status == "verified"
    ).count()
    pending_kyc = total_kyc - verified_kyc

    return {
        "leads": {
            "total": total_leads,
            "new": new_leads,
            "converted": converted_leads,
        },
        "customers": {
            "total": total_customers,
        },
        "loans": {
            "total": total_loans,
            "approved": approved_loans,
            "rejected": rejected_loans,
            "review": review_loans,
        },
        "kyc": {
            "total": total_kyc,
            "verified": verified_kyc,
            "pending": pending_kyc,
        },
    }
@router.get("/customers/{customer_id}")
def get_admin_customer(
    customer_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    customer = (
        db.query(Customer)
        .filter(Customer.id == customer_id)
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    return {
        "id": customer.id,
        "user_id": customer.user_id,
        "lead_id": customer.lead_id,
        "full_name": customer.full_name,
        "date_of_birth": customer.date_of_birth,
        "nationality": customer.nationality,
        "address": customer.address,
        "city": customer.city,
        "country": customer.country,
        "employment_status": customer.employment_status,
        "employer_name": customer.employer_name,
        "monthly_income": customer.monthly_income,
        "status": customer.status,
        "created_at": customer.created_at,
        "updated_at": customer.updated_at,
    }
@router.delete("/customers/{customer_id}")
def delete_admin_customer(
    customer_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    customer = (
        db.query(Customer)
        .filter(Customer.id == customer_id)
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found",
        )

    db.delete(customer)
    db.commit()

    return {
        "message": "Customer deleted successfully",
        "customer_id": customer_id,
    }

@router.put("/leads/{lead_id}/status")
def update_lead_status(
    lead_id: int,
    new_status: str,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    allowed_statuses = {
        "new",
        "onboarding_completed",
        "converted",
    }

    if new_status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid lead status",
        )

    lead = (
        db.query(Lead)
        .filter(Lead.id == lead_id)
        .first()
    )

    if not lead:
        raise HTTPException(
            status_code=404,
            detail="Lead not found",
        )

    lead.status = new_status

    db.commit()
    db.refresh(lead)

    return {
        "message": "Lead status updated successfully",
        "lead_id": lead.id,
        "status": lead.status,
    }