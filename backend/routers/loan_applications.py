from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth import get_current_user
from database import get_db
from models import Customer, KYCDocument, LoanApplication, User
from schemas import (
    LoanApplicationCreate,
    LoanApplicationResponse,
)


router = APIRouter(
    prefix="/api/loan-applications",
    tags=["loan applications"],
)


@router.post(
    "",
    response_model=LoanApplicationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_loan_application(
    payload: LoanApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Verify customer belongs to logged-in user
    customer = (
        db.query(Customer)
        .filter(
            Customer.id == payload.customer_id,
            Customer.user_id == current_user.id,
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

    # Make sure KYC has been submitted
    kyc_document = (
        db.query(KYCDocument)
        .filter(
            KYCDocument.customer_id == customer.id,
            KYCDocument.user_id == current_user.id,
        )
        .first()
    )

    if not kyc_document:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please complete KYC before applying for a loan",
        )

    # Prevent duplicate applications for now
    existing_application = (
        db.query(LoanApplication)
        .filter(
            LoanApplication.customer_id == customer.id,
            LoanApplication.user_id == current_user.id,
        )
        .first()
    )

    if existing_application:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A loan application already exists for this customer",
        )

    application = LoanApplication(
        customer_id=customer.id,
        user_id=current_user.id,
        loan_type=payload.loan_type,
        loan_amount=payload.loan_amount,
        loan_term=payload.loan_term,
        purpose=payload.purpose,
        status="submitted",
        decision=None,
    )

    db.add(application)

    # Update customer status
    customer.status = "loan_application_submitted"

    db.commit()
    db.refresh(application)

    return application


@router.get(
    "/me",
    response_model=list[LoanApplicationResponse],
)
def get_my_loan_applications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(LoanApplication)
        .filter(
            LoanApplication.user_id == current_user.id,
        )
        .order_by(
            LoanApplication.created_at.desc()
        )
        .all()
    )