
from getpass import getpass

from database import SessionLocal
from models import User
from auth import hash_password

TARGET_EMAIL = "afrafathimaacc@gmail.com"

db = SessionLocal()

try:
    user = db.query(User).filter(
        User.email == TARGET_EMAIL
    ).first()

    if user is None:
        print("Customer account not found. No changes made.")
    else:
        password = getpass("Enter a new password (input hidden): ")
        confirm = getpass("Confirm the new password: ")

        if len(password) < 8:
            print("Password must contain at least 8 characters. No changes made.")
        elif password != confirm:
            print("Passwords do not match. No changes made.")
        else:
            user.password_hash = hash_password(password)
            db.commit()
            print("Password updated successfully for the intended test customer.")
finally:
    db.close()
