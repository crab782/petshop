#!/bin/bash

# =============================================================================
# SonarQube Scanner 执行脚本
# 执行代码扫描并上传结果到 SonarQube
# =============================================================================

set -e

# 配置变量
SONAR_HOST="${SONAR_HOST:-http://localhost:9000}"
SONAR_TOKEN="${SONAR_TOKEN:-admin}"
PROJECT_KEY="${PROJECT_KEY:-petshop}"
PROJECT_NAME="${PROJECT_NAME:-Petshop Platform}"
PROJECT_VERSION="${PROJECT_VERSION:-1.0.0}"
WORKSPACE="${WORKSPACE:-$(pwd)}"
REPORT_DIR="${REPORT_DIR:-./reports}"
SONAR_SCANNER_VERSION="${SONAR_SCANNER_VERSION:-5.0.1.3006}"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1"
}

# 创建报告目录
mkdir -p "${REPORT_DIR}"

log_info "开始 SonarQube 代码扫描"
log_info "项目：${PROJECT_NAME} (${PROJECT_KEY})"
log_info "版本：${PROJECT_VERSION}"
log_info "SonarQube: ${SONAR_HOST}"

# 1. 检查并安装 SonarQube Scanner
check_scanner() {
    log_info "检查 SonarQube Scanner..."
    
    if command -v sonar-scanner &> /dev/null; then
        log_success "SonarQube Scanner 已安装"
        return 0
    fi
    
    log_warning "SonarQube Scanner 未安装，正在安装..."
    
    # 下载并安装 SonarQube Scanner
    SCANNER_DIR="${HOME}/.sonar/sonar-scanner-${SONAR_SCANNER_VERSION}"
    
    if [ ! -d "${SCANNER_DIR}" ]; then
        mkdir -p "${HOME}/.sonar"
        cd "${HOME}/.sonar"
        
        # 根据操作系统下载对应版本
        if [[ "$OSTYPE" == "linux-gnu"* ]]; then
            DOWNLOAD_URL="https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-${SONAR_SCANNER_VERSION}-linux.zip"
        elif [[ "$OSTYPE" == "darwin"* ]]; then
            DOWNLOAD_URL="https://binaries.sonarsource.com/Distribution/sonar-scanner-cli/sonar-scanner-cli-${SONAR_SCANNER_VERSION}-macos.zip"
        else
            log_error "不支持的操作系统"
            exit 1
        fi
        
        curl -L -o sonar-scanner.zip "${DOWNLOAD_URL}"
        unzip -q sonar-scanner.zip
        rm sonar-scanner.zip
    fi
    
    # 添加到 PATH
    export PATH="${SCANNER_DIR}/bin:${PATH}"
    
    log_success "SonarQube Scanner 安装完成"
}

# 2. 编译项目（如需要）
compile_project() {
    log_info "编译项目..."
    
    # 如果是 Maven 项目
    if [ -f "pom.xml" ]; then
        log_info "检测到 Maven 项目，执行编译..."
        mvn clean compile -DskipTests
        log_success "Maven 编译完成"
    # 如果是 Gradle 项目
    elif [ -f "build.gradle" ]; then
        log_info "检测到 Gradle 项目，执行编译..."
        gradle clean compileJava -x test
        log_success "Gradle 编译完成"
    # 如果是 npm 项目
    elif [ -f "package.json" ]; then
        log_info "检测到 npm 项目，执行构建..."
        npm run build
        log_success "npm 构建完成"
    else
        log_warning "未检测到项目构建文件，跳过编译"
    fi
}

# 3. 执行后端扫描
scan_backend() {
    log_info "步骤 3: 扫描后端代码 (Java)..."
    
    if [ ! -f "pom.xml" ] && [ ! -f "build.gradle" ]; then
        log_warning "未找到后端项目文件，跳过后端扫描"
        return 0
    fi
    
    # 使用 Maven 插件扫描
    if [ -f "pom.xml" ]; then
        mvn sonar:sonar \
            -Dsonar.host.url="${SONAR_HOST}" \
            -Dsonar.token="${SONAR_TOKEN}" \
            -Dsonar.projectKey="${PROJECT_KEY}-backend" \
            -Dsonar.projectName="${PROJECT_NAME} - Backend" \
            -Dsonar.projectVersion="${PROJECT_VERSION}" \
            -Dsonar.sources=src/main/java \
            -Dsonar.java.binaries=target/classes \
            -Dsonar.tests=src/test/java \
            -Dsonar.coverage.jacoco.xmlReportPaths=target/site/jacoco/jacoco.xml \
            -Dsonar.sourceEncoding=UTF-8
    fi
    
    log_success "后端代码扫描完成"
}

