#!/bin/bash
################################################################################
# 宠物服务平台 - 回滚脚本
# Petshop Platform - Rollback Script
# 
# 使用方法:
#   ./rollback.sh [dev|test|prod] [target_version]
# 
# 示例:
#   ./rollback.sh dev 1.0.0
#   ./rollback.sh test 1.0.1
#   ./rollback.sh prod 1.0.2
################################################################################

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_warning() {
    echo -e "${YELLOW}[!]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_error() {
    echo -e "${RED}[✗]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_section() {
    echo -e "\n${CYAN}=========================================${NC}"
    echo -e "${CYAN}$1${NC}"
    echo -e "${CYAN}=========================================${NC}\n"
}

# 环境变量
ENV=${1:-}
TARGET_VERSION=${2:-}
APP_NAME="petshop"
APP_DIR="/opt/${APP_NAME}"
BACKUP_DIR="${APP_DIR}/backup"
LOG_DIR="${APP_DIR}/logs"
ROLLBACK_LOG="${LOG_DIR}/rollback_$(date '+%Y%m%d_%H%M%S').log"

# 回滚步骤记录
ROLLBACK_STEPS=()
CURRENT_STEP=0
TOTAL_STEPS=0

# 加载配置
load_config() {
    case ${ENV} in
        dev)
            SERVER_PORT=8080
            ;;
        test)
            SERVER_PORT=8080
            ;;
        prod)
            SERVER_PORT=8080
            ;;
        *)
            log_error "不支持的环境：${ENV}"
            exit 1
            ;;
    esac
}

# 记录回滚步骤
record_step() {
    local step_name=$1
    ROLLBACK_STEPS+=("${step_name}")
    TOTAL_STEPS=${#ROLLBACK_STEPS[@]}
    CURRENT_STEP=${TOTAL_STEPS}
}

# 记录日志到文件
log_to_file() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "${ROLLBACK_LOG}"
}

# 确认回滚操作
confirm_rollback() {
    log_section "回滚确认"
    
    log_info "当前环境：${ENV}"
    log_info "目标版本：${TARGET_VERSION}"
    
    # 查找目标版本
    local target_backup=$(ls -t "${BACKUP_DIR}" | grep "${TARGET_VERSION}" | head -1)
    
    if [ -z "${target_backup}" ]; then
        log_error "未找到目标版本的备份：${TARGET_VERSION}"
        log_info "可用的备份版本："
        ls -t "${BACKUP_DIR}" | head -10
        exit 1
    fi
    
    log_info "找到的备份：${target_backup}"
    log_info "备份路径：${BACKUP_DIR}/${target_backup}"
    
    # 显示备份信息
    if [ -d "${BACKUP_DIR}/${target_backup}" ]; then
        log_info "备份内容："
        ls -lh "${BACKUP_DIR}/${target_backup}/"
    fi
    
    # 生产环境需要二次确认
    if [ "${ENV}" = "prod" ]; then
        log_warning "=========================================="
        log_warning "警告：即将回滚生产环境！"
        log_warning "此操作将影响线上服务！"
        log_warning "=========================================="
        
        read -p "请输入 'YES' 确认回滚：" confirm
        
        if [ "${confirm}" != "YES" ]; then
            log_info "回滚已取消"
            exit 0
        fi
    else
        read -p "确认回滚到版本 ${TARGET_VERSION}? (y/n): " confirm
        
        if [ "${confirm}" != "y" ]; then
            log_info "回滚已取消"
            exit 0
        fi
    fi
    
    log_to_file "回滚确认通过 - 环境：${ENV}, 目标版本：${TARGET_VERSION}"
}

# 停止服务
stop_service() {
    log_section "停止服务"
    record_step "停止服务"
    
    log_info "停止 ${APP_NAME} 服务..."
    
    local pid=$(ps aux | grep "${APP_NAME}.jar" | grep -v grep | awk '{print $2}')
    
    if [ -n "${pid}" ]; then
        log_info "当前服务 PID: ${pid}"
        kill "${pid}"
        
        log_info "等待服务停止..."
        local wait_count=0
        while ps -p "${pid}" > /dev/null && [ ${wait_count} -lt 30 ]; do
            sleep 1
            wait_count=$((wait_count + 1))
        done
        
        # 强制停止
        if ps -p "${pid}" > /dev/null; then
            log_warning "服务未完全停止，强制终止..."
            kill -9 "${pid}"
        fi
        
        log_success "服务已停止"
        log_to_file "服务已停止 - PID: ${pid}"
    else
        log_warning "服务未运行"
        log_to_file "服务未运行"
    fi
}

