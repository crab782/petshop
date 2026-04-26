// Jenkinsfile for Petshop Platform - CI/CD Pipeline
// 宠物服务平台持续集成/持续部署流水线

pipeline {
    agent any

    tools {
        maven 'Maven 3.9.0'
        jdk 'JDK 17'
        nodejs 'Node 18'
    }

    environment {
        DOCKER_REGISTRY = 'registry.pet-service.com'
        DOCKER_IMAGE_BACKEND = "${DOCKER_REGISTRY}/petshop-backend"
        DOCKER_IMAGE_FRONTEND = "${DOCKER_REGISTRY}/petshop-frontend"
        SONAR_HOST_URL = 'http://sonarqube.pet-service.com:9000'
        SONAR_TOKEN = credentials('sonarqube-token')
        DB_HOST = 'db.pet-service.com'
        DB_NAME = 'petshop_prod'
        DB_USER = credentials('db-username')
        DB_PASSWORD = credentials('db-password')
        REDIS_HOST = 'redis.pet-service.com'
        REDIS_PORT = '6379'
        REDIS_PASSWORD = credentials('redis-password')
    }

    parameters {
        choice(
            name: 'DEPLOY_ENV',
            choices: ['dev', 'test', 'prod'],
            description: '选择部署环境'
        )
        booleanParam(
            name: 'SKIP_TESTS',
            defaultValue: false,
            description: '是否跳过测试'
        )
        booleanParam(
            name: 'BUILD_DOCKER',
            defaultValue: true,
            description: '是否构建 Docker 镜像'
        )
        string(
            name: 'VERSION',
            defaultValue: 'latest',
            description: '构建版本号'
        )
    }

    options {
        timestamps()
        timeout(time: 1, unit: 'HOURS')
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '10'))
    }

    stages {
        stage('Checkout') {
            steps {
                echo "📦 拉取代码..."
                checkout scm
                script {
                    env.GIT_COMMIT_SHORT = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
                    env.BUILD_VERSION = params.VERSION == 'latest' ? "${env.BUILD_NUMBER}-${env.GIT_COMMIT_SHORT}" : params.VERSION
                    echo "构建版本：${env.BUILD_VERSION}"
                }
            }
        }

        stage('Code Quality') {
            when {
                expression { return params.DEPLOY_ENV == 'prod' }
            }
            parallel {
                stage('SonarQube Analysis') {
                    steps {
                        echo "🔍 执行 SonarQube 代码质量分析..."
                        withSonarQubeEnv('SonarQube') {
                            sh '''
                                mvn clean compile sonar:sonar \
                                    -Dsonar.projectKey=petshop-backend \
                                    -Dsonar.host.url=${SONAR_HOST_URL} \
                                    -Dsonar.login=${SONAR_TOKEN} \
                                    -Dsonar.sources=src/main/java \
                                    -Dsonar.java.binaries=target/classes
                            '''
                        }
                    }
                }

                stage('Code Review') {
                    steps {
                        echo "📝 执行代码审查..."
                        sh '''
                            mvn checkstyle:check \
                                -Dcheckstyle.failOnViolation=false \
                                -Dcheckstyle.logViolationsToConsole=true
                        '''
                    }
                }
            }
        }

        stage('Backend Build') {
            parallel {
                stage('Compile') {
                    steps {
                        echo "🔨 编译后端代码..."
                        dir('src') {
                            sh '''
                                mvn clean compile -DskipTests
                            '''
                        }
                    }
                }

                stage('Unit Test') {
                    when {
                        expression { return !params.SKIP_TESTS }
                    }
                    steps {
                        echo "🧪 执行单元测试..."
                        dir('src') {
                            sh '''
                                mvn test
                            '''
                        }
                        junit allowEmptyResults: true, testResults: '**/target/surefire-reports/*.xml'
                    }
                }

                stage('Package') {
                    steps {
                        echo "📦 打包后端应用..."
                        dir('src') {
                            sh '''
                                mvn package -DskipTests -Dmaven.test.skip=true
                            '''
                        }
                        archiveArtifacts artifacts: '**/target/*.jar', fingerprint: true
                    }
                }
            }
        }

        stage('Frontend Build') {
            when {
                expression { return params.DEPLOY_ENV in ['test', 'prod'] }
            }
            steps {
                echo "🎨 构建前端应用..."
                dir('petshop-vue') {
                    sh '''
                        npm ci
                        npm run type-check
                        npm run lint
                        npm run build
                    '''
                }
                archiveArtifacts artifacts: 'petshop-vue/dist/**/*', fingerprint: true
            }
        }

        stage('Integration Test') {
            when {
                allOf {
                    expression { return !params.SKIP_TESTS }
                    expression { return params.DEPLOY_ENV == 'test' }
                }
            }
            steps {
                echo "🔗 执行集成测试..."
                dir('petshop-vue') {
                    sh '''
                        npm run test:e2e
                    '''
                }
            }
        }

        stage('Docker Build') {
            when {
                expression { return params.BUILD_DOCKER }
            }
            parallel {
                stage('Build Backend Image') {
                    steps {
                        echo "🐳 构建后端 Docker 镜像..."
                        script {
                            docker.build("${env.DOCKER_IMAGE_BACKEND}:${env.BUILD_VERSION}", "-f Dockerfile.backend .")
                        }
                    }
                }

                stage('Build Frontend Image') {
                    when {
                        expression { return params.DEPLOY_ENV in ['test', 'prod'] }
                    }
                    steps {
                        echo "🐳 构建前端 Docker 镜像..."
                        script {
                            docker.build("${env.DOCKER_IMAGE_FRONTEND}:${env.BUILD_VERSION}", "-f Dockerfile.frontend .")
                        }
                    }
                }
            }
        }

        stage('Docker Push') {
            when {
                allOf {
                    expression { return params.BUILD_DOCKER }
                    expression { return params.DEPLOY_ENV in ['test', 'prod'] }
                }
            }
            steps {
                echo "📤 推送 Docker 镜像到仓库..."
                script {
                    docker.withRegistry("https://${env.DOCKER_REGISTRY}", 'docker-registry-credentials') {
                        docker.image("${env.DOCKER_IMAGE_BACKEND}:${env.BUILD_VERSION}").push()
                        if (params.DEPLOY_ENV in ['test', 'prod']) {
                            docker.image("${env.DOCKER_IMAGE_FRONTEND}:${env.BUILD_VERSION}").push()
                        }
                        // 如果是 prod 环境，同时推送 latest 标签
                        if (params.DEPLOY_ENV == 'prod') {
                            docker.image("${env.DOCKER_IMAGE_BACKEND}:${env.BUILD_VERSION}").push('latest')
                            docker.image("${env.DOCKER_IMAGE_FRONTEND}:${env.BUILD_VERSION}").push('latest')
                        }
                    }
                }
            }
        }

        stage('Deploy') {
            when {
                expression { return params.DEPLOY_ENV in ['test', 'prod'] }
            }
            steps {
                echo "🚀 部署到${params.DEPLOY_ENV}环境..."
                script {
                    if (params.DEPLOY_ENV == 'test') {
                        deployToTest()
                    } else if (params.DEPLOY_ENV == 'prod') {
                        deployToProd()
                    }
                }
            }
        }

        stage('Health Check') {
            when {
                expression { return params.DEPLOY_ENV in ['test', 'prod'] }
            }
            steps {
                echo "🏥 执行健康检查..."
                script {
                    def maxRetries = 10
                    def retryCount = 0
                    def healthCheckPassed = false

                    while (retryCount < maxRetries && !healthCheckPassed) {
                        try {
                            def response = sh(
                                script: "curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/api/health",
                                returnStdout: true
                            ).trim()

                            if (response == '200') {
                                healthCheckPassed = true
                                echo "✅ 健康检查通过！"
                            } else {
                                throw new Exception("健康检查返回状态码：${response}")
                            }
                        } catch (Exception e) {
                            retryCount++
                            echo "⚠️ 健康检查失败，第${retryCount}次重试... ${e.message}"
                            sleep(10)
                        }
                    }

                    if (!healthCheckPassed) {
                        error("健康检查失败，已重试${maxRetries}次")
                    }
                }
            }
        }

        stage('Smoke Test') {
            when {
                expression { return params.DEPLOY_ENV == 'prod' }
            }
            steps {
                echo "🔥 执行冒烟测试..."
                script {
                    sh '''
                        # 核心 API 测试
                        curl -f http://localhost:8080/api/home/index || exit 1
                        curl -f http://localhost:8080/api/user/profile || exit 1
                        curl -f http://localhost:8080/api/merchant/list || exit 1
                        
                        # 前端页面测试
                        curl -f http://localhost:80/ || exit 1
                        curl -f http://localhost:80/user-home || exit 1
                        curl -f http://localhost:80/merchant-home || exit 1
                        
                        echo "✅ 冒烟测试通过！"
                    '''
                }
            }
        }
    }

    post {
        always {
            echo "📊 生成构建报告..."
            cleanWs()
        }

        success {
            echo "✅ 构建成功！版本：${env.BUILD_VERSION}"
            script {
                if (params.DEPLOY_ENV == 'prod') {
                    sendNotification('SUCCESS', '生产环境部署成功')
                }
            }
        }

        failure {
            echo "❌ 构建失败！"
            script {
                if (params.DEPLOY_ENV == 'prod') {
                    sendNotification('FAILURE', '生产环境部署失败')
                }
            }
        }

        unstable {
            echo "⚠️ 构建不稳定，测试未通过"
        }
    }
}

