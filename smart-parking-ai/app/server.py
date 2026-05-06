import os
import cv2
import numpy as np
import uuid
import json
import urllib.request
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from ultralytics import YOLO

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "..", "model", "best.pt")
OUTPUT_DIR = os.path.join(BASE_DIR, "..", "outputs", "api_results")

# Ensure output dir exists
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Load model (lazy load to avoid crashing if model not ready when starting script)
model = None

def get_model():
    global model
    if model is None:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Model not found at {MODEL_PATH}")
        # Load model using half precision (FP16) to optimize for RTX 4050
        model = YOLO(MODEL_PATH)
    return model

@app.route('/outputs/<path:filename>')
def serve_output(filename):
    return send_from_directory(OUTPUT_DIR, filename)

@app.route('/detect/image', methods=['POST'])
def detect_image():
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400
        
    file = request.files['image']
    img_bytes = file.read()
    nparr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        return jsonify({"error": "Invalid image"}), 400

    try:
        yolo = get_model()
        results = yolo.predict(img, imgsz=640, half=True, conf=0.5, verbose=False)
        
        # Analyze results
        empty_count = 0
        occupied_count = 0
        
        # Draw on image
        annotated_img = img.copy()
        
        for box in results[0].boxes:
            cls_id = int(box.cls[0].item())
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            
            # Assume 0: empty, 1: occupied (based on dataset.yaml)
            if cls_id == 0:
                empty_count += 1
                color = (0, 255, 0) # Green
            else:
                occupied_count += 1
                color = (0, 0, 255) # Red
                
            cv2.rectangle(annotated_img, (x1, y1), (x2, y2), color, 2)
            
        # Save output
        filename = f"out_img_{uuid.uuid4().hex[:8]}.jpg"
        cv2.imwrite(os.path.join(OUTPUT_DIR, filename), annotated_img)
        
        # Sync with Node backend
        try:
            sync_data = json.dumps({'empty': empty_count, 'occupied': occupied_count}).encode('utf-8')
            req = urllib.request.Request('http://localhost:5000/api/slots/sync', data=sync_data, headers={'Content-Type': 'application/json'})
            urllib.request.urlopen(req, timeout=3)
        except Exception as e:
            print(f"Warning: Failed to sync with Node backend: {e}")
        
        return jsonify({
            "total_slots": empty_count + occupied_count,
            "occupied": occupied_count,
            "empty": empty_count,
            "output_file": filename
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/detect/video', methods=['POST'])
def detect_video():
    if 'video' not in request.files:
        return jsonify({"error": "No video file provided"}), 400
        
    file = request.files['video']
    input_vid_path = os.path.join(OUTPUT_DIR, f"in_vid_{uuid.uuid4().hex[:8]}.mp4")
    file.save(input_vid_path)
    
    output_vid_name = f"out_vid_{uuid.uuid4().hex[:8]}.mp4"
    output_vid_path = os.path.join(OUTPUT_DIR, output_vid_name)
    
    try:
        yolo = get_model()
        
        cap = cv2.VideoCapture(input_vid_path)
        fps = int(cap.get(cv2.CAP_PROP_FPS))
        w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(output_vid_path, fourcc, fps, (w, h))
        
        total_empty = 0
        total_occ = 0
        frame_count = 0
        
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
                
            # Process every Nth frame if needed for speed, but user asked for optimized. 
            # We process all frames but fast using half=True
            results = yolo.predict(frame, imgsz=640, half=True, conf=0.5, verbose=False)
            
            frame_empty = 0
            frame_occ = 0
            
            for box in results[0].boxes:
                cls_id = int(box.cls[0].item())
                x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
                
                if cls_id == 0:
                    frame_empty += 1
                    color = (0, 255, 0)
                else:
                    frame_occ += 1
                    color = (0, 0, 255)
                    
                cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
            
            # Save stats from last frame to return as final count 
            # (or we could average them, but returning last frame stats is typical)
            total_empty = frame_empty
            total_occ = frame_occ
            
            out.write(frame)
            frame_count += 1
            
        cap.release()
        out.release()
        
        # Clean up input
        if os.path.exists(input_vid_path):
            os.remove(input_vid_path)
            
        # Sync with Node backend
        try:
            sync_data = json.dumps({'empty': total_empty, 'occupied': total_occ}).encode('utf-8')
            req = urllib.request.Request('http://localhost:5000/api/slots/sync', data=sync_data, headers={'Content-Type': 'application/json'})
            urllib.request.urlopen(req, timeout=3)
        except Exception as e:
            print(f"Warning: Failed to sync with Node backend: {e}")
            
        return jsonify({
            "total_slots": total_empty + total_occ,
            "occupied": total_occ,
            "empty": total_empty,
            "output_file": output_vid_name
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    # Change cwd to script dir so relative paths work
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    print("Starting Smart Parking Detection API...")
    app.run(host='0.0.0.0', port=5001)