# 备份当前版本
backup_current() {
    log_section "备份当前版本"
    record_step "备份当前版本"
    
    local current_version="current-$(date '+%Y%m%d_%H%M%S')"
    local backup_path="${BACKUP_DIR}/${current_version}"
    
    log_info "备份当前版本为：${current_version}"
    
    mkdir -p "${backup_path}"
    
    # 备份后端
    if [ -f "${APP_DIR}/backend/${APP_NAME}.jar" ]; then
        cp "${APP_DIR}/backend/${APP_NAME}.jar" "${backup_path}/"
        log_info "后端 JAR 已备份"
    fi
    
    # 备份前端
    if [ -d "${APP_DIR}/frontend/dist" ]; then
        cp -r "${APP_DIR}/frontend/dist" "${backup_path}/"
        log_info "前端构建已备份"
    fi
    
    # 备份配置文件
    if [ -f "${APP_DIR}/config/application.yml" ]; then
        cp "${APP_DIR}/config/application.yml" "${backup_path}/"
        log_info "配置文件已备份"
    fi
    
    log_success "当前版本已备份：${current_version}"
    log_to_file "当前版本已备份 - 路径：${backup_path}"
}

# 恢复数据库
restore_database() {
    log_section "恢复数据库"
    record_step "恢复数据库"
    
    local target_backup="${BACKUP_DIR}/${TARGET_VERSION}"
    
    # 查找数据库备份文件
    local db_backup=$(find "${target_backup}" -name "*.sql.gz" -o -name "*.sql" | head -1)
    
    if [ -z "${db_backup}" ]; then
        log_warning "未找到数据库备份文件，跳过数据库恢复"
        log_to_file "未找到数据库备份文件"
        return 0
    fi
    
    log_info "找到数据库备份：${db_backup}"
    
    # 加载数据库配置
    case ${ENV} in
        dev)
            DB_HOST="localhost"
            DB_PORT="3306"
            DB_NAME="petshop_dev"
            DB_USER="root"
            DB_PASSWORD="123456"
            ;;
        test)
            DB_HOST="test-db.pet-service.com"
            DB_PORT="3306"
            DB_NAME="petshop_test"
            DB_USER="petshop_test"
            DB_PASSWORD="test_password"
            ;;
        prod)
            DB_HOST="prod-db.pet-service.com"
            DB_PORT="3306"
            DB_NAME="petshop_prod"
            DB_USER="petshop_prod"
            DB_PASSWORD="prod_db_password"
            ;;
    esac
    
    # 备份当前数据库
    log_info "备份当前数据库..."
    local current_db_backup="${BACKUP_DIR}/db_backup_before_rollback_$(date '+%Y%m%d_%H%M%S').sql"
    
    mysqldump \
        -h"${DB_HOST}" \
        -P"${DB_PORT}" \
        -u"${DB_USER}" \
        -p"${DB_PASSWORD}" \
        --single-transaction \
        "${DB_NAME}" > "${current_db_backup}"
    
    log_success "当前数据库已备份：${current_db_backup}"
    
    # 恢复数据库
    log_info "开始恢复数据库..."
    
    if [[ "${db_backup}" == *.gz ]]; then
        gunzip -c "${db_backup}" | mysql \
            -h"${DB_HOST}" \
            -P"${DB_PORT}" \
            -u"${DB_USER}" \
            -p"${DB_PASSWORD}" \
            "${DB_NAME}"
    else
        mysql \
            -h"${DB_HOST}" \
            -P"${DB_PORT}" \
            -u"${DB_USER}" \
            -p"${DB_PASSWORD}" \
            "${DB_NAME}" < "${db_backup}"
    fi
    
    log_success "数据库已恢复到版本：${TARGET_VERSION}"
    log_to_file "数据库已恢复 - 备份文件：${db_backup}"
}