// 部署到测试环境
def deployToTest() {
    echo "部署到测试环境..."
    sh '''
        # 使用 SSH 部署到测试服务器
        sshpass -p "${TEST_SERVER_PASSWORD}" scp -o StrictHostKeyChecking=no \
            src/target/*.jar \
            ${TEST_SERVER_USER}@${TEST_SERVER_HOST}:/opt/petshop/test/
        
        sshpass -p "${TEST_SERVER_PASSWORD}" ssh -o StrictHostKeyChecking=no \
            ${TEST_SERVER_USER}@${TEST_SERVER_HOST} \
            "cd /opt/petshop/test && ./deploy.sh ${BUILD_VERSION}"
    '''
}

// 部署到生产环境（灰度发布）
def deployToProd() {
    echo "部署到生产环境（灰度发布）..."
    stages {
        stage('Gray 10%') {
            steps {
                sh '''
                    # 灰度 10% 流量
                    ./deploy.ps1 prod --gray-scale 10 --version ${BUILD_VERSION}
                '''
            }
        }

        stage('Wait & Monitor') {
            steps {
                echo "观察 30 分钟..."
                sleep(time: 30, unit: 'MINUTES')
            }
        }

        stage('Gray 30%') {
            steps {
                sh '''
                    # 灰度 30% 流量
                    ./deploy.ps1 prod --gray-scale 30 --version ${BUILD_VERSION}
                '''
            }
        }

        stage('Wait & Monitor') {
            steps {
                echo "观察 30 分钟..."
                sleep(time: 30, unit: 'MINUTES')
            }
        }

        stage('Gray 50%') {
            steps {
                sh '''
                    # 灰度 50% 流量
                    ./deploy.ps1 prod --gray-scale 50 --version ${BUILD_VERSION}
                '''
            }
        }

        stage('Wait & Monitor') {
            steps {
                echo "观察 30 分钟..."
                sleep(time: 30, unit: 'MINUTES')
            }
        }

        stage('Full Release') {
            steps {
                sh '''
                    # 全量发布
                    ./deploy.ps1 prod --gray-scale 100 --version ${BUILD_VERSION}
                '''
            }
        }
    }
}

// 发送通知
def sendNotification(String status, String message) {
    echo "发送通知：${status} - ${message}"
    
    // 邮件通知
    emailext (
        subject: "${status} - Petshop ${params.DEPLOY_ENV}环境部署 ${status == 'SUCCESS' ? '成功' : '失败'}",
        body: """
            <h2>Petshop 平台部署通知</h2>
            <p><strong>环境:</strong> ${params.DEPLOY_ENV}</p>
            <p><strong>版本:</strong> ${env.BUILD_VERSION}</p>
            <p><strong>状态:</strong> ${message}</p>
            <p><strong>构建 URL:</strong> <a href="${BUILD_URL}">${BUILD_URL}</a></p>
            <p><strong>时间:</strong> ${new Date()}</p>
        """,
        to: 'dev-team@pet-service.com',
        recipientProviders: [[$class: 'DevelopersRecipientProvider']]
    )
    
    // 钉钉/企业微信通知（可选）
    // webhookNotification(status, message)
}
