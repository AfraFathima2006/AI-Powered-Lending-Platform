import numpy as np

from mtcnn import MTCNN
from keras_facenet import FaceNet


import hashlib

from pydantic import BaseModel
from models import User, KYCDocument, FaceVerification, SelfieVerificationLink
from services.selfie_link_service import (
    create_selfie_link_token,
    build_selfie_link,
)
from services.email_service import send_selfie_verification_email


# ------------------------------------------------------
# FaceNet model cache
# ------------------------------------------------------

FACE_NET_CACHE = r"D:\AI_Lending_Cache"


# ------------------------------------------------------
# Load face detector and FaceNet model
# ------------------------------------------------------

detector = MTCNN()
embedder = FaceNet(cache_folder=FACE_NET_CACHE)


# ------------------------------------------------------
# Detect face
#
# For ID documents:
# Select the largest detected face because a passport
# page may contain small face-like regions.
#
# For selfies:
# Require exactly one face.
# ------------------------------------------------------

def detect_single_face(
    image: np.ndarray,
    image_name: str
):

    detections = detector.detect_faces(image)

    # No face detected
    if len(detections) == 0:
        return None, f"{image_name}_NO_FACE"

    # --------------------------------------------------
    # SELFIE
    # Must contain exactly one face
    # --------------------------------------------------

    if image_name == "SELFIE":

        if len(detections) > 1:
            return None, f"{image_name}_MULTIPLE_FACES"

        detection = detections[0]

    # --------------------------------------------------
    # ID / PASSPORT
    # Use the largest detected face
    # --------------------------------------------------

    else:

        detection = max(
            detections,
            key=lambda item: max(
                0,
                item["box"][2]
            ) * max(
                0,
                item["box"][3]
            )
        )

    # --------------------------------------------------
    # Get face bounding box
    # --------------------------------------------------

    x, y, width, height = detection["box"]

    x = max(0, x)
    y = max(0, y)

    width = max(0, width)
    height = max(0, height)

    # --------------------------------------------------
    # Crop face
    # --------------------------------------------------

    face = image[
        y:y + height,
        x:x + width
    ]

    if face.size == 0:
        return None, f"{image_name}_FACE_CROP_FAILED"

    return face, None


# ------------------------------------------------------
# Calculate face similarity
# ------------------------------------------------------

def calculate_face_similarity(
    id_image: np.ndarray,
    selfie_image: np.ndarray
):

    # --------------------------------------------------
    # Detect face in stored KYC ID/passport
    # --------------------------------------------------

    id_face, id_error = detect_single_face(
        id_image,
        "ID"
    )

    if id_error:

        return {
            "success": False,
            "match_score": None,
            "result": "FAILED",
            "reason": id_error,
        }

    # --------------------------------------------------
    # Detect face in selfie
    # --------------------------------------------------

    selfie_face, selfie_error = detect_single_face(
        selfie_image,
        "SELFIE"
    )

    if selfie_error:

        return {
            "success": False,
            "match_score": None,
            "result": "FAILED",
            "reason": selfie_error,
        }

    # --------------------------------------------------
    # Generate FaceNet embeddings
    # --------------------------------------------------

    id_embedding = embedder.embeddings(
        [id_face]
    )[0]

    selfie_embedding = embedder.embeddings(
        [selfie_face]
    )[0]

    # --------------------------------------------------
    # Normalize embeddings
    # --------------------------------------------------

    id_embedding = (
        id_embedding /
        np.linalg.norm(id_embedding)
    )

    selfie_embedding = (
        selfie_embedding /
        np.linalg.norm(selfie_embedding)
    )

    # --------------------------------------------------
    # Calculate cosine similarity
    # --------------------------------------------------

    similarity = float(
        np.dot(
            id_embedding,
            selfie_embedding
        )
    )

    similarity_percent = similarity * 100

    # --------------------------------------------------
    # Return result
    # --------------------------------------------------

    return {
        "success": True,
        "match_score": round(
            similarity_percent,
            2
        ),
        "result": "SCORE_GENERATED",
        "reason": "Face similarity score generated successfully.",
    }