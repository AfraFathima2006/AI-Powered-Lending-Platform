
import os
import smtplib
from email.message import EmailMessage


def send_selfie_verification_email(
    recipient_email: str,
    verification_link: str,
) -> None:
    """Send a time-limited selfie-verification link by email."""

    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_email = os.getenv("SMTP_EMAIL", "").strip()
    smtp_app_password = os.getenv("SMTP_APP_PASSWORD", "").strip()

    if not smtp_email or not smtp_app_password:
        raise RuntimeError(
            "SMTP_EMAIL and SMTP_APP_PASSWORD must be configured in .env."
        )

    message = EmailMessage()
    message["Subject"] = "Complete Your Selfie Verification"
    message["From"] = smtp_email
    message["To"] = recipient_email

    message.set_content(
        "Hello,\n\n"
        "Please use the secure link below to complete your selfie "
        "verification for your loan application:\n\n"
        f"{verification_link}\n\n"
        "This link expires in 15 minutes and can be used only once.\n"
        "If you did not request this verification, please ignore this email.\n\n"
        "Regards,\n"
        "AI Lending Platform"
    )

    with smtplib.SMTP(smtp_host, smtp_port, timeout=20) as server:
        server.ehlo()
        server.starttls()
        server.ehlo()
        server.login(smtp_email, smtp_app_password)
        server.send_message(message)
