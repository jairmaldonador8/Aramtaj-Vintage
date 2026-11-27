#!/usr/bin/env bash
# Usage: bash entregables/_shared/pdf.sh <file.html> <out.pdf>   (Chrome headless, brand fonts from Google Fonts)
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
IN=$(cygpath -m "$(realpath "$1")"); OUT=$(cygpath -w "$(realpath -m "$2")")
"$CH" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=10000 --print-to-pdf="$OUT" "file:///$IN" 2>&1 | grep -i "written"
