import os
import uuid
import shutil

from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException,
)

from sqlalchemy.orm import Session

from database import get_db
from models import User, Customer, KYCDocument
from auth import get_current_user

from services.ocr_service import process_kyc_document


router = APIRouter(
    prefix="/api/kyc",
    tags=["kyc"],
)


UPLOAD_DIR = "uploads/kyc"

os.makedirs(UPLOAD_DIR, exist_ok=True)


# ==========================================================
# UPLOAD KYC DOCUMENT
# ==========================================================

@router.post("/documents")
async def upload_kyc_document(
    customer_id: int = Form(...),
    document_type: str = Form(...),
    document: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    # ------------------------------------------------------
    # 1. Verify customer belongs to logged-in user
    # ------------------------------------------------------

    customer = (
        db.query(Customer)
        .filter(
            Customer.id == customer_id,
            Customer.user_id == current_user.id,
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer record not found.",
        )

    # ------------------------------------------------------
    # 2. Validate file type
    # ------------------------------------------------------

    allowed_types = {
        "image/jpeg",
        "image/png",
    }

    if document.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG images are allowed.",
        )

    # ------------------------------------------------------
    # 3. Validate document type
    # ------------------------------------------------------

    allowed_document_types = {
        "Passport",
        "Emirates ID",
        "Driving License",
        "Aadhaar",
        "Voter ID",
    }

    if document_type not in allowed_document_types:
        raise HTTPException(
            status_code=400,
            detail="Invalid document type.",
        )

    # ------------------------------------------------------
    # 4. Generate unique filename
    # ------------------------------------------------------

    extension = os.path.splitext(
        document.filename or ""
    )[1].lower()

    if extension not in [".jpg", ".jpeg", ".png"]:
        extension = ".jpg"

    filename = f"{uuid.uuid4()}{extension}"

    file_path = os.path.join(
        UPLOAD_DIR,
        filename,
    )

    # ------------------------------------------------------
    # 5. Save uploaded file
    # ------------------------------------------------------

    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(
                document.file,
                buffer,
            )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Could not save uploaded document.",
        )

    # ------------------------------------------------------
    # 6. Run OCR
    # ------------------------------------------------------

    try:
        ocr_result = process_kyc_document(
            file_path
        )

    except Exception as e:

        if os.path.exists(file_path):
            os.remove(file_path)

        raise HTTPException(
            status_code=500,
            detail=f"KYC OCR processing failed: {str(e)}",
        )

    # ------------------------------------------------------
    # 7. Create database record
    # ------------------------------------------------------

    kyc_document = KYCDocument(
        customer_id=customer_id,
        user_id=current_user.id,

        document_type=document_type,

        original_filename=document.filename,

        stored_filename=filename,

        file_path=file_path,

        mime_type=document.content_type,

        status=ocr_result["status"],

        ocr_id_number=ocr_result["id_number"],

        ocr_name=ocr_result["name"],

        ocr_date_of_birth=ocr_result["date_of_birth"],

        ocr_nationality=ocr_result["nationality"],

        ocr_id_confidence=ocr_result["id_confidence"],

        ocr_name_confidence=ocr_result["name_confidence"],

        ocr_dob_confidence=ocr_result["dob_confidence"],

        ocr_nationality_confidence=ocr_result[
            "nationality_confidence"
        ],

        ocr_status=ocr_result["status"],
    )

    db.add(kyc_document)

    db.commit()

    db.refresh(kyc_document)

    # ------------------------------------------------------
    # 8. Return result
    # ------------------------------------------------------

    return {
        "message": "KYC document uploaded successfully.",
        "id": kyc_document.id,
        "status": kyc_document.status,
        "result": ocr_result,
    }

# ==========================================================
# GET CURRENT USER'S KYC DOCUMENTS
# ==========================================================

@router.get("/me")
def get_my_kyc_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    documents = (
        db.query(KYCDocument)
        .filter(
            KYCDocument.user_id == current_user.id
        )
        .order_by(
            KYCDocument.created_at.desc()
        )
        .all()
    )

    return documents


