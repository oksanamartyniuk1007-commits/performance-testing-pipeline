#!/bin/bash
set -e

JMETER_BIN="${JMETER_HOME:-/opt/jmeter}/bin/jmeter"

"${JMETER_BIN}" -n -t jmeter/test-plan.jmx \
  -Jthreads="${THREADS}" -Jrampup="${RAMPUP}" -Jduration="${DURATION}" \
  -l "${REPORT_DIR}/jmeter/results.jtl" -e -o "${REPORT_DIR}/jmeter/html"
