import os
import cv2
import numpy as np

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
from models import User, KYCDocument, FaceVerification
from auth import get_current_user

from services.face_service import calculate_face_similarity
from pydantic import BaseModel

from services.selfie_link_service import (
    create_selfie_link_token,
    build_selfie_link,
)
from services.email_service import send_selfie_verification_email


import hashlib
from datetime import datetime, timezone

from sqlalchemy import update
from models import SelfieVerificationLink

class SelfieLinkRequest(BaseModel):
    kyc_document_id: int

router = APIRouter(
    prefix="/api/face-verification",
    tags=["face-verification"],
)


@router.post("/verify")
async def verify_face(
    kyc_document_id: int = Form(...),
    selfie_image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Face Verification endpoint.

    The ID image is NOT uploaded again.

    The previously uploaded KYC document is retrieved
    from the database and used as the ID image.

    The frontend sends only the customer's selfie.
    """

    # ------------------------------------------------------
    # 1. Find the user's KYC document
    # ------------------------------------------------------

    kyc_document = (
        db.query(KYCDocument)
        .filter(
            KYCDocument.id == kyc_document_id,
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
    # 2. Make sure the stored KYC image exists
    # ------------------------------------------------------

    if not os.path.exists(kyc_document.file_path):
        raise HTTPException(
            status_code=404,
            detail="Stored KYC document image not found.",
        )

    # ------------------------------------------------------
    # 3. Validate selfie
    # ------------------------------------------------------

    allowed_types = {
        "image/jpeg",
        "image/png",
        "image/jpg",
    }

    if selfie_image.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Selfie must be a JPG or PNG image.",
        )

    # ------------------------------------------------------
    # 4. Read stored KYC image
    # ------------------------------------------------------

    try:
        id_image_cv = cv2.imread(
            kyc_document.file_path
        )

    except Exception:
        id_image_cv = None

    if id_image_cv is None:
        raise HTTPException(
            status_code=400,
            detail="Could not read the stored KYC document image.",
        )

    # ------------------------------------------------------
    # 5. Read selfie image
    # ------------------------------------------------------

    selfie_bytes = await selfie_image.read()

    selfie_array = np.frombuffer(
        selfie_bytes,
        np.uint8,
    )

    selfie_image_cv = cv2.imdecode(
        selfie_array,
        cv2.IMREAD_COLOR,
    )

    if selfie_image_cv is None:
        raise HTTPException(
            status_code=400,
            detail="Could not read the selfie image.",
        )

    # ------------------------------------------------------
    # 6. Convert images to RGB
    # ------------------------------------------------------

    id_image_rgb = cv2.cvtColor(
        id_image_cv,
        cv2.COLOR_BGR2RGB,
    )

    selfie_image_rgb = cv2.cvtColor(
        selfie_image_cv,
        cv2.COLOR_BGR2RGB,
    )

    # ------------------------------------------------------
    # 7. Compare faces using FaceNet
    # ------------------------------------------------------
    result = calculate_face_similarity(
    id_image_rgb,
    selfie_image_rgb,
    )

    verification = FaceVerification(
    kyc_document_id=kyc_document.id,
    user_id=current_user.id,
    match_score=result["match_score"],
    result=result["result"],
    reason=result["reason"],
    )

    db.add(verification)
    db.commit()
    db.refresh(verification)

    return {
    "verification_id": verification.id,
    "kyc_document_id": kyc_document.id,
    "success": result["success"],
    "match_score": result["match_score"],
    "result": result["result"],
    "reason": result["reason"],
}

@router.post("/request-selfie-link")
def request_selfie_link(
    payload: SelfieLinkRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    kyc_document = (
        db.query(KYCDocument)
        .filter(
            KYCDocument.id == payload.kyc_document_id,
            KYCDocument.user_id == current_user.id,
        )
        .first()
    )

    if not kyc_document:
        raise HTTPException(
            status_code=404,
            detail="KYC document not found.",
        )

    if not current_user.email:
        raise HTTPException(
            status_code=400,
            detail="No registered email address is available.",
        )

    raw_token, link_record = create_selfie_link_token(
        db,
        current_user.id,
        kyc_document.id,
    )

    frontend_base_url = os.getenv(
        "FRONTEND_BASE_URL",
        "http://localhost:5173",
    ).strip()

    verification_link = build_selfie_link(
        frontend_base_url,
        raw_token,
    )

    try:
        send_selfie_verification_email(
            current_user.email,
            verification_link,
        )
    except Exception as exc:
        print(
            f"Selfie verification email failed: "
            f"{type(exc).__name__}: {exc}",
            flush=True,
        )
        db.delete(link_record)
        db.commit()
        raise HTTPException(
            status_code=502,
            detail="Could not send the verification email. Please check the backend logs.",
        )

    return {
        "success": True,
        "message": "Verification link sent to your registered email address.",
        "expires_in_minutes": 15,
    }

@router.post("/verify-by-link")
async def verify_face_by_link(
    token: str = Form(...),
    selfie_image: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    # 1. Validate the emailed token.
    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    link_record = (
        db.query(SelfieVerificationLink)
        .filter(SelfieVerificationLink.token_hash == token_hash)
        .first()
    )

    if not link_record:
        raise HTTPException(
            status_code=400,
            detail="Invalid verification link.",
        )

    now = datetime.now(timezone.utc)

    if link_record.used_at is not None:
        raise HTTPException(
            status_code=400,
            detail="This verification link has already been used.",
        )

    expires_at = link_record.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)

    if expires_at <= now:
        raise HTTPException(
            status_code=400,
            detail="This verification link has expired. Request a new link.",
        )

    # 2. Validate the uploaded selfie.
    allowed_types = {"image/jpeg", "image/png"}

    if selfie_image.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Upload a JPEG or PNG selfie.",
        )

    selfie_bytes = await selfie_image.read()

    if not selfie_bytes or len(selfie_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="The selfie must be non-empty and no larger than 10 MB.",
        )

    selfie_array = np.frombuffer(selfie_bytes, np.uint8)
    selfie_image_cv = cv2.imdecode(
        selfie_array,
        cv2.IMREAD_COLOR,
    )

    if selfie_image_cv is None:
        raise HTTPException(
            status_code=400,
            detail="Could not read the selfie image.",
        )

    # 3. Load the existing KYC document image.
    kyc_document = (
        db.query(KYCDocument)
        .filter(
            KYCDocument.id == link_record.kyc_document_id,
            KYCDocument.user_id == link_record.user_id,
        )
        .first()
    )

    if not kyc_document or not os.path.exists(kyc_document.file_path):
        raise HTTPException(
            status_code=404,
            detail="Stored KYC document image not found.",
        )

    id_image_cv = cv2.imread(kyc_document.file_path)

    if id_image_cv is None:
        raise HTTPException(
            status_code=400,
            detail="Could not read the stored KYC document image.",
        )

    # 4. Atomically claim the one-time link before face processing.
    claim = (
        db.query(SelfieVerificationLink)
        .filter(
            SelfieVerificationLink.id == link_record.id,
            SelfieVerificationLink.used_at.is_(None),
            SelfieVerificationLink.expires_at > now,
        )
        .update(
            {SelfieVerificationLink.used_at: now},
            synchronize_session=False,
        )
    )

    if claim != 1:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="This link has expired or has already been used.",
        )

    db.commit()

    # 5. Compare the stored KYC image with the submitted selfie.
    try:
        id_image_rgb = cv2.cvtColor(
            id_image_cv,
            cv2.COLOR_BGR2RGB,
        )
        selfie_image_rgb = cv2.cvtColor(
            selfie_image_cv,
            cv2.COLOR_BGR2RGB,
        )

        result = calculate_face_similarity(
            id_image_rgb,
            selfie_image_rgb,
        )

        verification = FaceVerification(
            kyc_document_id=kyc_document.id,
            user_id=link_record.user_id,
            match_score=result["match_score"],
            result=result["result"],
            reason=result["reason"],
        )

        db.add(verification)
        db.commit()
        db.refresh(verification)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail=(
                "Face verification could not be completed. "
                "Request a new verification link."
            ),
        )

    return {
        "verification_id": verification.id,
        "success": result["success"],
        "match_score": result["match_score"],
        "result": result["result"],
        "reason": result["reason"],
    }
