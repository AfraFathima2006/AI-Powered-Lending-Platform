from services.ocr_service import extract_name


result = extract_name("test_id.png")

print("\n----- KYC NAME RESULT -----")

print("Name:", result["name"])
print("Confidence:", result["confidence"])
print("Status:", result["status"])

print("---------------------------")