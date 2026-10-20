from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from database import get_db
from models import Lead, User
from schemas import LeadCreate, LeadResponse
from auth import get_current_user


router = APIRouter(
    prefix="/api/leads",
    tags=["leads"],
)


@router.post(
    "",
    response_model=LeadResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_lead(
    payload: LeadCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    lead = Lead(
        user_id=current_user.id,
        name=payload.name,
        mobile_number=payload.mobile_number,
        email=payload.email.lower(),
        nationality=payload.nationality,
        employment_status=payload.employment_status,
        monthly_income=payload.monthly_income,
        status="new",
    )

    db.add(lead)
    db.commit()
    db.refresh(lead)

    return LeadResponse(
        id=lead.id,
        lead_id=lead.id,
        user_id=lead.user_id,
        name=lead.name,
        mobile_number=lead.mobile_number,
        email=lead.email,
        nationality=lead.nationality,
        employment_status=lead.employment_status,
        monthly_income=lead.monthly_income,
        status=lead.status,
        created_at=lead.created_at,
    )