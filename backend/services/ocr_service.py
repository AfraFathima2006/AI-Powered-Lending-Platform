import re
from datetime import datetime
import cv2
import pytesseract



# Tesseract installation
pytesseract.pytesseract.tesseract_cmd = (
    r"D:\Program Files\Tesseract-OCR\tesseract.exe"
)


ID_PATTERN = re.compile(
    r"^784-\d{4}-\d{7}-\d$"
)


def extract_id_number(image_path: str):

    # Load image
    image = cv2.imread(image_path)

    if image is None:
        raise ValueError("Could not load ID image")

    # Crop ID number region
    roi = image[145:205, 270:650]

    if roi.size == 0:
        raise ValueError("ID number region is empty")

    # Grayscale
    gray = cv2.cvtColor(
        roi,
        cv2.COLOR_BGR2GRAY
    )

    # Resize
    resized = cv2.resize(
        gray,
        None,
        fx=4,
        fy=4,
        interpolation=cv2.INTER_CUBIC
    )

    # Sharpen / morphological processing
    kernel = cv2.getStructuringElement(
        cv2.MORPH_RECT,
        (2, 2)
    )

    sharpened = cv2.morphologyEx(
        resized,
        cv2.MORPH_CLOSE,
        kernel
    )

    # OCR
    data = pytesseract.image_to_data(
        sharpened,
        config="--psm 7",
        output_type=pytesseract.Output.DICT
    )

    # Find valid ID number
    for i, word in enumerate(data["text"]):

        word = word.strip()

        if not word:
            continue

        confidence = float(data["conf"][i])

        # Check ID format
        if ID_PATTERN.fullmatch(word):

            return {
                "id_number": word,
                "confidence": confidence,
                "valid_format": True,
                "status": (
                    "PASS"
                    if confidence >= 75
                    else "REVIEW_REQUIRED"
                )
            }

    # No valid ID found
    return {
        "id_number": None,
        "confidence": 0,
        "valid_format": False,
        "status": "REVIEW_REQUIRED"
    }

def extract_name(image_path: str):

    # Load image
    image = cv2.imread(image_path)

    if image is None:
        raise ValueError("Could not load ID image")

    # Name region
    x = 240
    y = 197
    w = 274
    h = 36

    roi = image[y:y+h, x:x+w]

    if roi.size == 0:
        raise ValueError("Name region is empty")

    # Grayscale
    gray = cv2.cvtColor(
        roi,
        cv2.COLOR_BGR2GRAY
    )

    # OCR
    data = pytesseract.image_to_data(
        gray,
        config="--psm 7",
        output_type=pytesseract.Output.DICT
    )

    words = []
    confidences = []

    for i, word in enumerate(data["text"]):

        word = word.strip()

        if not word:
            continue

        confidence = float(data["conf"][i])

        # Ignore the "Name:" label
        if word.lower().replace(":", "").replace(";", "") == "name":
            continue

        # Ignore invalid confidence
        if confidence < 0:
            continue

        words.append(word)
        confidences.append(confidence)

    if not words:
        return {
            "name": None,
            "confidence": 0,
            "status": "REVIEW_REQUIRED"
        }

    # Combine words
    full_name = " ".join(words)

    # Calculate confidence of actual name
    average_confidence = (
        sum(confidences) / len(confidences)
    )

    return {
        "name": full_name,
        "confidence": average_confidence,
        "status": (
            "PASS"
            if average_confidence >= 75
            else "REVIEW_REQUIRED"
        )
    }

def extract_date_of_birth(image_path: str):

    # Load image
    image = cv2.imread(image_path)

    if image is None:
        raise ValueError("Could not load ID image")

    # --------------------------------------------------
    # DOB REGION
    # --------------------------------------------------

    x = 240
    y = 225
    w = 300
    h = 40

    roi = image[y:y+h, x:x+w]

    if roi.size == 0:
        raise ValueError("Date of birth region is empty")

    # --------------------------------------------------
    # PREPROCESSING
    # --------------------------------------------------

    gray = cv2.cvtColor(
        roi,
        cv2.COLOR_BGR2GRAY
    )

    resized = cv2.resize(
        gray,
        None,
        fx=4,
        fy=4,
        interpolation=cv2.INTER_CUBIC
    )

    # --------------------------------------------------
    # OCR
    # --------------------------------------------------

    data = pytesseract.image_to_data(
        resized,
        config="--psm 7",
        output_type=pytesseract.Output.DICT
    )

    dob = None
    confidence = None

    # --------------------------------------------------
    # FIND DATE
    # --------------------------------------------------

    for i, word in enumerate(data["text"]):

        word = word.strip()

        if not word:
            continue

        word_confidence = float(data["conf"][i])

        # Look for DD/MM/YYYY
        if re.fullmatch(
            r"\d{2}/\d{2}/\d{4}",
            word
        ):

            dob = word
            confidence = word_confidence
            break

    # --------------------------------------------------
    # VALIDATE DATE
    # --------------------------------------------------

    if dob is None:

        return {
            "date_of_birth": None,
            "confidence": 0,
            "valid_format": False,
            "valid_date": False,
            "status": "REVIEW_REQUIRED"
        }

    try:

        datetime.strptime(
            dob,
            "%d/%m/%Y"
        )

        valid_date = True

    except ValueError:

        valid_date = False

    # --------------------------------------------------
    # FINAL STATUS
    # --------------------------------------------------

    if valid_date and confidence >= 75:

        status = "PASS"

    else:

        status = "REVIEW_REQUIRED"

    return {
        "date_of_birth": dob,
        "confidence": confidence,
        "valid_format": True,
        "valid_date": valid_date,
        "status": status
    }

