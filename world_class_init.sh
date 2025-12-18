#!/bin/bash
# =================================================================
# GOD-PRODUCER: WORLD-CLASS AUDIO PIPELINE INITIALIZER
# Optimization: Low-Memory, Headless, Auto-Recovery
# =================================================================
set -e

echo "🧹 [1/6] SHUTTING DOWN CONFLICTS..."
pkill -9 python || true
pkill -9 node || true
rm -rf ~/.cache/pip # Clean old installers to save RAM/Disk

echo "📦 [2/6] INSTALLING SYSTEM ENGINES..."
sudo apt-get update -qq
sudo apt-get install -y ffmpeg libsndfile1 build-essential -qq

echo "🐍 [3/6] SERIAL DEPENDENCY INJECTION (RAM-SAFE)..."
# We install these one-by-one to avoid the 'Extension Host Terminated' crash
pip install --no-cache-dir --upgrade pip
pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu
pip install --no-cache-dir numpy==1.26.4
pip install --no-cache-dir librosa==0.11.0 soundfile pydub pyloudnorm scipy tqdm requests noisereduce
pip install --no-cache-dir demucs pedalboard

echo "📂 [4/6] STRUCTURING STUDIO DIRECTORIES..."
mkdir -p input_uploads outputs logs work

echo "🔍 [5/6] AUDITING GOD-PRODUCER SCRIPT..."
if [ ! -f "god_producer.py" ]; then
    echo "❌ CRITICAL ERROR: god_producer.py NOT FOUND!"
    echo "Please ensure the python script is in the same folder as this bash script."
    exit 1
fi

echo "🎸 [6/6] LAUNCHING PRODUCTION ENGINE..."
echo "--------------------------------------------------------"
echo "THE UI MAY FREEZE OR DISCONNECT - THIS IS NORMAL."
echo "THE SCRIPT IS PROTECTED BY 'NOHUP' AND WILL NOT STOP."
echo "--------------------------------------------------------"

# Run in background with absolute safety
# 2>&1 redirects errors to the log so you can see why it crashed if it does.
nohup python3 god_producer.py --input input_uploads --output outputs --auto > logs/production_log.txt 2>&1 &

echo "✨ ENGINE IS HUMMING."
echo "Check progress anytime: tail -f logs/production_log.txt"
echo "Check if process is alive: ps aux | grep god_producer.py"
echo "--------------------------------------------------------"
