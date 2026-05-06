import os
import shutil
from ultralytics import YOLO

MODEL_DIR = "model"
BEST_MODEL_PATH = os.path.join(MODEL_DIR, "best.pt")
PROCESSED_DIR = "processed_data"

def train_model():
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    if os.path.exists(BEST_MODEL_PATH):
        print(f"Model already exists at {BEST_MODEL_PATH}. Skipping training.")
        return

    yaml_path = os.path.abspath(os.path.join(PROCESSED_DIR, "dataset.yaml"))
    
    if not os.path.exists(yaml_path):
        print("dataset.yaml not found. Please run prepare_data.py first.")
        return

    print("Initializing YOLOv8s for training...")
    # Initialize YOLOv8
    model = YOLO("yolov8s.pt")
    
    print("Starting training optimized for RTX 4050...")
    # Train the model
    results = model.train(
        data=yaml_path,
        epochs=40,
        imgsz=640,
        batch=16, # Optimized for 6GB VRAM on RTX 4050
        project="outputs",
        name="smart_parking_train",
        half=True, # Use Mixed Precision for speed
        patience=10
    )
    
    # Locate the best weights
    trained_best_pt = os.path.join("outputs", "smart_parking_train", "weights", "best.pt")
    
    if os.path.exists(trained_best_pt):
        print(f"Training complete. Moving best model to {BEST_MODEL_PATH}")
        shutil.copy(trained_best_pt, BEST_MODEL_PATH)
    else:
        print("Training completed but could not find best.pt in outputs directory.")

if __name__ == "__main__":
    train_model()
