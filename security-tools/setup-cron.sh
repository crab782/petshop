#!/bin/bash

# =============================================================================
# 定时任务配置脚本
# 配置每周自动安全扫描的 Cron 任务
# =============================================================================

set -e

# 配置变量
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SCAN_SCRIPT="${SCRIPT_DIR}/security-scan.sh"
LOG_DIR="${SCRIPT_DIR}/logs"
CRON_USER="${USER:-$(whoami)}"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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

# 检查 Cron 是否安装
check_cron() {
    log_info "检查 Cron 服务..."
    
    if ! command -v crontab &> /dev/null; then
        log_error "Cron 未安装，请先安装 Cron"
        exit 1
    fi
    
    log_success "Cron 已安装"
}

# 检查 Cron 服务是否运行
check_cron_running() {
    log_info "检查 Cron 服务是否运行..."
    
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        if ! systemctl is-active --quiet cron; then
            log_warning "Cron 服务未运行，正在启动..."
            sudo systemctl start cron
            sudo systemctl enable cron
        fi
        log_success "Cron 服务运行正常"
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        if ! launchctl list | grep -q org.cron.cron; then
            log_warning "Cron 服务未运行，正在启动..."
            sudo launchctl load -w /Library/LaunchDaemons/org.cron.cron.plist
        fi
        log_success "Cron 服务运行正常"
    else
        log_warning "未知操作系统，请手动确保 Cron 服务运行"
    fi
}

# 创建 Cron 日志目录
create_log_dir() {
    log_info "创建日志目录..."
    mkdir -p "${LOG_DIR}"
    log_success "日志目录已创建：${LOG_DIR}"
}

# 备份现有 Cron 配置
backup_crontab() {
    log_info "备份现有 Cron 配置..."
    
    local backup_file="${HOME}/crontab-backup-$(date '+%Y%m%d-%H%M%S').txt"
    crontab -l > "${backup_file}" 2>/dev/null || echo "# Empty crontab" > "${backup_file}"
    
    log_success "Cron 配置已备份：${backup_file}"
}

# 添加扫描任务到 Cron
add_scan_task() {
    log_info "添加安全扫描任务到 Cron..."
    
    # Cron 表达式：每周一凌晨 2 点执行
    # 格式：分钟 小时 日期 月份 星期 命令
    local cron_entry="0 2 * * 1 ${SCAN_SCRIPT} >> ${LOG_DIR}/cron-scan.log 2>&1"
    
    # 检查是否已存在
    if crontab -l 2>/dev/null | grep -q "${SCAN_SCRIPT}"; then
        log_warning "安全扫描任务已存在"
        read -p "是否更新配置？(y/n): " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            return 0
        fi
        # 删除旧配置
        crontab -l 2>/dev/null | grep -v "${SCAN_SCRIPT}" | crontab -
    fi
    
    # 添加新配置
    (crontab -l 2>/dev/null | grep -v "${SCAN_SCRIPT}"; echo "${cron_entry}") | crontab -
    
    log_success "安全扫描任务已添加"
    log_info "Cron 表达式：0 2 * * 1 (每周一凌晨 2 点)"
}

# 添加额外的扫描任务（可选）
add_additional_tasks() {
    log_info "配置额外的扫描任务..."
    
    # 每日快速扫描（可选）
    # read -p "是否添加每日快速扫描任务（每天凌晨 3 点）？(y/n): " -n 1 -r
    # echo
    # if [[ $REPLY =~ ^[Yy]$ ]]; then
    #     local daily_entry="0 3 * * * ${SCAN_SCRIPT} --quick >> ${LOG_DIR}/cron-daily.log 2>&1"
    #     (crontab -l 2>/dev/null; echo "${daily_entry}") | crontab -
    #     log_success "每日快速扫描任务已添加"
    # fi
    
    # 每月深度扫描（可选）
    # read -p "是否添加每月深度扫描任务（每月 1 号凌晨 1 点）？(y/n): " -n 1 -r
    # echo
    # if [[ $REPLY =~ ^[Yy]$ ]]; then
    #     local monthly_entry="0 1 1 * * ${SCAN_SCRIPT} --deep >> ${LOG_DIR}/cron-monthly.log 2>&1"
    #     (crontab -l 2>/dev/null; echo "${monthly_entry}") | crontab -
    #     log_success "每月深度扫描任务已添加"
    # fi
}

# 显示当前 Cron 配置
show_crontab() {
    log_info "当前 Cron 配置:"
    echo ""
    crontab -l 2>/dev/null || echo "无 Cron 配置"
    echo ""
}

# 验证 Cron 配置
verify_cron() {
    log_info "验证 Cron 配置..."
    
    # 检查扫描脚本是否存在且可执行
    if [ ! -f "${SCAN_SCRIPT}" ]; then
        log_error "扫描脚本不存在：${SCAN_SCRIPT}"
        return 1
    fi
    
    if [ ! -x "${SCAN_SCRIPT}" ]; then
        log_info "设置扫描脚本可执行权限..."
        chmod +x "${SCAN_SCRIPT}"
    fi
    
    # 检查日志目录
    if [ ! -d "${LOG_DIR}" ]; then
        log_info "创建日志目录..."
        mkdir -p "${LOG_DIR}"
    fi
    
    log_success "Cron 配置验证通过"
}

# 测试 Cron 任务（可选）
test_cron_task() {
    log_info "测试 Cron 任务（可选）..."
    
    read -p "是否立即执行一次扫描测试？(y/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        log_info "执行测试扫描..."
        "${SCAN_SCRIPT}" --test
        log_success "测试扫描完成"
    fi
}

# 显示使用说明
show_usage() {
    echo ""
    echo "====================================================================="
    echo -e "${GREEN}定时任务配置完成!${NC}"
    echo "====================================================================="
    echo ""
    echo "已配置的扫描任务:"
    echo "  - 每周扫描：每周一凌晨 2 点执行完整安全扫描"
    echo ""
    echo "查看 Cron 任务:"
    echo "  crontab -l"
    echo ""
    echo "查看扫描日志:"
    echo "  tail -f ${LOG_DIR}/cron-scan.log"
    echo ""
    echo "手动执行扫描:"
    echo "  ${SCAN_SCRIPT}"
    echo ""
    echo "删除 Cron 任务:"
    echo "  crontab -e  # 编辑并删除对应行"
    echo ""
    echo "====================================================================="
    echo ""
}

# 主函数
main() {
    echo "====================================================================="
    echo "  宠物服务平台 - 定时任务配置脚本"
    echo "====================================================================="
    echo ""
    
    # 检查环境
    check_cron
    check_cron_running
    create_log_dir
    
    # 备份配置
    backup_crontab
    
    # 添加任务
    add_scan_task
    add_additional_tasks
    
    # 验证配置
    verify_cron
    
    # 显示配置
    show_crontab
    
    # 测试（可选）
    # test_cron_task
    
    # 显示使用说明
    show_usage
    
    log_success "定时任务配置完成"
}

# 执行主函数
main "$@"
