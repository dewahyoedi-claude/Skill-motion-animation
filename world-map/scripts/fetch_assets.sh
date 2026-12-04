#!/usr/bin/env bash
# Download the NASA Blue Marble source image (public domain, NASA Earth Observatory) and build the textures.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets
URL="https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/december/world.topo.bathy.200412.3x21600x10800.jpg"
[ -f assets/bm21600.jpg ] || curl -fSL --retry 4 -o assets/bm21600.jpg "$URL"
python3 scripts/prepare_textures.py
