#!/bin/bash
# Downloads the Piper voices used for ASMR (about 60-115 MB each) into canvas/piper-voices/ (not committed to git).
# Run once from canvas/:   bash tools/get-piper-voices.sh [extra voice paths]
# Setup first:  python3 -m venv .venv-piper && ./.venv-piper/bin/pip install -r requirements-piper.txt
# Not needed just to REBUILD a reel: clips are cached in each reel's vo-cache/. Only needed to create new Piper lines.
set -e
cd "$(dirname "$0")/.." && mkdir -p piper-voices && cd piper-voices
B=https://huggingface.co/rhasspy/piper-voices/resolve/main
for p in en/en_GB/cori/high/en_GB-cori-high en/en_GB/jenny_dioco/medium/en_GB-jenny_dioco-medium "$@"; do
  f=$(basename "$p"); [ -s "$f.onnx" ] && [ -s "$f.onnx.json" ] && { echo "have $f"; continue; }
  curl -fL -o "$f.onnx" "$B/$p.onnx" && curl -fL -o "$f.onnx.json" "$B/$p.onnx.json" && echo "got $f"
done
