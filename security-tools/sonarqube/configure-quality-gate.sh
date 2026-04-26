#!/bin/bash

# =============================================================================
# SonarQube 质量门禁配置脚本
# 通过 API 配置质量门禁条件
# =============================================================================

set -e

# 配置变量
SONAR_HOST="${SONAR_HOST:-localhost}"
SONAR_PORT="${SONAR_PORT:-9000}"
SONAR_TOKEN="${SONAR_TOKEN:-admin}"
PROJECT_KEY="petshop"
QUALITY_GATE_NAME="Petshop Quality Gate"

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

log_info "开始配置 SonarQube 质量门禁"
log_info "SonarQube 主机：${SONAR_HOST}:${SONAR_PORT}"

# 1. 创建质量门禁
log_info "步骤 1: 创建质量门禁..."

create_response=$(curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create" \
    -u "${SONAR_TOKEN}:" \
    -d "name=${QUALITY_GATE_NAME}")

gate_id=$(echo "${create_response}" | grep -o '"id":[0-9]*' | cut -d':' -f2)

if [ -n "${gate_id}" ]; then
    log_success "质量门禁创建成功，ID: ${gate_id}"
else
    log_warning "质量门禁可能已存在，尝试获取现有质量门禁..."
    gate_id=$(curl -s "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/show?name=${QUALITY_GATE_NAME}" \
        -u "${SONAR_TOKEN}:" | grep -o '"id":[0-9]*' | cut -d':' -f2)
    
    if [ -n "${gate_id}" ]; then
        log_success "找到现有质量门禁，ID: ${gate_id}"
    else
        log_error "无法创建或找到质量门禁"
        exit 1
    fi
fi

# 2. 配置质量门禁条件
log_info "步骤 2: 配置质量门禁条件..."

# 条件 1: 新代码的漏洞数为 0
log_info "  - 配置条件：新漏洞数 = 0"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=new_violations" \
    -d "op=EQ" \
    -d "warning=0"

# 条件 2: 新代码的 Bug 数为 0
log_info "  - 配置条件：新 Bug 数 = 0"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=new_bugs" \
    -d "op=EQ" \
    -d "warning=0"

# 条件 3: 新代码的代码异味数为 0
log_info "  - 配置条件：新代码异味数 = 0"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=new_code_smells" \
    -d "op=EQ" \
    -d "warning=0"

# 条件 4: 代码覆盖率 > 80%
log_info "  - 配置条件：代码覆盖率 > 80%"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=coverage" \
    -d "op=LT" \
    -d "warning=80"

# 条件 5: 重复代码率 < 3%
log_info "  - 配置条件：重复代码率 < 3%"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=duplicated_lines_density" \
    -d "op=GT" \
    -d "warning=3"

# 条件 6: 安全评级为 A
log_info "  - 配置条件：安全评级 = A"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=security_rating" \
    -d "op=GT" \
    -d "warning=A"

# 条件 7: 可靠性评级为 A
log_info "  - 配置条件：可靠性评级 = A"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=reliability_rating" \
    -d "op=GT" \
    -d "warning=A"

# 条件 8: 可维护性评级为 A 以上
log_info "  - 配置条件：可维护性评级 >= A"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=sqale_rating" \
    -d "op=GT" \
    -d "warning=A"

# 条件 9: 新代码的安全热点审查率为 100%
log_info "  - 配置条件：安全热点审查率 = 100%"
curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/create_condition" \
    -u "${SONAR_TOKEN}:" \
    -d "gateId=${gate_id}" \
    -d "metricKey=security_reviewed_on_new_code" \
    -d "op=LT" \
    -d "warning=100"

log_success "质量门禁条件配置完成"

# 3. 将质量门禁设置为默认
log_info "步骤 3: 设置为默认质量门禁..."

curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/set_as_default" \
    -u "${SONAR_TOKEN}:" \
    -d "gateName=${QUALITY_GATE_NAME}"

log_success "已设置为默认质量门禁"

# 4. 将质量门禁关联到项目
log_info "步骤 4: 关联到项目..."

curl -s -X POST \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/select" \
    -u "${SONAR_TOKEN}:" \
    -d "gateName=${QUALITY_GATE_NAME}" \
    -d "projectKey=${PROJECT_KEY}"

log_success "质量门禁已关联到项目：${PROJECT_KEY}"

# 5. 显示质量门禁信息
log_info "步骤 5: 获取质量门禁信息..."

gate_info=$(curl -s \
    "http://${SONAR_HOST}:${SONAR_PORT}/api/qualitygates/show?name=${QUALITY_GATE_NAME}" \
    -u "${SONAR_TOKEN}:")

echo ""
echo "====================================================================="
echo -e "${GREEN}质量门禁配置完成!${NC}"
echo "====================================================================="
echo "质量门禁名称：${QUALITY_GATE_NAME}"
echo "质量门禁 ID: ${gate_id}"
echo "关联项目：${PROJECT_KEY}"
echo ""
echo "访问地址：http://${SONAR_HOST}:${SONAR_PORT}/quality_gates/show?id=${gate_id}"
echo "====================================================================="

log_success "配置完成"
