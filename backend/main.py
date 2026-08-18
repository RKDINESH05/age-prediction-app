import io
import os

import cv2
import numpy as np
import tensorflow as tf

from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# ============================================================
# CONFIG
# ============================================================

IMG_SIZE = 224
MC_SAMPLES = 30

# Always locate the model relative to this main.py file
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "age_model_final.h5")


# ============================================================
# APP
# ============================================================

app = FastAPI(
    title="AI Age Prediction API",
    version="1.0.0"
)


# ============================================================
# CORS
# ============================================================

# Keep this open while testing.
# After your Netlify URL is available, replace "*" with
# your actual frontend domain.

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# GLOBAL STATE
# ============================================================

model = None
face_detector = None


# ============================================================
# STARTUP
# ============================================================

@app.on_event("startup")
async def startup_event():

    global model
    global face_detector

    # --------------------------------------------------------
    # Load model
    # --------------------------------------------------------

    try:

        print("=" * 60)
        print("Loading age prediction model...")
        print(f"Model path: {MODEL_PATH}")

        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(
                f"Model file not found: {MODEL_PATH}"
            )

        model = tf.keras.models.load_model(
            MODEL_PATH,
            compile=False
        )

        print("✓ Model loaded successfully")
        print(f"  Input shape : {model.input_shape}")
        print(f"  Output shape: {model.output_shape}")

    except Exception as e:

        print("✗ Failed to load model")
        print(f"Error: {e}")

        raise


    # --------------------------------------------------------
    # Load face detector
    # --------------------------------------------------------

    try:

        print("Loading face detector...")

        cascade_path = (
            cv2.data.haarcascades
            + "haarcascade_frontalface_default.xml"
        )

        face_detector = cv2.CascadeClassifier(
            cascade_path
        )

        if face_detector.empty():

            raise RuntimeError(
                "Failed to load Haar Cascade face detector"
            )

        print("✓ Face detector loaded successfully")
        print("=" * 60)

    except Exception as e:

        print("✗ Failed to load face detector")
        print(f"Error: {e}")

        raise


# ============================================================
# SHUTDOWN
# ============================================================

@app.on_event("shutdown")
async def shutdown_event():

    global model
    global face_detector

    model = None
    face_detector = None

    print("Application shutdown complete")


# ============================================================
# ROOT
# ============================================================

@app.api_route(
    "/",
    methods=["GET", "HEAD"]
)
def home():

    return {
        "message": "AI Age Prediction API is running",
        "status": "healthy"
    }


# ============================================================
# HEALTH CHECK
# ============================================================

@app.api_route(
    "/health",
    methods=["GET", "HEAD"]
)
def health():

    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "face_detector_loaded": face_detector is not None
    }


# ============================================================
# AGE GROUP
# ============================================================

def get_age_group(age):

    if age <= 12:
        return "Child"

    elif age <= 19:
        return "Teenager"

    elif age <= 35:
        return "Young Adult"

    elif age <= 59:
        return "Adult"

    else:
        return "Senior"


# ============================================================
# FACE DETECTION
# ============================================================

def detect_face(image):

    if face_detector is None:

        raise RuntimeError(
            "Face detector is not loaded"
        )

    # Convert RGB → grayscale

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_RGB2GRAY
    )

    # Detect faces

    faces = face_detector.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(60, 60)
    )

    # No face

    if len(faces) == 0:

        return None

    # Select largest face

    largest_face = max(
        faces,
        key=lambda face: face[2] * face[3]
    )

    x, y, w, h = largest_face

    # Add 20% padding

    padding = int(
        0.20 * max(w, h)
    )

    x1 = max(
        0,
        x - padding
    )

    y1 = max(
        0,
        y - padding
    )

    x2 = min(
        image.shape[1],
        x + w + padding
    )

    y2 = min(
        image.shape[0],
        y + h + padding
    )

    face = image[
        y1:y2,
        x1:x2
    ]

    return face


# ============================================================
# MODEL PREDICTION
# ============================================================

def predict_age(img_array):

    if model is None:

        raise RuntimeError(
            "Age prediction model is not loaded"
        )

    try:

        predictions = []

        # Monte Carlo Dropout

        for _ in range(MC_SAMPLES):

            prediction = model(
                img_array,
                training=True
            ).numpy()[0][0]

            predictions.append(
                float(prediction)
            )

        predictions = np.array(
            predictions,
            dtype=np.float32
        )

        # Mean prediction

        age = float(
            np.mean(predictions)
        )

        # Standard deviation

        uncertainty = float(
            np.std(predictions)
        )

        return age, uncertainty

    except Exception as e:

        raise RuntimeError(
            f"Age prediction failed: {str(e)}"
        )


# ============================================================
# PREDICT ENDPOINT
# ============================================================

@app.post("/predict")
async def predict(
    file: UploadFile = File(...)
):

    # ========================================================
    # Validate file
    # ========================================================

    allowed_types = {
        "image/jpeg",
        "image/png",
        "image/jpg"
    }

    if file.content_type not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail="Please upload a JPG or PNG image."
        )


    # ========================================================
    # Read image
    # ========================================================

    try:

        contents = await file.read()

        if not contents:

            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty."
            )

        image = Image.open(
            io.BytesIO(contents)
        ).convert("RGB")

    except HTTPException:

        raise

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid image file."
        )


    # ========================================================
    # Convert PIL → NumPy
    # ========================================================

    try:

        image_array = np.array(
            image
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Failed to process image data."
        )


    # ========================================================
    # Face detection
    # ========================================================

    try:

        face = detect_face(
            image_array
        )

    except Exception as e:

        print(
            f"Face detection error: {e}"
        )

        raise HTTPException(
            status_code=500,
            detail="Face detection error."
        )


    # ========================================================
    # No face
    # ========================================================

    if face is None:

        raise HTTPException(
            status_code=400,
            detail=(
                "No human face detected. "
                "Please upload an image containing a face."
            )
        )


    # ========================================================
    # Preprocess face
    # ========================================================

    try:

        face_image = Image.fromarray(
            face
        )

        face_image = face_image.resize(
            (IMG_SIZE, IMG_SIZE)
        )

        img_array = np.array(
            face_image
        ).astype("float32")

        img_array = np.expand_dims(
            img_array,
            axis=0
        )

    except Exception as e:

        print(
            f"Preprocessing error: {e}"
        )

        raise HTTPException(
            status_code=400,
            detail="Failed to preprocess image."
        )


    # ========================================================
    # Predict age
    # ========================================================

    try:

        age, uncertainty = predict_age(
            img_array
        )

    except Exception as e:

        print(
            f"Prediction error: {e}"
        )

        raise HTTPException(
            status_code=500,
            detail="Age prediction failed."
        )


    # ========================================================
    # Clamp age
    # ========================================================

    age = max(
        0,
        min(100, age)
    )

    age_rounded = round(
        age
    )


    # ========================================================
    # Age range
    # ========================================================

    low = max(
        0,
        int(age - uncertainty)
    )

    high = min(
        100,
        int(age + uncertainty)
    )


    # ========================================================
    # Age group
    # ========================================================

    age_group = get_age_group(
        age
    )


    # ========================================================
    # Response
    # ========================================================

    result = {

        "success": True,

        "age": age_rounded,

        "age_group": age_group,

        "age_range": {
            "min": low,
            "max": high
        },

        "uncertainty": round(
            uncertainty,
            1
        )
    }

    print(
        f"Prediction: age={age_rounded}, "
        f"group={age_group}, "
        f"range={low}-{high}, "
        f"uncertainty={uncertainty:.1f}"
    )

    return result