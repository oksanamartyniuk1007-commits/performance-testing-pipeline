pipeline {
    agent any

    parameters {
        booleanParam(name: 'RUN_JMETER', defaultValue: true, description: 'Run JMeter test')
        booleanParam(name: 'RUN_GATLING', defaultValue: false, description: 'Run Gatling test')
        booleanParam(name: 'RUN_LIGHTHOUSE', defaultValue: false, description: 'Run Lighthouse test')
        string(name: 'THREADS', defaultValue: '5', description: 'Number of concurrent users (3-5), used by both JMeter and Gatling')
        string(name: 'RAMPUP', defaultValue: '30', description: 'Ramp-up time in seconds (used by both JMeter and Gatling)')
        string(name: 'DURATION', defaultValue: '600', description: 'Test duration in seconds (600 = 10 min), used by both JMeter and Gatling')
        string(name: 'UI_LOOPS', defaultValue: '3', description: 'Lighthouse: number of script loops (3-10)')
        string(name: 'TARGET_URL', defaultValue: 'http://localhost', description: 'Application under test URL')
    }

    environment {
        JMETER_HOME  = '/opt/jmeter'
        MAVEN_HOME   = '/mnt/c/maven/apache-maven-3.9.16'
        REPORT_DIR   = "${env.WORKSPACE}/reports/${env.BUILD_NUMBER}"
    }

    stages {

        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/oksanamartyniuk1007-commits/performance-testing-pipeline.git'
            }
        }

        stage('Make Scripts Executable') {
            steps {
                sh 'chmod +x scripts/*.sh'
            }
        }

        stage('Validate Parameters') {
            steps {
                sh 'scripts/validate-params.sh'
            }
        }

        stage('Install Tools') {
            steps {
                sh 'scripts/install-tools.sh'
            }
        }

        stage('Prepare') {
            steps {
                sh "mkdir -p ${REPORT_DIR}/jmeter ${REPORT_DIR}/gatling ${REPORT_DIR}/lighthouse"
            }
        }

        stage('JMeter Test') {
            when { expression { return params.RUN_JMETER } }
            steps {
                sh 'scripts/run-jmeter.sh'
            }
        }

        stage('Gatling Test') {
            when { expression { return params.RUN_GATLING } }
            steps {
                sh 'scripts/run-gatling.sh'
            }
        }

        stage('Lighthouse Test') {
            when { expression { return params.RUN_LIGHTHOUSE } }
            steps {
                sh 'scripts/run-lighthouse.sh'
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: "reports/${env.BUILD_NUMBER}/**", allowEmptyArchive: true

            script {
                if (params.RUN_JMETER) {
                    publishHTML(target: [
                        reportDir: "reports/${env.BUILD_NUMBER}/jmeter/html",
                        reportFiles: 'index.html',
                        reportName: 'JMeter Report',
                        keepAll: true,
                        alwaysLinkToLastBuild: true
                    ])
                }
                if (params.RUN_GATLING) {
                    publishHTML(target: [
                        reportDir: "reports/${env.BUILD_NUMBER}/gatling",
                        reportFiles: 'index.html',
                        reportName: 'Gatling Report',
                        keepAll: true,
                        alwaysLinkToLastBuild: true,
                        allowMissing: true
                    ])
                }
                if (params.RUN_LIGHTHOUSE) {
                    publishHTML(target: [
                        reportDir: "reports/${env.BUILD_NUMBER}/lighthouse",
                        reportFiles: 'report_1.html',
                        reportName: 'Lighthouse Report',
                        keepAll: true,
                        alwaysLinkToLastBuild: true
                    ])
                }
            }
        }
    }
}
