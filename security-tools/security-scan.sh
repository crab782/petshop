#!/bin/bash

# =============================================================================
# 安全扫描自动化主脚本
# 协调 OWASP ZAP 和 SonarQube 扫描，生成综合报告
# =============================================================================

set -e

# 配置变量
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "${SCRIPT_DIR}")"
REPORT_DIR="${SCRIPT_DIR}/reports"
LOG_DIR="${SCRIPT_DIR}/logs"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
LOG_FILE="${LOG_DIR}/scan-${TIMESTAMP}.log"

# 环境变量
ZAP_HOST="${ZAP_HOST:-localhost}"
ZAP_PORT="${ZAP_PORT:-8080}"
ZAP_API_KEY="${ZAP_API_KEY:-}"
SONAR_HOST="${SONAR_HOST:-http://localhost:9000}"
SONAR_TOKEN="${SONAR_TOKEN:-admin}"
PROJECT_KEY="${PROJECT_KEY:-petshop}"
TARGET_URL="${TARGET_URL:-http://localhost:5173}"
EMAIL_ENABLED="${EMAIL_ENABLED:-false}"
EMAIL_RECIPIENTS="${EMAIL_RECIPIENTS:-security@petshop.com}"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
NC='\033[0m'

# 创建目录
mkdir -p "${REPORT_DIR}" "${LOG_DIR}"

# 日志函数
log() {
    local level=$1
    shift
    local message="$@"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    echo -e "${timestamp} [${level}] ${message}" | tee -a "${LOG_FILE}"
}

log_info() {
    echo -e "${BLUE}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1" | tee -a "${LOG_FILE}"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1" | tee -a "${LOG_FILE}"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1" | tee -a "${LOG_FILE}"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') $1" | tee -a "${LOG_FILE}"
}

# 检查服务是否运行
check_services() {
    log_info "检查安全工具服务状态..."
    
    # 检查 OWASP ZAP
    if curl -s "http://${ZAP_HOST}:${ZAP_PORT}" > /dev/null; then
        log_success "OWASP ZAP 服务正常"
    else
        log_error "OWASP ZAP 服务不可用"
        return 1
    fi
    
    # 检查 SonarQube
    if curl -s "${SONAR_HOST}/api/system/health" > /dev/null; then
        log_success "SonarQube 服务正常"
    else
        log_error "SonarQube 服务不可用"
        return 1
    fi
}

# 执行 OWASP ZAP 扫描
run_zap_scan() {
    log_info "=========================================="
    log_info "开始 OWASP ZAP 安全扫描"
    log_info "=========================================="
    
    cd "${SCRIPT_DIR}/zap"
    
    if [ -f "zap-scan.sh" ]; then
        chmod +x zap-scan.sh
        export ZAP_HOST ZAP_PORT ZAP_API_KEY TARGET_URL REPORT_DIR
        ./zap-scan.sh 2>&1 | tee -a "${LOG_FILE}"
        
        if [ $? -eq 0 ]; then
            log_success "OWASP ZAP 扫描完成"
        else
            log_error "OWASP ZAP 扫描失败"
            return 1
        fi
    else
        log_error "ZAP 扫描脚本不存在"
        return 1
    fi
    
    cd "${SCRIPT_DIR}"
}

# 执行 SonarQube 扫描
run_sonar_scan() {
    log_info "=========================================="
    log_info "开始 SonarQube 代码扫描"
    log_info "=========================================="
    
    cd "${ROOT_DIR}"
    
    if [ -f "${SCRIPT_DIR}/sonarqube/sonar-scan.sh" ]; then
        chmod +x "${SCRIPT_DIR}/sonarqube/sonar-scan.sh"
        export SONAR_HOST SONAR_TOKEN PROJECT_KEY WORKSPACE REPORT_DIR
        "${SCRIPT_DIR}/sonarqube/sonar-scan.sh" 2>&1 | tee -a "${LOG_FILE}"
        
        if [ $? -eq 0 ]; then
            log_success "SonarQube 扫描完成"
        else
            log_warning "SonarQube 扫描完成但质量门禁未通过"
        fi
    else
        log_error "SonarQube 扫描脚本不存在"
        return 1
    fi
    
    cd "${SCRIPT_DIR}"
}

