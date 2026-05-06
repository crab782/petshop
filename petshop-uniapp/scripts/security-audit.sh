#!/bin/bash

# 安全审计脚本
# 用于执行代码安全扫描、依赖漏洞扫描和安全报告生成

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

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

# 检查是否在项目根目录
check_project_root() {
    if [ ! -f "package.json" ]; then
        log_error "请在项目根目录执行此脚本"
        exit 1
    fi
}

# 检查 Node.js 和 npm
check_prerequisites() {
    log_info "检查环境依赖..."
    
    if ! command -v node &> /dev/null; then
        log_error "Node.js 未安装"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        log_error "npm 未安装"
        exit 1
    fi
    
    log_success "环境检查通过"
}

# 安装必要的工具
install_tools() {
    log_info "安装安全审计工具..."
    
    # 检查并安装 npm-audit-fix
    if ! npm list -g npm-audit-fix &> /dev/null; then
        log_info "安装 npm-audit-fix..."
        npm install -g npm-audit-fix
    fi
    
    # 检查并安装 snyk
    if ! command -v snyk &> /dev/null; then
        log_info "安装 Snyk..."
        npm install -g snyk
    fi
    
    # 检查并安装 lighthouse
    if ! npm list -g lighthouse &> /dev/null; then
        log_info "安装 Lighthouse..."
        npm install -g lighthouse
    fi
    
    log_success "工具安装完成"
}

# 依赖漏洞扫描 (npm audit)
npm_audit() {
    log_info "执行 npm 依赖漏洞扫描..."
    
    # 创建报告目录
    mkdir -p reports/security
    
    # 运行 npm audit
    if npm audit --audit-level=moderate > reports/security/npm-audit-report.txt 2>&1; then
        log_success "npm audit 完成，未发现严重漏洞"
    else
        log_warning "npm audit 发现漏洞，请查看报告"
    fi
    
    # 生成 JSON 报告
    npm audit --json > reports/security/npm-audit.json 2>&1 || true
    
    # 统计漏洞数量
    if [ -f "reports/security/npm-audit.json" ]; then
        HIGH_VULNS=$(cat reports/security/npm-audit.json | jq '.metadata.vulnerabilities.high // 0' 2>/dev/null || echo "0")
        CRITICAL_VULNS=$(cat reports/security/npm-audit.json | jq '.metadata.vulnerabilities.critical // 0' 2>/dev/null || echo "0")
        
        log_info "发现高危漏洞：$HIGH_VULNS, 严重漏洞：$CRITICAL_VULNS"
        
        if [ "$CRITICAL_VULNS" -gt 0 ]; then
            log_error "发现严重漏洞，请立即修复!"
        fi
    fi
}

# 使用 Snyk 进行深度扫描
snyk_scan() {
    log_info "使用 Snyk 进行安全扫描..."
    
    if command -v snyk &> /dev/null; then
        # 检查是否已认证
        if [ -z "$SNYK_TOKEN" ]; then
            log_warning "未设置 SNYK_TOKEN，跳过 Snyk 扫描"
            return
        fi
        
        # 运行 Snyk 测试
        if snyk test > reports/security/snyk-test-report.txt 2>&1; then
            log_success "Snyk 测试完成"
        else
            log_warning "Snyk 发现问题，请查看报告"
        fi
        
        # 运行 Snyk 监控
        snyk monitor --json > reports/security/snyk-monitor.json 2>&1 || true
    else
        log_warning "Snyk 未安装，跳过扫描"
    fi
}

# 代码安全扫描
code_security_scan() {
    log_info "执行代码安全扫描..."
    
    # 创建扫描报告
    cat > reports/security/code-security-report.txt << EOF
=====================================
代码安全扫描报告
=====================================
扫描时间：$(date)
扫描工具：自定义脚本
=====================================

EOF

    # 扫描敏感信息
    log_info "扫描敏感信息泄露..."
    
    SENSITIVE_PATTERNS=(
        "password\s*=\s*['\"][^'\"]+['\"]"
        "secret\s*=\s*['\"][^'\"]+['\"]"
        "api_key\s*=\s*['\"][^'\"]+['\"]"
        "apikey\s*=\s*['\"][^'\"]+['\"]"
        "token\s*=\s*['\"][^'\"]+['\"]"
        "private_key\s*=\s*['\"][^'\"]+['\"]"
        "AWS_SECRET"
        "PRIVATE_KEY"
    )
    
    FOUND_SENSITIVE=0
    
    for pattern in "${SENSITIVE_PATTERNS[@]}"; do
        if grep -r -i -n "$pattern" --include="*.ts" --include="*.js" --include="*.vue" --exclude-dir=node_modules --exclude-dir=.git . 2>/dev/null; then
            log_warning "发现可能的敏感信息：$pattern"
            FOUND_SENSITIVE=1
        fi
    done
    
    if [ $FOUND_SENSITIVE -eq 0 ]; then
        log_success "未发现明显的敏感信息泄露"
    fi
    
    # 扫描 SQL 注入风险
    log_info "扫描 SQL 注入风险..."
    
    if grep -r -n "execute.*\+" --include="*.ts" --include="*.js" --exclude-dir=node_modules --exclude-dir=.git . 2>/dev/null | head -20; then
        log_warning "发现可能的 SQL 执行语句，请检查是否存在注入风险"
    else
        log_success "未发现明显的 SQL 注入风险"
    fi
    
    # 扫描 XSS 风险
    log_info "扫描 XSS 风险..."
    
    XSS_PATTERNS=(
        "innerHTML\s*="
        "v-html\s*="
        "dangerouslySetInnerHTML"
        "eval\s*\("
        "Function\s*\("
    )
    
    FOUND_XSS=0
    
    for pattern in "${XSS_PATTERNS[@]}"; do
        if grep -r -n "$pattern" --include="*.ts" --include="*.js" --include="*.vue" --exclude-dir=node_modules --exclude-dir=.git . 2>/dev/null | head -10; then
            log_warning "发现可能的 XSS 风险：$pattern"
            FOUND_XSS=1
        fi
    done
    
    if [ $FOUND_XSS -eq 0 ]; then
        log_success "未发现明显的 XSS 风险"
    fi
    
    # 扫描硬编码 URL
    log_info "扫描硬编码 URL..."
    
    if grep -r -n "http://[^[:space:]]*" --include="*.ts" --include="*.js" --exclude-dir=node_modules --exclude-dir=.git . 2>/dev/null | grep -v "localhost" | grep -v "127.0.0.1" | head -20; then
        log_warning "发现硬编码的 HTTP URL，请检查是否应使用 HTTPS"
    else
        log_success "未发现硬编码的 HTTP URL"
    fi
    
    # 扫描 console.log (生产环境不应该有)
    log_info "扫描 console.log 语句..."
    
    CONSOLE_COUNT=$(grep -r -n "console\.log" --include="*.ts" --include="*.js" --exclude-dir=node_modules --exclude-dir=.git . 2>/dev/null | wc -l)
    
    if [ "$CONSOLE_COUNT" -gt 0 ]; then
        log_warning "发现 $CONSOLE_COUNT 个 console.log 语句，生产环境应该移除"
    else
        log_success "未发现 console.log 语句"
    fi
}

