import uuid
import enum


from sqlalchemy import (
    Column,
    String,
    Boolean,
    DateTime,
    Enum,
    Integer,
    Float,
    ForeignKey,
    UniqueConstraint,
)

from sqlalchemy.sql import func

from database import Base


class UserRole(str, enum.Enum):
    customer = "customer"
    admin = "admin"


class User(Base):
    __tablename__ = "users"

    id = Column(
        String,
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )

    name = Column(
        String,
        nullable=False,
    )

    email = Column(
        String,
        unique=True,
        index=True,
        nullable=False,
    )

    mobile_number = Column(
        String,
        nullable=False,
    )

    password_hash = Column(
        String,
        nullable=False,
    )

    role = Column(
        Enum(UserRole),
        default=UserRole.customer,
        nullable=False,
    )

    is_active = Column(
        Boolean,
        default=True,
        nullable=False,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )


class Lead(Base):
    __tablename__ = "leads"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    user_id = Column(
        String,
        nullable=False,
        index=True,
    )

    name = Column(
        String,
        nullable=False,
    )

    mobile_number = Column(
        String,
        nullable=False,
    )

    email = Column(
        String,
        nullable=False,
    )

    nationality = Column(
        String,
        nullable=False,
    )

    employment_status = Column(
        String,
        nullable=False,
    )

    monthly_income = Column(
        Float,
        nullable=False,
    )

    status = Column(
        String,
        nullable=False,
        default="new",
        server_default="new",
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )


class Customer(Base):
    __tablename__ = "customers"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    user_id = Column(
        String,
        nullable=False,
        index=True,
    )

    lead_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    full_name = Column(
        String,
        nullable=False,
    )

    date_of_birth = Column(
        String,
        nullable=False,
    )

    nationality = Column(
        String,
        nullable=False,
    )

    address = Column(
        String,
        nullable=False,
    )

    city = Column(
        String,
        nullable=False,
    )

    country = Column(
        String,
        nullable=False,
    )

    employment_status = Column(
        String,
        nullable=False,
    )

    employer_name = Column(
        String,
        nullable=True,
    )

    monthly_income = Column(
        Float,
        nullable=False,
    )

    status = Column(
        String,
        nullable=False,
        default="onboarding_completed",
        server_default="onboarding_completed",
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class KYCDocument(Base):
    __tablename__ = "kyc_documents"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    customer_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    user_id = Column(
        String,
        nullable=False,
        index=True,
    )

    document_type = Column(
        String,
        nullable=False,
    )

    original_filename = Column(
        String,
        nullable=False,
    )

    stored_filename = Column(
        String,
        nullable=False,
    )

    file_path = Column(
        String,
        nullable=False,
    )

    mime_type = Column(
        String,
        nullable=False,
    )

    status = Column(
        String,
        nullable=False,
        default="submitted",
        server_default="submitted",
    )

    # ======================================================
    # OCR RESULTS
    # ======================================================

    ocr_id_number = Column(
        String,
        nullable=True,
    )

    ocr_name = Column(
        String,
        nullable=True,
    )

    ocr_date_of_birth = Column(
        String,
        nullable=True,
    )

    ocr_nationality = Column(
        String,
        nullable=True,
    )

    ocr_id_confidence = Column(
        Float,
        nullable=True,
    )

    ocr_name_confidence = Column(
        Float,
        nullable=True,
    )

    ocr_dob_confidence = Column(
        Float,
        nullable=True,
    )

    ocr_nationality_confidence = Column(
        Float,
        nullable=True,
    )

    ocr_status = Column(
        String,
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class LoanApplication(Base):
    __tablename__ = "loan_applications"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    customer_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    user_id = Column(
        String,
        nullable=False,
        index=True,
    )

    loan_type = Column(
        String,
        nullable=False,
    )

    loan_amount = Column(
        Float,
        nullable=False,
    )

    loan_term = Column(
        Integer,
        nullable=False,
    )

    purpose = Column(
        String,
        nullable=False,
    )

    status = Column(
        String,
        nullable=False,
        default="submitted",
        server_default="submitted",
    )

    decision = Column(
        String,
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
    )

class FaceVerification(Base):
    __tablename__ = "face_verifications"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    kyc_document_id = Column(
        Integer,
        nullable=False,
        index=True,
    )

    user_id = Column(
        String,
        nullable=False,
        index=True,
    )

    match_score = Column(
        Float,
        nullable=True,
    )

    result = Column(
        String,
        nullable=False,
    )

    reason = Column(
        String,
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )
 
class SelfieVerificationLink(Base):
    __tablename__ = "selfie_verification_links"

    id = Column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )

    token_hash = Column(
        String(64),
        nullable=False,
        unique=True,
        index=True,
    )

    user_id = Column(
        String,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    kyc_document_id = Column(
        Integer,
        ForeignKey("kyc_documents.id"),
        nullable=False,
        index=True,
    )

    expires_at = Column(
        DateTime(timezone=True),
        nullable=False,
    )

    used_at = Column(
        DateTime(timezone=True),
        nullable=True,
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
   