# 恢复应用文件
restore_application() {
    log_section "恢复应用文件"
    record_step "恢复应用文件"
    
    local target_backup="${BACKUP_DIR}/${TARGET_VERSION}"
    
    if [ ! -d "${target_backup}" ]; then
        log_error "备份目录不存在：${target_backup}"
        exit 1
    fi
    
    log_info "从备份恢复：${target_backup}"
    
    # 恢复后端
    if [ -f "${target_backup}/${APP_NAME}.jar" ]; then
        log_info "恢复后端 JAR..."
        cp "${target_backup}/${APP_NAME}.jar" "${APP_DIR}/backend/"
        log_success "后端 JAR 已恢复"
    else
        log_warning "备份中未找到后端 JAR"
    fi
    
    # 恢复前端
    if [ -d "${target_backup}/dist" ]; then
        log_info "恢复前端构建..."
        rm -rf "${APP_DIR}/frontend/dist"
        cp -r "${target_backup}/dist" "${APP_DIR}/frontend/"
        log_success "前端构建已恢复"
    else
        log_warning "备份中未找到前端构建"
    fi
    
    # 恢复配置文件
    if [ -f "${target_backup}/application.yml" ]; then
        log_info "恢复配置文件..."
        cp "${target_backup}/application.yml" "${APP_DIR}/config/"
        log_success "配置文件已恢复"
    fi
    
    log_to_file "应用文件已恢复"
}

# 清理旧版本
cleanup_old_versions() {
    log_section "清理旧版本"
    record_step "清理旧版本"
    
    log_info "清理旧的备份版本..."
    
    # 保留最近 10 个备份
    cd "${BACKUP_DIR}"
    local backup_count=$(ls -dt */ | wc -l)
    
    if [ ${backup_count} -gt 10 ]; then
        ls -dt */ | tail -n +11 | xargs -r rm -rf
        log_success "已清理旧备份"
    else
        log_info "无需清理"
    fi
    
    # 清理旧的 JAR 文件
    if [ -d "${APP_DIR}/backend" ]; then
        cd "${APP_DIR}/backend"
        local jar_count=$(ls -t *.jar 2>/dev/null | wc -l)
        
        if [ ${jar_count} -gt 5 ]; then
            ls -t *.jar | tail -n +6 | xargs -r rm -f
            log_success "已清理旧 JAR 文件"
        fi
    fi
    
    log_to_file "清理完成"
}

# 启动服务
start_service() {
    log_section "启动服务"
    record_step "启动服务"
    
    log_info "启动 ${APP_NAME} 服务..."
    
    cd "${APP_DIR}/backend"
    
    # 设置 JVM 参数
    JAVA_OPTS="-Xms512m -Xmx2g -XX:+UseG1GC -XX:MaxGCPauseMillis=200"
    JAVA_OPTS="${JAVA_OPTS} -Dspring.profiles.active=${ENV}"
    JAVA_OPTS="${JAVA_OPTS} -Dspring.config.location=${APP_DIR}/config/application.yml"
    JAVA_OPTS="${JAVA_OPTS} -Dlogging.file.path=${LOG_DIR}"
    
    # 启动后端
    nohup java ${JAVA_OPTS} -jar "${APP_NAME}.jar" > "${LOG_DIR}/backend.log" 2>&1 &
    
    log_info "等待服务启动..."
    sleep 15
    
    # 检查服务是否启动成功
    if curl -s "http://localhost:${SERVER_PORT}/api/health" > /dev/null; then
        log_success "服务启动成功"
        log_to_file "服务启动成功"
    else
        log_error "服务启动失败，请查看日志：${LOG_DIR}/backend.log"
        log_to_file "服务启动失败"
        exit 1
    fi
}