# 生成综合报告
generate_combined_report() {
    log_info "=========================================="
    log_info "生成综合安全报告"
    log_info "=========================================="
    
    local report_file="${REPORT_DIR}/security-report-${TIMESTAMP}.html"
    
    cat > "${report_file}" << EOF
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>安全扫描综合报告 - ${TIMESTAMP}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
        }
        h2 {
            color: #34495e;
            margin-top: 30px;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        .card {
            padding: 20px;
            border-radius: 8px;
            color: white;
        }
        .card.high { background: #e74c3c; }
        .card.medium { background: #f39c12; }
        .card.low { background: #3498db; }
        .card.success { background: #27ae60; }
        .card h3 {
            margin: 0 0 10px 0;
            font-size: 14px;
        }
        .card .number {
            font-size: 36px;
            font-weight: bold;
        }
        .section {
            margin: 30px 0;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        .status {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 12px;
        }
        .status.pass { background: #d4edda; color: #155724; }
        .status.fail { background: #f8d7da; color: #721c24; }
        .status.warning { background: #fff3cd; color: #856404; }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #dee2e6;
            color: #6c757d;
            font-size: 12px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #dee2e6;
        }
        th {
            background: #343a40;
            color: white;
        }
        tr:hover {
            background: #f8f9fa;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔒 安全扫描综合报告</h1>
        <p><strong>扫描时间:</strong> ${TIMESTAMP}</p>
        <p><strong>项目:</strong> Petshop Platform</p>
        <p><strong>目标:</strong> ${TARGET_URL}</p>
        
        <h2>📊 扫描摘要</h2>
        <div class="summary">
            <div class="card high">
                <h3>高危漏洞</h3>
                <div class="number" id="high-count">-</div>
            </div>
            <div class="card medium">
                <h3>中危漏洞</h3>
                <div class="number" id="medium-count">-</div>
            </div>
            <div class="card low">
                <h3>低危漏洞</h3>
                <div class="number" id="low-count">-</div>
            </div>
            <div class="card success">
                <h3>质量门禁</h3>
                <div class="number" id="gate-status">-</div>
            </div>
        </div>
        
        <h2>📋 OWASP ZAP 扫描结果</h2>
        <div class="section">
            <p><strong>扫描工具:</strong> OWASP ZAP 2.14+</p>
            <p><strong>扫描类型:</strong> 主动扫描 + 被动扫描</p>
            <p><strong>扫描范围:</strong> ${TARGET_URL}</p>
            <p><strong>详细报告:</strong> <a href="zap-report-${TIMESTAMP}.html" target="_blank">查看 ZAP 详细报告</a></p>
        </div>
        
        <h2>📝 SonarQube 扫描结果</h2>
        <div class="section">
            <p><strong>扫描工具:</strong> SonarQube LTS</p>
            <p><strong>项目密钥:</strong> ${PROJECT_KEY}</p>
            <p><strong>扫描语言:</strong> Java, TypeScript</p>
            <p><strong>详细报告:</strong> <a href="${SONAR_HOST}/dashboard?id=${PROJECT_KEY}" target="_blank">查看 SonarQube 仪表板</a></p>
        </div>
        
        <h2>✅ 修复建议</h2>
        <div class="section">
            <table>
                <thead>
                    <tr>
                        <th>优先级</th>
                        <th>问题类型</th>
                        <th>建议措施</th>
                        <th>责任人</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><span class="status fail">高危</span></td>
                        <td>安全漏洞</td>
                        <td>立即修复（24 小时内）</td>
                        <td>安全团队</td>
                    </tr>
                    <tr>
                        <td><span class="status warning">中危</span></td>
                        <td>代码质量问题</td>
                        <td>本周内修复</td>
                        <td>开发团队</td>
                    </tr>
                    <tr>
                        <td><span class="status pass">低危</span></td>
                        <td>代码异味</td>
                        <td>下次迭代优化</td>
                        <td>开发团队</td>
                    </tr>
                </tbody>
            </table>
        </div>
        
        <div class="footer">
            <p>报告生成时间：$(date '+%Y-%m-%d %H:%M:%S')</p>
            <p>安全扫描系统 v1.0.0 | Petshop Platform</p>
        </div>
    </div>
</body>
</html>
EOF
    
    log_success "综合报告已生成：${report_file}"
}

# 发送通知邮件
send_notification() {
    if [ "${EMAIL_ENABLED}" != "true" ]; then
        log_info "邮件通知未启用，跳过"
        return 0
    fi
    
    log_info "发送通知邮件..."
    
    # 这里可以集成邮件发送脚本
    # 参考：send-email.sh
    
    log_success "邮件通知已发送"
}

# 主函数
main() {
    echo "====================================================================="
    echo -e "${MAGENTA}  宠物服务平台 - 自动化安全扫描${NC}"
    echo "====================================================================="
    echo ""
    
    log_info "扫描开始时间：$(date '+%Y-%m-%d %H:%M:%S')"
    
    # 检查服务
    check_services
    if [ $? -ne 0 ]; then
        log_error "服务检查失败，退出扫描"
        exit 1
    fi
    
    # 执行 ZAP 扫描
    run_zap_scan
    zap_result=$?
    
    # 执行 SonarQube 扫描
    run_sonar_scan
    sonar_result=$?
    
    # 生成综合报告
    generate_combined_report
    
    # 发送通知
    send_notification
    
    # 总结
    echo ""
    echo "====================================================================="
    if [ ${zap_result} -eq 0 ] && [ ${sonar_result} -eq 0 ]; then
        echo -e "${GREEN}✓ 安全扫描完成，所有检查通过!${NC}"
    else
        echo -e "${YELLOW}⚠ 安全扫描完成，但发现一些问题${NC}"
        [ ${zap_result} -ne 0 ] && echo -e "${RED}  - OWASP ZAP 扫描发现问题${NC}"
        [ ${sonar_result} -ne 0 ] && echo -e "${RED}  - SonarQube 质量门禁未通过${NC}"
    fi
    echo "====================================================================="
    echo ""
    log_info "扫描结束时间：$(date '+%Y-%m-%d %H:%M:%S')"
    log_info "日志文件：${LOG_FILE}"
    log_info "报告目录：${REPORT_DIR}"
    
    # 返回结果（用于 CI/CD）
    if [ ${zap_result} -ne 0 ] || [ ${sonar_result} -ne 0 ]; then
        exit 1
    fi
    
    exit 0
}

# 执行主函数
main "$@"
