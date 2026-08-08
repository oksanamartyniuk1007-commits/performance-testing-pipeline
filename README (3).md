# Performance Testing Pipeline — JMeter, Gatling, Lighthouse

An automated Jenkins pipeline for running performance tests (JMeter, Gatling, Lighthouse) with HTML reports published as build artifacts. Test scripts, tool provisioning, and pipeline orchestration are fully decoupled and version-controlled.

## Goal

Automate the execution of performance tests for the **Performance Testing Essentials** training application, with the ability to select which tests to run and publish results as HTML reports directly in Jenkins — in a reproducible way, without relying on manually pre-placed files or tools on the agent.

\---

## Repository Structure

```
performance-testing-pipeline/
├── Jenkinsfile
├── README.md
├── .gitignore
├── scripts/
│   ├── validate-params.sh     # fails the build early if required parameters are missing/invalid
│   ├── install-tools.sh       # idempotently provisions JMeter, verifies Node/Maven, installs npm deps
│   ├── run-jmeter.sh
│   ├── run-gatling.sh
│   └── run-lighthouse.sh
├── jmeter/
│   ├── test-plan.jmx
│   └── csv/
│       └── order-data.csv
├── gatling/
│   └── gatling-project/
│       ├── pom.xml
│       └── src/test/scala/
│           ├── helpers/BaseHelpers.scala
│           └── simulations/ShopSimulation.scala
└── lighthouse/
    ├── lighthouse-script-v13.4.1.js
    ├── package.json
    └── package-lock.json
```

Everything the pipeline needs (test plans, simulation code, execution scripts) lives in this repository. The Jenkins agent starts with nothing pre-installed except Jenkins itself, Java, and network access — the pipeline checks out the code and provisions its own tools on every run.

\---

## Prerequisites

### Agent environment

* Linux or WSL2 (verified on Ubuntu 22.04 via WSL2)
* Java 21 (required for Jenkins 2.568+)
* The **Performance Testing Essentials** application deployed and reachable at `http://localhost`
* Node.js 20+ and Maven pre-installed on the agent (verified, not auto-installed, by `install-tools.sh`)

### Required Jenkins Plugins

* **HTML Publisher Plugin** — publishes HTML reports as build artifacts
* **Pipeline** (built-in)
* **Git** (built-in)

\---

## Pipeline Description

### Build Parameters

|Parameter|Default|Description|
|-|-|-|
|`RUN\\\_JMETER`|true|Run the JMeter test|
|`RUN\\\_GATLING`|false|Run the Gatling test|
|`RUN\\\_LIGHTHOUSE`|false|Run the Lighthouse test|
|`THREADS`|5|Number of concurrent users (3–5), shared by JMeter and Gatling|
|`RAMPUP`|30|Ramp-up time in seconds, shared by JMeter and Gatling|
|`DURATION`|600|Total test duration in seconds (600 = 10 min), shared by JMeter and Gatling|
|`UI\\\_LOOPS`|3|Lighthouse: number of scenario loops (3–10)|
|`TARGET\\\_URL`|`http://localhost`|URL of the application under test|

`THREADS`, `RAMPUP`, and `DURATION` are shared across JMeter and Gatling on purpose — see the "Load model consistency" note below.

### Pipeline Stages

1. **Checkout** — clones this repository into the Jenkins workspace; no test files or scripts exist on the agent before this step runs
2. **Make Scripts Executable** — `chmod +x scripts/\\\*.sh`
3. **Validate Parameters** — runs `scripts/validate-params.sh`; fails fast with a clear error if no test is selected, `TARGET\\\_URL` is empty, or any numeric parameter is missing/invalid
4. **Install Tools** — runs `scripts/install-tools.sh`; installs JMeter if not already present on the agent, verifies Node.js and Maven are available, installs Lighthouse's npm dependencies if missing
5. **Prepare** — creates the report directories for the current build
6. **JMeter Test** — runs `scripts/run-jmeter.sh`; generates an HTML dashboard
7. **Gatling Test** — runs `scripts/run-gatling.sh`; compiles and runs the Scala simulation via Maven
8. **Lighthouse Test** — runs `scripts/run-lighthouse.sh`; loops the User Flow script, generating an HTML report on each iteration
9. **Post Actions** — archives all artifacts (`.jtl`, `.html`) and publishes HTML reports via `publishHTML` (three separate tabs: JMeter Report, Gatling Report, Lighthouse Report)

Each `scripts/run-\\\*.sh` file is a standalone, executable script — it can be run directly on a checked-out copy of the repo without Jenkins, using the same code that Jenkins itself executes. The Jenkinsfile only orchestrates *which* scripts run and *when*; it contains no test-execution logic of its own.

\---

## Load Model Consistency (JMeter vs. Gatling)

Both engines now simulate the same load model:

* **Ramp-up** (`RAMPUP` seconds): virtual users/threads are started gradually during this window.
* **Duration** (`DURATION` seconds): once started, each user continuously repeats the full user flow (Home → Tables → Add to Cart → Chairs → Cart) for the remainder of the test.

JMeter achieves this natively through its Thread Group (`ramp\\\_time` + `duration` + an infinite Loop Controller). Gatling's scenario is wrapped in `.during(duration.seconds) { ... }`, with user injection handled separately via `rampUsers(users).during(rampUp.seconds)` — mirroring JMeter's behavior exactly. Without this, Gatling's default open-injection model would only run the flow once per user, producing far fewer requests than JMeter for the same test duration.

\---

## How to Run

1. Open Jenkins → **performance-tests** job
2. Click **Build with Parameters**
3. Select the tests to run and adjust load parameters if needed
4. Click **Build**
5. Once finished, reports are available:

   * Under the build's **Artifacts** section (raw files: `.jtl`, HTML)
   * In the build's side menu — separate **JMeter Report**, **Gatling Report**, **Lighthouse Report** tabs

\---

## Technical Notes \& Troubleshooting

### CSP (Content Security Policy) for HTML Reports

By default, Jenkins blocks JavaScript execution in HTML reports shown via `publishHTML` (which caused empty graphs in the JMeter dashboard). Fixed via the Script Console:

```groovy
System.setProperty("hudson.model.DirectoryBrowserSupport.CSP", "")
```

### Headless Mode for Lighthouse

Puppeteer runs in headless mode (`headless: 'new'`) with the flags `--no-sandbox --disable-setuid-sandbox --disable-dev-shm-usage`, required to run without a graphical environment (Jenkins agent, CI).

### Real Application Structure (WordPress/WooCommerce)

The application is built on WordPress with custom AJAX cart logic (`POST /wp-admin/admin-ajax.php`, `action=ic\\\_add\\\_to\\\_cart`) rather than a REST API. The Gatling scenario is adapted accordingly:

* Product IDs are extracted by parsing the `product-{ID}` HTML class from the `/tables` and `/chairs` pages
* Adding to cart is a form-encoded POST request with the fields `action`, `add\\\_cart\\\_data`, `cart\\\_widget`, `cart\\\_container`

### Agent File Permissions

Jenkins runs under the system user `jenkins`. If the workspace directory was ever manually seeded outside of a Jenkins checkout, ownership/permission mismatches can cause `AccessDeniedException` on temp-directory creation. Since tests are now checked out fresh by the `Checkout` stage into the Jenkins-owned workspace, this class of problem does not occur.

