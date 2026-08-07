# Gatling Performance Test — Performance Testing Essentials

Gatling load test for the [Performance Testing Essentials](https://git.epam.com/epm-perf/performance-testing-essentials) application.

---

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 11+ |
| Maven | 3.8+ |
| Scala | 2.13.x (pulled by Maven) |
| Docker | (to run the target application) |

### Start the target application

```bash
git clone https://git.epam.com/epm-perf/performance-testing-essentials
cd performance-testing-essentials
docker-compose up -d
# Application available at http://localhost:8080
```

---

## Project Structure

```
gatling-performance-test/
├── pom.xml
└── src/test/
    ├── resources/
    │   ├── gatling.conf          # Gatling configuration
    │   └── logback-test.xml      # Logging configuration
    └── scala/
        ├── helpers/
        │   └── BaseHelpers.scala # All reusable constants, methods, HTTP config
        └── simulations/
            └── ShopSimulation.scala  # Main simulation class
```

---

## Load Model

| Step | Users | Action |
|------|-------|--------|
| 1 | 100% | Open application (home page) |
| 2 | 100% | Navigate to Tables tab |
| 3 | 100% | Open a table product card |
| 4 | 100% | Add the table to cart |
| 5 |  50% | Navigate to Chairs tab → open random chair → add to cart |
| 6 |  30% | Open cart → Place an order (fill all required fields) |

---

## Running the Test

### Default run (100 users, ramp over 10 seconds)

```bash
mvn gatling:test \
  -Dgatling.simulationClass=simulations.ShopSimulation
```

### Custom parameters

```bash
mvn gatling:test \
  -Dgatling.simulationClass=simulations.ShopSimulation \
  -DbaseUrl=http://localhost:8080 \
  -Dusers=100 \
  -DrampDuration=10 \
  -DthinkTimeMin=1 \
  -DthinkTimeMax=3
```

### Available `-D` parameters

| Parameter | Default | Description |
|-----------|---------|-------------|
| `baseUrl` | `http://localhost:8080` | Target application URL |
| `users` | `100` | Number of users to inject |
| `rampDuration` | `10` | Ramp-up duration in seconds |
| `thinkTimeMin` | `1` | Minimum pause between pages (seconds) |
| `thinkTimeMax` | `3` | Maximum pause between pages (seconds) |

---

## Report

After the test completes, the Gatling HTML report is generated in:

```
target/gatling/<simulation-name>-<timestamp>/index.html
```

Only the **final report** should be included when submitting the archive.

---

## Switching Injection Models

The simulation supports both **open** and **closed** injection models.

Open model is active by default. To switch to the closed model, comment out the
open-model `setUp` block and uncomment the closed-model `setUp` block in
`ShopSimulation.scala`.

| Model | Behaviour |
|-------|-----------|
| **Open** (`rampUsers`) | Gatling controls arrival rate; users enter independently |
| **Closed** (`rampConcurrentUsers`) | Gatling maintains a target level of concurrent users |
