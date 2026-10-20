from services.ocr_service import extract_id_number


result = extract_id_number("test_id.png")

print("\n----- KYC ID RESULT -----")

print("ID Number:", result["id_number"])
print("Confidence:", result["confidence"])
print("Valid Format:", result["valid_format"])
print("Status:", result["status"])

print("-------------------------")