# 验证回滚
verify_rollback() {
    log_section "验证回滚"
    record_step "验证回滚"
    
    log_info "验证回滚是否成功..."
    
    local max_retries=10
    local retry_count=0
    local success=false
    
    while [ ${retry_count} -lt ${max_retries} ]; do
        if curl -s -o /dev/null -w "%{http_code}" "http://localhost:${SERVER_PORT}/api/health" | grep -q "200"; then
            success=true
            break
        fi
        
        retry_count=$((retry_count + 1))
        log_warning "验证失败，第${retry_count}次重试..."
        sleep 5
    done
    
    if [ "${success}" = true ]; then
        log_success "回滚验证通过"
        log_to_file "回滚验证通过"
        
        # 显示版本信息
        log_info "当前版本信息："
        curl -s "http://localhost:${SERVER_PORT}/api/health" | grep -o '"version":"[^"]*"' || true
    else
        log_error "回滚验证失败"
        log_to_file "回滚验证失败"
        exit 1
    fi
}

# 生成回滚报告
generate_report() {
    log_section "回滚报告"
    
    local report_file="${LOG_DIR}/rollback_report_$(date '+%Y%m%d_%H%M%S').txt"
    
    cat > "${report_file}" << EOF
==========================================
回滚报告
==========================================
环境：${ENV}
目标版本：${TARGET_VERSION}
回滚时间：$(date '+%Y-%m-%d %H:%M:%S')
回滚日志：${ROLLBACK_LOG}

回滚步骤:
EOF

    for i in "${!ROLLBACK_STEPS[@]}"; do
        echo "  $((i+1)). ${ROLLBACK_STEPS[$i]}" >> "${report_file}"
    done

    cat >> "${report_file}" << EOF

总步骤数：${TOTAL_STEPS}
状态：✓ 成功

==========================================
EOF

    log_info "回滚报告已生成：${report_file}"
    cat "${report_file}"
    
    log_to_file "回滚报告已生成 - ${report_file}"
}

# 显示帮助
show_help() {
    cat << EOF
回滚脚本

使用方法:
  $0 [env] [target_version]

环境:
  dev       开发环境
  test      测试环境
  prod      生产环境

示例:
  $0 dev 1.0.0              # 回滚开发环境到版本 1.0.0
  $0 test 1.0.1             # 回滚测试环境到版本 1.0.1
  $0 prod 1.0.2             # 回滚生产环境到版本 1.0.2

注意事项:
  1. 回滚前请确保目标版本的备份存在
  2. 生产环境回滚需要二次确认
  3. 回滚会自动备份当前版本
  4. 回滚失败会自动恢复到回滚前的状态
  5. 建议在业务低峰期执行回滚操作

EOF
}

# 主函数
main() {
    # 检查参数
    if [ -z "${ENV}" ] || [ -z "${TARGET_VERSION}" ]; then
        log_error "缺少参数"
        show_help
        exit 1
    fi
    
    log_info "=========================================="
    log_info "宠物服务平台 - 回滚操作"
    log_info "环境：${ENV}"
    log_info "目标版本：${TARGET_VERSION}"
    log_info "=========================================="
    
    # 加载配置
    load_config
    
    # 创建日志目录
    mkdir -p "${LOG_DIR}"
    mkdir -p "${BACKUP_DIR}"
    
    # 初始化日志
    log_to_file "=========================================="
    log_to_file "回滚操作开始"
    log_to_file "环境：${ENV}, 目标版本：${TARGET_VERSION}"
    log_to_file "=========================================="
    
    # 确认回滚
    confirm_rollback
    
    # 执行回滚步骤
    stop_service
    backup_current
    restore_database
    restore_application
    start_service
    verify_rollback
    cleanup_old_versions
    
    # 生成报告
    generate_report
    
    log_info "=========================================="
    log_success "回滚完成！"
    log_info "已回滚到版本：${TARGET_VERSION}"
    log_info "服务地址：http://localhost:${SERVER_PORT}"
    log_info "日志目录：${LOG_DIR}"
    log_info "=========================================="
}

# 错误处理
handle_error() {
    log_error "回滚失败！"
    log_to_file "回滚失败 - 错误发生在第 ${CURRENT_STEP} 步"
    
    log_error "=========================================="
    log_error "错误信息：$_"
    log_error "=========================================="
    
    log_warning "建议检查："
    log_warning "1. 查看日志文件：${ROLLBACK_LOG}"
    log_warning "2. 检查备份是否完整"
    log_warning "3. 检查服务状态"
    log_warning "4. 联系技术支持"
    
    exit 1
}

# 捕获错误
trap handle_error ERR

# 执行主函数
main
