from services.ocr_service import extract_date_of_birth


result = extract_date_of_birth("test_id.png")

print("\n----- KYC DATE OF BIRTH RESULT -----")

print(
    "Date of Birth:",
    result["date_of_birth"]
)

print(
    "Confidence:",
    result["confidence"]
)

print(
    "Valid Format:",
    result["valid_format"]
)

print(
    "Valid Date:",
    result["valid_date"]
)

print(
    "Status:",
    result["status"]
)

print("------------------------------------")