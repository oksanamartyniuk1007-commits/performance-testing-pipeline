#!/bin/bash
set -e

cd lighthouse

for i in $(seq 1 "${UI_LOOPS}"); do
  node lighthouse-script-v13.4.1.js
  cp lighthouse-flow-report-v13.4.1.html "${REPORT_DIR}/lighthouse/report_${i}.html"
done
