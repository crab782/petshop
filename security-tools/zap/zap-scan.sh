#!/bin/bash

# =============================================================================
# OWASP ZAP 自动化扫描脚本
# 使用 ZAP API 执行主动和被动扫描
# =============================================================================

set -e

# 配置变量
ZAP_HOST="${ZAP_HOST:-localhost}"
ZAP_PORT="${ZAP_PORT:-8080}"
ZAP_API_KEY="${ZAP_API_KEY:-}"
TARGET_URL="${TARGET_URL:-http://localhost:5173}"
REPORT_DIR="${REPORT_DIR:-./reports}"
SCAN_POLICY_FILE="${SCAN_POLICY_FILE:-./zap-policy.conf}"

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

log_info "开始 OWASP ZAP 安全扫描"
log_info "目标 URL: ${TARGET_URL}"
log_info "ZAP 主机：${ZAP_HOST}:${ZAP_PORT}"

# 1. 启动爬虫 (Spider)
log_info "步骤 1: 启动爬虫..."

if [ -n "${ZAP_API_KEY}" ]; then
    spider_response=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/spider/action/scan/?url=${TARGET_URL}&apiKey=${ZAP_API_KEY}")
else
    spider_response=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/spider/action/scan/?url=${TARGET_URL}")
fi

spider_id=$(echo "${spider_response}" | grep -o '"scan":"[^"]*"' | cut -d'"' -f4)
log_info "爬虫任务 ID: ${spider_id}"

# 等待爬虫完成
while true; do
    if [ -n "${ZAP_API_KEY}" ]; then
        status=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/spider/view/status/?scanId=${spider_id}&apiKey=${ZAP_API_KEY}" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
    else
        status=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/spider/view/status/?scanId=${spider_id}" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
    fi
    
    echo -ne "\\r爬虫进度：${status}%..."
    
    if [ "${status}" = "100" ]; then
        log_success "爬虫完成"
        break
    fi
    
    sleep 5
done

# 2. 被动扫描（自动进行，等待一段时间）
log_info "步骤 2: 等待被动扫描..."
sleep 30

# 3. 主动扫描 (Active Scan)
log_info "步骤 3: 启动主动扫描..."

if [ -n "${ZAP_API_KEY}" ]; then
    ascan_response=$(curl -s -X POST "http://${ZAP_HOST}:${ZAP_PORT}/JSON/ascan/action/scan/?url=${TARGET_URL}&scanPolicyName=Petshop%20Security%20Scan&apiKey=${ZAP_API_KEY}")
else
    ascan_response=$(curl -s -X POST "http://${ZAP_HOST}:${ZAP_PORT}/JSON/ascan/action/scan/?url=${TARGET_URL}&scanPolicyName=Petshop%20Security%20Scan")
fi

ascan_id=$(echo "${ascan_response}" | grep -o '"scan":"[^"]*"' | cut -d'"' -f4)
log_info "主动扫描任务 ID: ${ascan_id}"

# 等待主动扫描完成
while true; do
    if [ -n "${ZAP_API_KEY}" ]; then
        status=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/ascan/view/status/?scanId=${ascan_id}&apiKey=${ZAP_API_KEY}" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
    else
        status=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/ascan/view/status/?scanId=${ascan_id}" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
    fi
    
    echo -ne "\\r主动扫描进度：${status}%..."
    
    if [ "${status}" = "100" ]; then
        log_success "主动扫描完成"
        break
    fi
    
    sleep 10
done

# 4. 生成报告
log_info "步骤 4: 生成扫描报告..."

TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
REPORT_FILE="${REPORT_DIR}/zap-report-${TIMESTAMP}.html"

if [ -n "${ZAP_API_KEY}" ]; then
    curl -s "http://${ZAP_HOST}:${ZAP_PORT}/OTHER/core/other/htmlreport/?apikey=${ZAP_API_KEY}" > "${REPORT_FILE}"
else
    curl -s "http://${ZAP_HOST}:${ZAP_PORT}/OTHER/core/other/htmlreport/" > "${REPORT_FILE}"
fi

log_success "报告已生成：${REPORT_FILE}"

# 5. 获取警报统计
log_info "步骤 5: 获取警报统计..."

if [ -n "${ZAP_API_KEY}" ]; then
    high=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/core/view/number_of_alerts/?riskCode=3&apiKey=${ZAP_API_KEY}" | grep -o '"numberOfAlerts":[0-9]*' | cut -d':' -f2)
    medium=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/core/view/number_of_alerts/?riskCode=2&apiKey=${ZAP_API_KEY}" | grep -o '"numberOfAlerts":[0-9]*' | cut -d':' -f2)
    low=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/core/view/number_of_alerts/?riskCode=1&apiKey=${ZAP_API_KEY}" | grep -o '"numberOfAlerts":[0-9]*' | cut -d':' -f2)
else
    high=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/core/view/number_of_alerts/?riskCode=3" | grep -o '"numberOfAlerts":[0-9]*' | cut -d':' -f2)
    medium=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/core/view/number_of_alerts/?riskCode=2" | grep -o '"numberOfAlerts":[0-9]*' | cut -d':' -f2)
    low=$(curl -s "http://${ZAP_HOST}:${ZAP_PORT}/JSON/core/view/number_of_alerts/?riskCode=1" | grep -o '"numberOfAlerts":[0-9]*' | cut -d':' -f2)
fi

echo ""
echo "====================================================================="
echo -e "${BLUE}扫描结果统计:${NC}"
echo "  高危漏洞：${high:-0}"
echo "  中危漏洞：${medium:-0}"
echo "  低危漏洞：${low:-0}"
echo "====================================================================="

# 6. 检查漏洞阈值
if [ "${high:-0}" -gt 0 ]; then
    log_error "发现高危漏洞！请立处理"
    exit 1
elif [ "${medium:-0}" -gt 5 ]; then
    log_warning "中危漏洞超过阈值，需要修复"
    exit 0
else
    log_success "扫描完成，漏洞数量在可接受范围内"
    exit 0
fi
