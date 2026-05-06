import os
import cv2
import glob
import random
import shutil
from tqdm import tqdm

DATA_DIR = "data"
PROCESSED_DIR = "processed_data"
TARGET_SIZE = 640
MAX_IMAGES = 3000

def prepare_dataset():
    if os.path.exists(PROCESSED_DIR) and len(glob.glob(f"{PROCESSED_DIR}/images/train/*.jpg")) > 0:
        print("Dataset already processed. Skipping.")
        return

    print("Starting data cleaning and reduction...")
    
    # Create processed structure
    for split in ['train', 'valid']:
        os.makedirs(os.path.join(PROCESSED_DIR, 'images', split), exist_ok=True)
        os.makedirs(os.path.join(PROCESSED_DIR, 'labels', split), exist_ok=True)

    # Find all images
    all_images = glob.glob(f"{DATA_DIR}/**/*.jpg", recursive=True) + glob.glob(f"{DATA_DIR}/**/*.png", recursive=True)
    
    if not all_images:
        print(f"No images found in {DATA_DIR}. Please place YOLO format dataset in the data folder.")
        return

    valid_pairs = []
    print("Scanning for valid image-label pairs...")
    
    for img_path in tqdm(all_images):
        # Infer label path (assuming standard YOLO format where images/ -> labels/ and .jpg -> .txt)
        label_path = img_path.replace('images', 'labels').replace('.jpg', '.txt').replace('.png', '.txt')
        
        if os.path.exists(label_path) and os.path.getsize(label_path) > 0:
            # Check if image is corrupted
            img = cv2.imread(img_path)
            if img is not None:
                valid_pairs.append((img_path, label_path))

    print(f"Found {len(valid_pairs)} valid pairs.")

    # Shuffle and reduce
    random.seed(42)
    random.shuffle(valid_pairs)
    selected_pairs = valid_pairs[:MAX_IMAGES]
    
    print(f"Reducing dataset to {len(selected_pairs)} images...")

    # Process and save
    train_split = int(len(selected_pairs) * 0.8)
    
    for i, (img_path, label_path) in enumerate(tqdm(selected_pairs, desc="Processing images")):
        split = 'train' if i < train_split else 'valid'
        
        # Read and resize image
        img = cv2.imread(img_path)
        h, w = img.shape[:2]
        
        # Calculate scale
        scale = min(TARGET_SIZE / w, TARGET_SIZE / h)
        new_w, new_h = int(w * scale), int(h * scale)
        
        # Resize
        resized_img = cv2.resize(img, (new_w, new_h))
        
        # Pad to square 640x640 (optional but good for YOLO)
        top = (TARGET_SIZE - new_h) // 2
        bottom = TARGET_SIZE - new_h - top
        left = (TARGET_SIZE - new_w) // 2
        right = TARGET_SIZE - new_w - left
        
        padded_img = cv2.copyMakeBorder(resized_img, top, bottom, left, right, cv2.BORDER_CONSTANT, value=[114, 114, 114])
        
        # Save image
        base_name = os.path.basename(img_path)
        new_img_path = os.path.join(PROCESSED_DIR, 'images', split, base_name)
        cv2.imwrite(new_img_path, padded_img)
        
        # Process and save labels (bounding boxes need adjustment due to padding/resizing)
        with open(label_path, 'r') as f:
            lines = f.readlines()
            
        new_lines = []
        for line in lines:
            parts = line.strip().split()
            if len(parts) == 5:
                cls_id, cx, cy, bw, bh = map(float, parts)
                
                # Convert normalized YOLO format to absolute pixels
                abs_cx, abs_cy = cx * w, cy * h
                abs_bw, abs_bh = bw * w, bh * h
                
                # Apply scale and padding
                new_cx = (abs_cx * scale) + left
                new_cy = (abs_cy * scale) + top
                new_bw = abs_bw * scale
                new_bh = abs_bh * scale
                
                # Normalize back to TARGET_SIZE
                norm_cx = new_cx / TARGET_SIZE
                norm_cy = new_cy / TARGET_SIZE
                norm_bw = new_bw / TARGET_SIZE
                norm_bh = new_bh / TARGET_SIZE
                
                new_lines.append(f"{int(cls_id)} {norm_cx:.6f} {norm_cy:.6f} {norm_bw:.6f} {norm_bh:.6f}\n")
                
        base_label = os.path.basename(label_path)
        new_label_path = os.path.join(PROCESSED_DIR, 'labels', split, base_label)
        with open(new_label_path, 'w') as f:
            f.writelines(new_lines)

    # Generate dataset.yaml
    yaml_content = f"""
path: {os.path.abspath(PROCESSED_DIR)}
train: images/train
val: images/valid

names:
  0: empty
  1: occupied
"""
    with open(os.path.join(PROCESSED_DIR, 'dataset.yaml'), 'w') as f:
        f.write(yaml_content)
        
    print("Data preparation complete! dataset.yaml created.")

if __name__ == "__main__":
    prepare_dataset()
