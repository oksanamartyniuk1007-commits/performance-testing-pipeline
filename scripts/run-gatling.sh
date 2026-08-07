#!/bin/bash
set -e

MVN_BIN="${MAVEN_HOME:-/mnt/c/maven/apache-maven-3.9.16}/bin/mvn"

cd gatling/gatling-project

"${MVN_BIN}" gatling:test \
  -Dgatling.simulationClass=simulations.ShopSimulation \
  -DbaseUrl="${TARGET_URL}" \
  -Dusers="${THREADS}" \
  -DrampUp="${RAMPUP}" \
  -Dduration="${DURATION}" \
  -Dgatling.resultsFolder="${REPORT_DIR}/gatling"
