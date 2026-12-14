set -eu
cd /workspace/Web-game
npm ci --no-fund --no-audit
python3 -c 'import numpy, PIL, playwright' || python3 -m pip install numpy==2.3.5 Pillow==13.0.0 playwright==1.62.0
command -v chromium
npm run assets
npm test
npm run build
