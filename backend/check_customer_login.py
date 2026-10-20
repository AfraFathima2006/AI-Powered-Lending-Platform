
from getpass import getpass

from database import SessionLocal
from models import User
from auth import verify_password

db = SessionLocal()

try:
    email = input("Enter the registered customer email: ").strip().lower()
    password = getpass("Enter the customer's password (input hidden): ")

    user = db.query(User).filter(User.email == email).first()

    print("\n--- Diagnostic result ---")
    print("Account exists:", user is not None)

    if user:
        print("Account active:", user.is_active)
        print("Account role:", getattr(user.role, "value", user.role))

        try:
            matches = verify_password(password, user.password_hash)
            print("Password matches stored hash:", matches)
        except Exception as exc:
            print("Password verification error:", type(exc).__name__)
finally:
    db.close()