# 依赖许可证检查
check_licenses() {
    log_info "检查依赖许可证..."
    
    if command -v license-checker &> /dev/null; then
        license-checker --summary > reports/security/license-report.txt 2>&1
        log_success "许可证检查完成"
    else
        log_warning "license-checker 未安装，跳过许可证检查"
        log_info "安装命令：npm install -g license-checker"
    fi
}

# 生成安全审计报告
generate_security_report() {
    log_info "生成安全审计报告..."
    
    cat > reports/security/security-audit-summary.md << EOF
# 安全审计报告

**项目名称**: 宠物服务平台 (Petshop)  
**扫描时间**: $(date)  
**扫描工具**: npm audit, Snyk, 自定义脚本

## 执行摘要

### 漏洞统计
EOF

    # 添加 npm audit 结果
    if [ -f "reports/security/npm-audit.json" ]; then
        cat >> reports/security/security-audit-summary.md << EOF

#### npm audit 结果

\`\`\`json
$(cat reports/security/npm-audit.json | jq '.metadata // {}' 2>/dev/null || echo '{}')
\`\`\`

EOF
    fi
    
    # 添加代码扫描结果
    cat >> reports/security/security-audit-summary.md << EOF

### 代码安全扫描

#### 敏感信息检查
$(if [ $FOUND_SENSITIVE -eq 0 ]; then echo "✅ 未发现敏感信息泄露"; else echo "❌ 发现敏感信息，请检查报告"; fi)

#### SQL 注入风险
$(if ! grep -r -n "execute.*\+" --include="*.ts" --include="*.js" --exclude-dir=node_modules --exclude-dir=.git . 2>/dev/null | head -1 > /dev/null; then echo "✅ 未发现明显 SQL 注入风险"; else echo "❌ 发现潜在 SQL 注入风险，请检查报告"; fi)

#### XSS 风险
$(if [ $FOUND_XSS -eq 0 ]; then echo "✅ 未发现明显 XSS 风险"; else echo "❌ 发现潜在 XSS 风险，请检查报告"; fi)

#### console.log 检查
$(if [ "$CONSOLE_COUNT" -eq 0 ]; then echo "✅ 未发现 console.log 语句"; else echo "⚠️ 发现 $CONSOLE_COUNT 个 console.log 语句"; fi)

## 详细报告

- [npm audit 报告](./npm-audit-report.txt)
- [npm audit JSON](./npm-audit.json)
- [Snyk 测试报告](./snyk-test-report.txt)
- [代码安全报告](./code-security-report.txt)

## 建议

1. 定期更新依赖包
2. 修复所有高危和严重漏洞
3. 移除生产环境中的 console.log
4. 使用环境变量管理敏感信息
5. 实施代码审查流程

## 下一步

1. 修复所有严重和高危漏洞
2. 审查代码扫描发现的问题
3. 更新过时的依赖包
4. 配置自动化安全扫描

EOF

    log_success "安全审计报告已生成：reports/security/security-audit-summary.md"
}

# 清理函数
cleanup() {
    log_info "清理临时文件..."
    # 清理逻辑可以在这里添加
}

# 主函数
main() {
    echo "====================================="
    echo "     安全审计工具"
    echo "====================================="
    echo ""
    
    # 检查项目根目录
    check_project_root
    
    # 检查环境
    check_prerequisites
    
    # 创建报告目录
    mkdir -p reports/security
    
    # 安装工具 (可选)
    if [ "$1" == "--install-tools" ]; then
        install_tools
    fi
    
    # 执行安全扫描
    log_info "开始安全审计..."
    
    # 1. npm audit
    npm_audit
    
    # 2. Snyk 扫描 (如果有 token)
    snyk_scan
    
    # 3. 代码安全扫描
    code_security_scan
    
    # 4. 许可证检查
    check_licenses
    
    # 5. 生成报告
    generate_security_report
    
    echo ""
    echo "====================================="
    log_success "安全审计完成!"
    echo "====================================="
    echo ""
    log_info "报告位置：reports/security/"
    log_info "查看摘要报告：cat reports/security/security-audit-summary.md"
}

# 清理陷阱
trap cleanup EXIT

# 执行主函数
main "$@"
