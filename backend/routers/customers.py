from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth import get_current_user
from database import get_db
from models import Customer, Lead, User
from schemas import CustomerCreate, CustomerResponse


router = APIRouter(
    prefix="/api/customers",
    tags=["customers"],
)


@router.post(
    "",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_customer(
    payload: CustomerCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Make sure this lead belongs to the currently logged-in user.
    lead = (
        db.query(Lead)
        .filter(
            Lead.id == payload.lead_id,
            Lead.user_id == current_user.id,
        )
        .first()
    )

    if not lead:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Lead not found",
        )

    # Prevent accidental duplicate onboarding.
    existing_customer = (
        db.query(Customer)
        .filter(
            Customer.lead_id == payload.lead_id,
            Customer.user_id == current_user.id,
        )
        .first()
    )

    if existing_customer:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Onboarding has already been completed for this lead",
        )

    customer = Customer(
        user_id=current_user.id,
        lead_id=payload.lead_id,
        full_name=payload.full_name,
        date_of_birth=payload.date_of_birth,
        nationality=payload.nationality,
        address=payload.address,
        city=payload.city,
        country=payload.country,
        employment_status=payload.employment_status,
        employer_name=payload.employer_name,
        monthly_income=payload.monthly_income,
        status="onboarding_completed",
    )

    db.add(customer)

    # Update the lead status as well.
    lead.status = "onboarding_completed"

    db.commit()
    db.refresh(customer)

    return customer