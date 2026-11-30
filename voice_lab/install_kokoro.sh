#!/bin/sh
# Install Kokoro TTS (free, offline, Apache-2.0) into this machine: Python package + model files in ~/kokoro.
pip install -q kokoro-onnx soundfile
mkdir -p ~/kokoro && cd ~/kokoro
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -f "$f" ] || curl -sSfL -o "$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
echo "Kokoro ready in ~/kokoro"
