import io
import numpy as np
import cv2
import tensorflow as tf

from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# ============================================================
# CONFIG
# ============================================================

IMG_SIZE = 224
MC_SAMPLES = 30

MODEL_PATH = "age_model_final.h5"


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

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# LOAD MODEL
# ============================================================

print("Loading age prediction model...")

model = tf.keras.models.load_model(
    MODEL_PATH,
    compile=False
)

print("Model loaded successfully.")

print("Input shape:", model.input_shape)
print("Output shape:", model.output_shape)


# ============================================================
# FACE DETECTOR
# ============================================================

face_detector = cv2.CascadeClassifier(
    cv2.data.haarcascades +
    "haarcascade_frontalface_default.xml"
)


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/")
def home():

    return {
        "message": "AI Age Prediction API is running"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "model_loaded": model is not None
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
# AGE RANGE
# ============================================================

def get_age_range(age, uncertainty):

    low = max(
        0,
        int(age - uncertainty)
    )

    high = min(
        100,
        int(age + uncertainty)
    )

    return low, high


# ============================================================
# FACE DETECTION
# ============================================================

def detect_face(image):

    gray = cv2.cvtColor(
        image,
        cv2.COLOR_RGB2GRAY
    )

    faces = face_detector.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(60, 60)
    )

    if len(faces) == 0:
        return None

    # Select largest face
    largest_face = max(
        faces,
        key=lambda face: face[2] * face[3]
    )

    x, y, w, h = largest_face

    # Add some padding around face
    padding = int(0.20 * max(w, h))

    x1 = max(0, x - padding)
    y1 = max(0, y - padding)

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

    predictions = np.array([
        model(
            img_array,
            training=True
        ).numpy()[0][0]

        for _ in range(MC_SAMPLES)
    ])

    age = float(
        np.mean(predictions)
    )

    uncertainty = float(
        np.std(predictions)
    )

    return age, uncertainty


# ============================================================
# PREDICT ENDPOINT
# ============================================================

@app.post("/predict")
async def predict(
    file: UploadFile = File(...)
):

    # --------------------------------------------------------
    # Validate file
    # --------------------------------------------------------

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/jpg"
    ]

    if file.content_type not in allowed_types:

        raise HTTPException(
            status_code=400,
            detail="Please upload a JPG or PNG image."
        )


    # --------------------------------------------------------
    # Read image
    # --------------------------------------------------------

    contents = await file.read()

    try:

        image = Image.open(
            io.BytesIO(contents)
        ).convert("RGB")

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="Invalid image file."
        )


    # --------------------------------------------------------
    # Convert PIL → OpenCV/Numpy
    # --------------------------------------------------------

    image_array = np.array(
        image
    )


    # --------------------------------------------------------
    # Detect face
    # --------------------------------------------------------

    face = detect_face(
        image_array
    )


    if face is None:

        raise HTTPException(
            status_code=400,
            detail="No human face detected. Please upload a clear face image."
        )


    # --------------------------------------------------------
    # Resize
    # --------------------------------------------------------

    face_image = Image.fromarray(
        face
    )

    face_image = face_image.resize(
        (IMG_SIZE, IMG_SIZE)
    )


    # --------------------------------------------------------
    # Convert to model input
    # --------------------------------------------------------

    img_array = np.array(
        face_image
    ).astype("float32")


    img_array = np.expand_dims(
        img_array,
        axis=0
    )


    # --------------------------------------------------------
    # Prediction
    # --------------------------------------------------------

    age, uncertainty = predict_age(
        img_array
    )


    # Keep age between 0 and 100
    age = max(
        0,
        min(100, age)
    )


    age_rounded = round(age)


    # --------------------------------------------------------
    # Age range
    # --------------------------------------------------------

    low, high = get_age_range(
        age,
        uncertainty
    )


    # --------------------------------------------------------
    # Age group
    # --------------------------------------------------------

    age_group = get_age_group(
        age
    )


    # --------------------------------------------------------
    # Response
    # --------------------------------------------------------

    return {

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