def extract_nationality(image_path: str):

    # Load image
    image = cv2.imread(image_path)

    if image is None:
        raise ValueError("Could not load ID image")

    # --------------------------------------------------
    # NATIONALITY REGION
    # --------------------------------------------------

    x = 240
    y = 255
    w = 400
    h = 40

    roi = image[y:y+h, x:x+w]

    if roi.size == 0:
        raise ValueError("Nationality region is empty")

    # --------------------------------------------------
    # PREPROCESSING
    # --------------------------------------------------

    gray = cv2.cvtColor(
        roi,
        cv2.COLOR_BGR2GRAY
    )

    resized = cv2.resize(
        gray,
        None,
        fx=4,
        fy=4,
        interpolation=cv2.INTER_CUBIC
    )

    kernel = cv2.getStructuringElement(
        cv2.MORPH_RECT,
        (2, 2)
    )

    sharpened = cv2.morphologyEx(
        resized,
        cv2.MORPH_CLOSE,
        kernel
    )

    # --------------------------------------------------
    # OCR
    # --------------------------------------------------

    data = pytesseract.image_to_data(
        sharpened,
        config="--psm 6",
        output_type=pytesseract.Output.DICT
    )

    words = []
    confidences = []

    for i, word in enumerate(data["text"]):

        word = word.strip()

        if not word:
            continue

        confidence = float(data["conf"][i])

        if confidence < 0:
            continue

        # Ignore the nationality label
        normalized = (
            word
            .lower()
            .replace(":", "")
            .replace(";", "")
        )

        if normalized in [
            "nationality",
            "natonality",
            "natenality"
        ]:
            continue

        words.append(word)
        confidences.append(confidence)

    # --------------------------------------------------
    # NO RESULT
    # --------------------------------------------------

    if not words:

        return {
            "nationality": None,
            "confidence": 0,
            "valid": False,
            "status": "REVIEW_REQUIRED"
        }

    # --------------------------------------------------
    # COMBINE WORDS
    # --------------------------------------------------

    nationality = " ".join(words)

    average_confidence = (
        sum(confidences) / len(confidences)
    )

    # --------------------------------------------------
    # VALIDATE
    # --------------------------------------------------

    # For now, we expect this particular ID
    # to contain United Arab Emirates.
    #Later, make the validation more intelligent.
    expected_nationality = "United Arab Emirates"

    valid = (
        nationality.lower()
        == expected_nationality.lower()
    )

    # --------------------------------------------------
    # FINAL STATUS
    # --------------------------------------------------

    if valid and average_confidence >= 75:

        status = "PASS"

    else:

        status = "REVIEW_REQUIRED"

    return {
        "nationality": nationality,
        "confidence": average_confidence,
        "valid": valid,
        "status": status
    }


def process_kyc_document(image_path: str):

    id_result = extract_id_number(image_path)
    name_result = extract_name(image_path)
    dob_result = extract_date_of_birth(image_path)
    nationality_result = extract_nationality(image_path)

    # --------------------------------------------------
    # COLLECT RESULTS
    # --------------------------------------------------

    result = {
        "id_number": id_result["id_number"],
        "id_confidence": id_result["confidence"],
        "id_status": id_result["status"],

        "name": name_result["name"],
        "name_confidence": name_result["confidence"],
        "name_status": name_result["status"],

        "date_of_birth": dob_result["date_of_birth"],
        "dob_confidence": dob_result["confidence"],
        "dob_status": dob_result["status"],

        "nationality": nationality_result["nationality"],
        "nationality_confidence": nationality_result["confidence"],
        "nationality_status": nationality_result["status"],
    }

    # --------------------------------------------------
    # OVERALL STATUS
    # --------------------------------------------------

    statuses = [
        id_result["status"],
        name_result["status"],
        dob_result["status"],
        nationality_result["status"],
    ]

    if all(status == "PASS" for status in statuses):
        overall_status = "PASS"
    else:
        overall_status = "REVIEW_REQUIRED"

    result["status"] = overall_status

    return result