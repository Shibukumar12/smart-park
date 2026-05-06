import os
import subprocess
import sys
import time
import glob

def run_script(script_name):
    print(f"\n{'='*50}\nExecuting {script_name}...\n{'='*50}")
    try:
        subprocess.run([sys.executable, script_name], check=True)
    except subprocess.CalledProcessError as e:
        print(f"Error running {script_name}: {e}")
        sys.exit(1)

def check_dataset_exists():
    data_dir = "data"
    if not os.path.exists(data_dir):
        return False
    # Check if there are any images
    images = glob.glob(f"{data_dir}/**/*.jpg", recursive=True) + glob.glob(f"{data_dir}/**/*.png", recursive=True)
    return len(images) > 0

def check_model_exists():
    return os.path.exists(os.path.join("model", "best.pt"))

def main():
    print("Starting Automated YOLOv8 Smart Parking System initialization...")
    
    # 1. Dataset check
    if not check_dataset_exists():
        print("\n[!] DATASET MISSING")
        print("Please place the YOLOv8 formatted dataset in the 'data' directory.")
        print("Required structure:")
        print("  data/train/images/*.jpg")
        print("  data/train/labels/*.txt")
        print("  data/valid/images/*.jpg")
        print("  data/valid/labels/*.txt")
        print("\nWaiting for dataset... (Press Ctrl+C to exit)")
        
        while not check_dataset_exists():
            time.sleep(5)
            
        print("Dataset detected! Continuing...")

    # 2. Data Preparation
    run_script("prepare_data.py")
    
    # 3. Model Training
    if not check_model_exists():
        run_script("train.py")
    else:
        print("Model already exists. Skipping training.")
        
    # 4. Start API Server
    print("\nStarting API Server...")
    try:
        # Run the server script and wait
        subprocess.run([sys.executable, os.path.join("app", "server.py")], check=True)
    except KeyboardInterrupt:
        print("\nShutting down server...")

if __name__ == "__main__":
    main()
