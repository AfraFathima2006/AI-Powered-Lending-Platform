import os
import cv2
import numpy as np
from mtcnn import MTCNN
from keras_facenet import FaceNet


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

CACHE_FOLDER = r"D:\AI_Lending_Cache"

# Change these two paths to your actual test images.
ID_IMAGE_PATH = r"D:\c drive\AI Lending Platform ameerah final\AI Lending Platform\Face test\genuine\aadhaar.jpg"
SELFIE_IMAGE_PATH = r"D:\c drive\AI Lending Platform ameerah final\AI Lending Platform\Face test\genuine\selfie.jpg"


# --------------------------------------------------
# LOAD MODELS
# --------------------------------------------------

print("Loading MTCNN...")
detector = MTCNN()

print("Loading FaceNet...")
embedder = FaceNet(cache_folder=CACHE_FOLDER)

print("Models loaded successfully.\n")


# --------------------------------------------------
# FACE DETECTION
# --------------------------------------------------

def detect_single_face(image_path, image_name):
    if not os.path.exists(image_path):
        raise FileNotFoundError(
            f"{image_name} not found:\n{image_path}"
        )

    image = cv2.imread(image_path)

    if image is None:
        raise ValueError(
            f"Could not read {image_name}:\n{image_path}"
        )

    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    detections = detector.detect_faces(rgb_image)

    if len(detections) == 0:
        raise ValueError(f"NO_FACE_IN_{image_name.upper()}")

    if len(detections) > 1:
        raise ValueError(f"MULTIPLE_FACES_IN_{image_name.upper()}")

    detection = detections[0]

    x, y, width, height = detection["box"]

    # Prevent negative coordinates
    x = max(0, x)
    y = max(0, y)

    face = rgb_image[
        y:y + height,
        x:x + width
    ]

    if face.size == 0:
        raise ValueError(
            f"FACE_EXTRACTION_FAILED_IN_{image_name.upper()}"
        )

    return face


# --------------------------------------------------
# EMBEDDING GENERATION
# --------------------------------------------------

def generate_embedding(face):
    face = cv2.resize(face, (160, 160))

    embedding = embedder.embeddings([face])[0]

    # Normalize embedding
    embedding = embedding / np.linalg.norm(embedding)

    return embedding


# --------------------------------------------------
# COSINE SIMILARITY
# --------------------------------------------------

def cosine_similarity(embedding_1, embedding_2):
    return float(
        np.dot(embedding_1, embedding_2)
        / (
            np.linalg.norm(embedding_1)
            * np.linalg.norm(embedding_2)
        )
    )


# --------------------------------------------------
# MAIN TEST
# --------------------------------------------------

try:

    print("Detecting face in ID image...")
    id_face = detect_single_face(
        ID_IMAGE_PATH,
        "ID"
    )

    print("ID face detected successfully.")

    print("Detecting face in selfie...")
    selfie_face = detect_single_face(
        SELFIE_IMAGE_PATH,
        "SELFIE"
    )

    print("Selfie face detected successfully.\n")


    print("Generating ID embedding...")
    id_embedding = generate_embedding(id_face)

    print("Generating selfie embedding...")
    selfie_embedding = generate_embedding(selfie_face)

    print("\nCalculating similarity...")

    similarity = cosine_similarity(
        id_embedding,
        selfie_embedding
    )

    similarity_percentage = similarity * 100

    print("\n" + "=" * 50)
    print("FACE VERIFICATION TEST RESULT")
    print("=" * 50)

    print(f"Cosine similarity : {similarity:.4f}")
    print(f"Similarity score  : {similarity_percentage:.2f}%")

    print("\nThreshold decision: NOT APPLIED YET")

    print("=" * 50)


except Exception as error:

    print("\n" + "=" * 50)
    print("FACE VERIFICATION TEST FAILED")
    print("=" * 50)

    print(f"Reason: {error}")

    print("=" * 50)
    