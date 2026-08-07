#!/bin/bash
set -e

echo "=== Validating pipeline parameters ==="

if [ "$RUN_JMETER" != "true" ] && [ "$RUN_GATLING" != "true" ] && [ "$RUN_LIGHTHOUSE" != "true" ]; then
  echo "ERROR: At least one test (RUN_JMETER, RUN_GATLING, RUN_LIGHTHOUSE) must be enabled."
  exit 1
fi

if [ -z "$TARGET_URL" ]; then
  echo "ERROR: TARGET_URL must not be empty."
  exit 1
fi

if ! [[ "$THREADS" =~ ^[0-9]+$ ]]; then
  echo "ERROR: THREADS must be a number, got '$THREADS'."
  exit 1
fi

if ! [[ "$RAMPUP" =~ ^[0-9]+$ ]]; then
  echo "ERROR: RAMPUP must be a number, got '$RAMPUP'."
  exit 1
fi

if ! [[ "$DURATION" =~ ^[0-9]+$ ]]; then
  echo "ERROR: DURATION must be a number, got '$DURATION'."
  exit 1
fi

if [ "$RUN_LIGHTHOUSE" == "true" ] && ! [[ "$UI_LOOPS" =~ ^[0-9]+$ ]]; then
  echo "ERROR: UI_LOOPS must be a number, got '$UI_LOOPS'."
  exit 1
fi

echo "All parameters valid: THREADS=$THREADS RAMPUP=$RAMPUP DURATION=$DURATION TARGET_URL=$TARGET_URL UI_LOOPS=$UI_LOOPS"
