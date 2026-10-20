from services.ocr_service import extract_nationality


result = extract_nationality("test_id.png")

print("\n----- KYC NATIONALITY RESULT -----")

print(
    "Nationality:",
    result["nationality"]
)

print(
    "Confidence:",
    result["confidence"]
)

print(
    "Valid:",
    result["valid"]
)

print(
    "Status:",
    result["status"]
)

print("----------------------------------")