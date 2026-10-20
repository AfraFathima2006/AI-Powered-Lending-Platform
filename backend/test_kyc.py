from services.ocr_service import process_kyc_document


result = process_kyc_document("test_id.png")


print("\n========================================")
print("           KYC DOCUMENT RESULT")
print("========================================")

print("\nID Number:")
print(result["id_number"])

print("Confidence:")
print(result["id_confidence"])

print("Status:")
print(result["id_status"])


print("\nName:")
print(result["name"])

print("Confidence:")
print(result["name_confidence"])

print("Status:")
print(result["name_status"])


print("\nDate of Birth:")
print(result["date_of_birth"])

print("Confidence:")
print(result["dob_confidence"])

print("Status:")
print(result["dob_status"])


print("\nNationality:")
print(result["nationality"])

print("Confidence:")
print(result["nationality_confidence"])

print("Status:")
print(result["nationality_status"])


print("\n========================================")
print("Overall Status:")
print(result["status"])
print("========================================")