# 4. 执行前端扫描
scan_frontend() {
    log_info "步骤 4: 扫描前端代码 (TypeScript/Vue)..."
    
    if [ ! -d "petshop-vue" ] || [ ! -f "petshop-vue/package.json" ]; then
        log_warning "未找到前端项目目录，跳过前端扫描"
        return 0
    fi
    
    cd petshop-vue
    
    # 安装依赖（如需要）
    if [ ! -d "node_modules" ]; then
        log_info "安装前端依赖..."
        npm install
    fi
    
    # 执行测试并生成覆盖率报告
    log_info "执行前端测试..."
    npm run test -- --coverage || true
    
    # 使用 sonar-scanner 扫描
    sonar-scanner \
        -Dsonar.host.url="${SONAR_HOST}" \
        -Dsonar.token="${SONAR_TOKEN}" \
        -Dsonar.projectKey="${PROJECT_KEY}-frontend" \
        -Dsonar.projectName="${PROJECT_NAME} - Frontend" \
        -Dsonar.projectVersion="${PROJECT_VERSION}" \
        -Dsonar.sources=src \
        -Dsonar.tests=tests \
        -Dsonar.javascript.lcov.reportPaths=coverage/lcov.info \
        -Dsonar.sourceEncoding=UTF-8 \
        -Dsonar.exclusions=**/node_modules/**,**/dist/**,**/coverage/**
    
    cd ..
    
    log_success "前端代码扫描完成"
}

# 5. 检查质量门禁
check_quality_gate() {
    log_info "步骤 5: 检查质量门禁..."
    
    # 等待分析完成
    sleep 30
    
    # 获取质量门禁状态
    gate_status=$(curl -s \
        "${SONAR_HOST}/api/qualitygates/project_status?projectKey=${PROJECT_KEY}" \
        -u "${SONAR_TOKEN}:" | grep -o '"status":"[^"]*"' | head -1 | cut -d'"' -f4)
    
    if [ "${gate_status}" = "OK" ]; then
        log_success "质量门禁检查通过"
        return 0
    elif [ "${gate_status}" = "WARN" ]; then
        log_warning "质量门禁警告，但不影响构建"
        return 0
    else
        log_error "质量门禁检查失败：${gate_status}"
        return 1
    fi
}

# 6. 生成报告
generate_report() {
    log_info "步骤 6: 生成扫描报告..."
    
    TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
    REPORT_FILE="${REPORT_DIR}/sonar-report-${TIMESTAMP}.json"
    
    # 获取项目概览
    curl -s \
        "${SONAR_HOST}/api/measures/component?component=${PROJECT_KEY}&metricKeys=ncloc,violations,bugs,vulnerabilities,code_smells,coverage,duplicated_lines_density" \
        -u "${SONAR_TOKEN}:" > "${REPORT_FILE}"
    
    log_success "报告已生成：${REPORT_FILE}"
    
    # 显示概览
    echo ""
    echo "====================================================================="
    echo -e "${BLUE}代码质量概览:${NC}"
    cat "${REPORT_FILE}" | grep -o '"value":[^,}]*' | head -10
    echo "====================================================================="
}

# 主函数
main() {
    echo "====================================================================="
    echo "  宠物服务平台 - SonarQube 代码扫描"
    echo "====================================================================="
    echo ""
    
    # 检查 Scanner
    check_scanner
    
    # 编译项目
    compile_project
    
    # 扫描后端
    scan_backend
    
    # 扫描前端
    scan_frontend
    
    # 检查质量门禁
    check_quality_gate
    gate_result=$?
    
    # 生成报告
    generate_report
    
    echo ""
    echo "====================================================================="
    if [ ${gate_result} -eq 0 ]; then
        echo -e "${GREEN}代码扫描完成，质量门禁通过!${NC}"
    else
        echo -e "${RED}代码扫描完成，但质量门禁未通过!${NC}"
    fi
    echo "====================================================================="
    echo ""
    echo "查看详情：${SONAR_HOST}/dashboard?id=${PROJECT_KEY}"
    echo ""
    
    exit ${gate_result}
}

# 执行主函数
main "$@"
