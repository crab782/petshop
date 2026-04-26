#!/bin/bash

# =============================================================================
# 一键扫描所有站点脚本
# 使用 OWASP ZAP 扫描宠物服务平台的所有端点
# =============================================================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 配置
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPORT_DIR="${SCRIPT_DIR}/reports"
DATE=$(date +%Y%m%d_%H%M%S)
ZAP_URL="http://localhost:8090"

# 目标站点
declare -A TARGETS=(
    ["用户端"]="http://localhost:5173"
    ["商家端"]="http://localhost:5173/merchant"
    ["平台端"]="http://localhost:5173/admin"
    ["后端 API"]="http://localhost:8080/v3/api-docs"
)

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 创建报告目录
mkdir -p "${REPORT_DIR}"

# 检查 OWASP ZAP 是否运行
check_zap() {
    log_info "检查 OWASP ZAP 服务..."
    
    if ! curl -s "${ZAP_URL}" > /dev/null; then
        log_error "OWASP ZAP 未运行，请先启动服务"
        echo "运行：docker compose -p petshop-security up -d"
        exit 1
    fi
    
    log_success "OWASP ZAP 服务正常"
}

# 扫描单个站点
scan_site() {
    local name=$1
    local url=$2
    local report_file="${REPORT_DIR}/zap_${name// /_}_${DATE}.html"
    
    log_info "开始扫描 $name: $url"
    
    docker run -t --rm \
        -v "${REPORT_DIR}:/zap/wrk/:rw" \
        owasp/zap2docker-stable zap-baseline.py \
        -t "${url}" \
        -r "zap_${name// /_}_${DATE}.html" \
        -a
    
    log_success "$name 扫描完成，报告：${report_file}"
}

# 扫描 API
scan_api() {
    local name=$1
    local url=$2
    local report_file="${REPORT_DIR}/zap_api_${DATE}.html"
    
    log_info "开始扫描 $name: $url"
    
    docker run -t --rm \
        -v "${REPORT_DIR}:/zap/wrk/:rw" \
        owasp/zap2docker-stable zap-api-scan.py \
        -t "${url}" \
        -f openapi \
        -r "zap_api_${DATE}.html"
    
    log_success "$name 扫描完成，报告：${report_file}"
}

# 生成汇总报告
generate_summary() {
    local summary_file="${REPORT_DIR}/summary_${DATE}.md"
    
    log_info "生成汇总报告..."
    
    cat > "${summary_file}" << EOF
# OWASP ZAP 扫描汇总报告

**扫描时间**: $(date '+%Y-%m-%d %H:%M:%S')

## 扫描目标

| 站点名称 | 目标 URL | 报告文件 |
|---------|---------|---------|
EOF

    for name in "${!TARGETS[@]}"; do
        local url=${TARGETS[$name]}
        local report_name="zap_${name// /_}_${DATE}.html"
        if [[ "$name" == "后端 API" ]]; then
            report_name="zap_api_${DATE}.html"
        fi
        echo "| $name | $url | ${report_name} |" >> "${summary_file}"
    done
    
    cat >> "${summary_file}" << EOF

## 扫描说明

- 使用 OWASP ZAP 基线扫描
- API 扫描使用 OpenAPI 规范
- 所有报告已保存到 \`reports/\` 目录

## 下一步

1. 查看各个站点的扫描报告
2. 修复发现的安全问题
3. 重新扫描验证修复效果

---
*报告由 deploy-security-tools.sh 自动生成*
EOF
    
    log_success "汇总报告已生成：${summary_file}"
}

# 主函数
main() {
    echo "====================================================================="
    echo "  宠物服务平台 - OWASP ZAP 安全扫描"
    echo "====================================================================="
    echo ""
    
    # 检查 ZAP
    check_zap
    
    # 扫描所有站点
    for name in "${!TARGETS[@]}"; do
        local url=${TARGETS[$name]}
        
        if [[ "$name" == "后端 API" ]]; then
            scan_api "$name" "$url"
        else
            scan_site "$name" "$url"
        fi
        
        echo ""
    done
    
    # 生成汇总报告
    generate_summary
    
    echo ""
    echo "====================================================================="
    echo -e "${GREEN}所有扫描完成!${NC}"
    echo "====================================================================="
    echo ""
    echo "报告已保存到：${REPORT_DIR}"
    echo ""
    echo -e "${YELLOW}查看报告:${NC}"
    echo "  cd ${REPORT_DIR}"
    echo "  open summary_${DATE}.md  # macOS"
    echo "  xdg-open summary_${DATE}.md  # Linux"
    echo "  start summary_${DATE}.md  # Windows"
    echo ""
}

# 执行主函数
main "$@"
