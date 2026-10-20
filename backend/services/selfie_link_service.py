
import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import urlencode

from models import SelfieVerificationLink


LINK_EXPIRY_MINUTES = 15


def create_selfie_link_token(db, user_id: str, kyc_document_id: int):
    """Create a random token and store only its SHA-256 hash."""
    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()

    link_record = SelfieVerificationLink(
        token_hash=token_hash,
        user_id=user_id,
        kyc_document_id=kyc_document_id,
        expires_at=datetime.now(timezone.utc)
        + timedelta(minutes=LINK_EXPIRY_MINUTES),
    )

    db.add(link_record)
    db.commit()
    db.refresh(link_record)

    return raw_token, link_record


def build_selfie_link(frontend_base_url: str, raw_token: str) -> str:
    """Build a URL without exposing the user ID or KYC document ID."""
    query = urlencode({"token": raw_token})
    return f"{frontend_base_url.rstrip('/')}/mobile-selfie?{query}"