# ==========================================================
# VERIFY KYC DOCUMENT
# ==========================================================

@router.post("/documents/{document_id}/verify")
def verify_kyc_document(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    # ------------------------------------------------------
    # 1. Find the KYC document
    # ------------------------------------------------------

    kyc_document = (
        db.query(KYCDocument)
        .filter(
            KYCDocument.id == document_id,
            KYCDocument.user_id == current_user.id,
        )
        .first()
    )

    if not kyc_document:
        raise HTTPException(
            status_code=404,
            detail="KYC document not found.",
        )

    # ------------------------------------------------------
    # 2. Make sure OCR was completed
    # ------------------------------------------------------

    required_fields = {
        "name": kyc_document.ocr_name,
        "id_number": kyc_document.ocr_id_number,
        "date_of_birth": kyc_document.ocr_date_of_birth,
        "nationality": kyc_document.ocr_nationality,
    }

    missing_fields = [
        field
        for field, value in required_fields.items()
        if not value
    ]

    if missing_fields:
        kyc_document.status = "REVIEW_REQUIRED"
        kyc_document.ocr_status = "REVIEW_REQUIRED"

        db.commit()

        return {
            "document_id": kyc_document.id,
            "status": "REVIEW_REQUIRED",
            "message": "Some required information could not be extracted.",
            "missing_fields": missing_fields,
        }

    # ------------------------------------------------------
    # 3. Check OCR confidence
    # ------------------------------------------------------

    confidence_checks = {
        "name": kyc_document.ocr_name_confidence,
        "id_number": kyc_document.ocr_id_confidence,
        "date_of_birth": kyc_document.ocr_dob_confidence,
        "nationality": kyc_document.ocr_nationality_confidence,
    }

    # ------------------------------------------------------
    # 4. Determine verification result
    # ------------------------------------------------------

    review_fields = []

    for field, confidence in confidence_checks.items():

        if confidence is None:
            review_fields.append(field)

        elif confidence < 70:
            review_fields.append(field)

    if review_fields:

        final_status = "REVIEW_REQUIRED"

    else:

        final_status = "VERIFIED"

    # ------------------------------------------------------
    # 5. Update database
    # ------------------------------------------------------

    kyc_document.status = final_status


    db.commit()
    db.refresh(kyc_document)

    # ------------------------------------------------------
    # 6. Return verification result
    # ------------------------------------------------------

    return {
        "document_id": kyc_document.id,

        "status": final_status,

        "message": (
            "Identity verification completed successfully."
            if final_status == "VERIFIED"
            else "Some information requires manual review."
        ),

        "checks": {
            "name": {
                "value": kyc_document.ocr_name,
                "confidence": kyc_document.ocr_name_confidence,
                "status": (
                    "PASS"
                    if kyc_document.ocr_name_confidence is not None
                    and kyc_document.ocr_name_confidence >= 80
                    else "REVIEW"
                ),
            },

            "id_number": {
                "value": kyc_document.ocr_id_number,
                "confidence": kyc_document.ocr_id_confidence,
                "status": (
                    "PASS"
                    if kyc_document.ocr_id_confidence is not None
                    and kyc_document.ocr_id_confidence >= 80
                    else "REVIEW"
                ),
            },

            "date_of_birth": {
                "value": kyc_document.ocr_date_of_birth,
                "confidence": kyc_document.ocr_dob_confidence,
                "status": (
                    "PASS"
                    if kyc_document.ocr_dob_confidence is not None
                    and kyc_document.ocr_dob_confidence >= 80
                    else "REVIEW"
                ),
            },

            "nationality": {
                "value": kyc_document.ocr_nationality,
                "confidence": kyc_document.ocr_nationality_confidence,
                "status": (
                    "PASS"
                    if kyc_document.ocr_nationality_confidence is not None
                    and kyc_document.ocr_nationality_confidence >= 80
                    else "REVIEW"
                ),
            },
        },

        "review_fields": review_fields,
    }