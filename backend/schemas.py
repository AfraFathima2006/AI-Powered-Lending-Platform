import re

from datetime import datetime

from pydantic import (
    BaseModel,
    EmailStr,
    field_validator,
)


class SignupRequest(BaseModel):
    name: str
    email: EmailStr
    mobile_number: str
    password: str
    confirm_password: str

    @field_validator("name")
    def name_not_empty(cls, v):
        if len(v.strip()) < 2:
            raise ValueError("Enter your full name")
        return v.strip()

    @field_validator("mobile_number")
    def valid_mobile(cls, v):
        if not re.match(r"^\+?[0-9]{7,15}$", v):
            raise ValueError("Enter a valid mobile number")
        return v

    @field_validator("password")
    def strong_password(cls, v):
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters")

        if not re.search(r"[A-Z]", v):
            raise ValueError(
                "Password must include an uppercase letter"
            )

        if not re.search(r"[a-z]", v):
            raise ValueError(
                "Password must include a lowercase letter"
            )

        if not re.search(r"[0-9]", v):
            raise ValueError(
                "Password must include a number"
            )

        return v

    @field_validator("confirm_password")
    def passwords_match(cls, v, info):
        if "password" in info.data and v != info.data["password"]:
            raise ValueError("Passwords do not match")

        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class LeadCreate(BaseModel):
    name: str
    mobile_number: str
    email: EmailStr
    nationality: str
    employment_status: str
    monthly_income: float

    @field_validator("name")
    def lead_name_not_empty(cls, v):
        if len(v.strip()) < 2:
            raise ValueError("Enter your full name")

        return v.strip()

    @field_validator("mobile_number")
    def lead_mobile_valid(cls, v):
        if not re.match(r"^\+?[0-9]{7,15}$", v):
            raise ValueError("Enter a valid mobile number")

        return v

    @field_validator("nationality")
    def nationality_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Enter your nationality")

        return v.strip()

    @field_validator("employment_status")
    def employment_status_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Enter your employment status")

        return v.strip()

    @field_validator("monthly_income")
    def income_valid(cls, v):
        if v < 0:
            raise ValueError("Monthly income cannot be negative")

        return v


class LeadResponse(BaseModel):
    id: int
    lead_id: int
    user_id: str
    name: str
    mobile_number: str
    email: str
    nationality: str
    employment_status: str
    monthly_income: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class CustomerCreate(BaseModel):
    lead_id: int
    full_name: str
    date_of_birth: str
    nationality: str
    address: str
    city: str
    country: str
    employment_status: str
    employer_name: str | None = None
    monthly_income: float

    @field_validator("full_name")
    def validate_full_name(cls, v):
        if len(v.strip()) < 2:
            raise ValueError("Enter your full name")
        return v.strip()

    @field_validator("date_of_birth")
    def validate_date_of_birth(cls, v):
        if not v.strip():
            raise ValueError("Date of birth is required")
        return v.strip()

    @field_validator("nationality")
    def validate_nationality(cls, v):
        if not v.strip():
            raise ValueError("Nationality is required")
        return v.strip()

    @field_validator("address")
    def validate_address(cls, v):
        if not v.strip():
            raise ValueError("Address is required")
        return v.strip()

    @field_validator("city")
    def validate_city(cls, v):
        if not v.strip():
            raise ValueError("City is required")
        return v.strip()

    @field_validator("country")
    def validate_country(cls, v):
        if not v.strip():
            raise ValueError("Country is required")
        return v.strip()

    @field_validator("employment_status")
    def validate_employment_status(cls, v):
        if not v.strip():
            raise ValueError("Employment status is required")
        return v.strip()

    @field_validator("monthly_income")
    def validate_monthly_income(cls, v):
        if v < 0:
            raise ValueError("Monthly income cannot be negative")
        return v


class CustomerResponse(BaseModel):
    id: int
    user_id: str
    lead_id: int
    full_name: str
    date_of_birth: str
    nationality: str
    address: str
    city: str
    country: str
    employment_status: str
    employer_name: str | None
    monthly_income: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class KYCResponse(BaseModel):
    id: int
    customer_id: int
    user_id: str
    document_type: str
    original_filename: str
    mime_type: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class LoanApplicationCreate(BaseModel):
    customer_id: int
    loan_type: str
    loan_amount: float
    loan_term: int
    purpose: str

    @field_validator("loan_type")
    def validate_loan_type(cls, v):
        allowed_types = {
            "Personal Loan",
            "Home Loan",
            "Vehicle Loan",
            "Education Loan",
            "Business Loan",
        }

        if v not in allowed_types:
            raise ValueError("Invalid loan type")

        return v

    @field_validator("loan_amount")
    def validate_loan_amount(cls, v):
        if v <= 0:
            raise ValueError("Loan amount must be greater than zero")

        return v

    @field_validator("loan_term")
    def validate_loan_term(cls, v):
        allowed_terms = {
            1,
            2,
            3,
            5,
            7,
            10,
            15,
            20,
        }

        if v not in allowed_terms:
            raise ValueError("Invalid loan term")

        return v

    @field_validator("purpose")
    def validate_purpose(cls, v):
        if len(v.strip()) < 5:
            raise ValueError(
                "Please provide a valid loan purpose"
            )

        return v.strip()


class LoanApplicationResponse(BaseModel):
    id: int
    customer_id: int
    user_id: str
    loan_type: str
    loan_amount: float
    loan_term: int
    purpose: str
    status: str
    decision: str | None
    created_at: datetime

    class Config:
        from_attributes = True