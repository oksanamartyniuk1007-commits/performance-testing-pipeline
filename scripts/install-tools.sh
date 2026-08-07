#!/bin/bash
set -e

echo "=== Checking required tools on the agent ==="

if [ ! -x "/opt/jmeter/bin/jmeter" ]; then
  echo "JMeter not found. Installing..."
  wget -q https://dlcdn.apache.org/jmeter/binaries/apache-jmeter-5.6.3.tgz -O /tmp/jmeter.tgz
  sudo mkdir -p /opt
  sudo tar -xzf /tmp/jmeter.tgz -C /tmp
  sudo mv /tmp/apache-jmeter-5.6.3 /opt/jmeter
  rm -f /tmp/jmeter.tgz
  echo "JMeter installed."
else
  echo "JMeter already present, skipping."
fi

if ! command -v node >/dev/null 2>&1; then
  echo "ERROR: Node.js is not installed on this agent. Install Node.js 20+ first."
  exit 1
else
  echo "Node.js found: $(node -v)"
fi

if ! command -v mvn >/dev/null 2>&1 && [ ! -x "${MAVEN_HOME}/bin/mvn" ]; then
  echo "ERROR: Maven is not installed on this agent. Install Maven first."
  exit 1
else
  echo "Maven found."
fi

if [ ! -d "lighthouse/node_modules" ]; then
  echo "Installing Lighthouse npm dependencies..."
  (cd lighthouse && npm install)
else
  echo "Lighthouse dependencies already installed, skipping."
fi

echo "=== Tool check complete ==="
