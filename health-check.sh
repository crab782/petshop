#!/bin/bash
################################################################################
# 宠物服务平台 - 健康检查脚本
# Petshop Platform - Health Check Script
# 
# 使用方法:
#   ./health-check.sh [dev|test|prod] [component]
# 
# 示例:
#   ./health-check.sh dev
#   ./health-check.sh prod all
#   ./health-check.sh prod backend
#   ./health-check.sh prod database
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
ENV=${1:-dev}
COMPONENT=${2:-all}
TIMESTAMP=$(date '+%Y-%m-%d %H:%M:%S')
HEALTH_REPORT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/health-reports"
HEALTH_REPORT="${HEALTH_REPORT_DIR}/health_${ENV}_${TIMESTAMP//[: ]/_}.txt"

# 计数器
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0
WARNING_CHECKS=0

# 加载配置
load_config() {
    case ${ENV} in
        dev)
            BACKEND_URL="http://localhost:8080"
            DB_HOST="localhost"
            DB_PORT="3306"
            DB_NAME="petshop_dev"
            DB_USER="root"
            DB_PASSWORD="123456"
            REDIS_HOST="localhost"
            REDIS_PORT="6379"
            REDIS_PASSWORD=""
            ;;
        test)
            BACKEND_URL="http://test-api.pet-service.com"
            DB_HOST="test-db.pet-service.com"
            DB_PORT="3306"
            DB_NAME="petshop_test"
            DB_USER="petshop_test"
            DB_PASSWORD="test_password"
            REDIS_HOST="test-redis.pet-service.com"
            REDIS_PORT="6379"
            REDIS_PASSWORD="test_redis_password"
            ;;
        prod)
            BACKEND_URL="http://api.pet-service.com"
            DB_HOST="prod-db.pet-service.com"
            DB_PORT="3306"
            DB_NAME="petshop_prod"
            DB_USER="petshop_prod"
            DB_PASSWORD="prod_db_password"
            REDIS_HOST="prod-redis.pet-service.com"
            REDIS_PORT="6379"
            REDIS_PASSWORD="prod_redis_password"
            ;;
        *)
            log_error "不支持的环境：${ENV}"
            exit 1
            ;;
    esac
}

# 记录检查结果
record_result() {
    local status=$1
    local check_name=$2
    local message=$3
    
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    
    case ${status} in
        pass)
            PASSED_CHECKS=$((PASSED_CHECKS + 1))
            log_success "${check_name}: ${message}"
            ;;
        fail)
            FAILED_CHECKS=$((FAILED_CHECKS + 1))
            log_error "${check_name}: ${message}"
            ;;
        warning)
            WARNING_CHECKS=$((WARNING_CHECKS + 1))
            log_warning "${check_name}: ${message}"
            ;;
    esac
    
    # 写入报告
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [${status^^}] ${check_name}: ${message}" >> "${HEALTH_REPORT}"
}

# 检查后端服务
check_backend() {
    log_section "后端服务健康检查"
    
    # 1. HTTP 状态检查
    log_info "检查 HTTP 状态..."
    local http_status=$(curl -s -o /dev/null -w "%{http_code}" "${BACKEND_URL}/api/health" 2>/dev/null || echo "000")
    
    if [ "${http_status}" = "200" ]; then
        record_result "pass" "HTTP 状态检查" "返回状态码：${http_status}"
    else
        record_result "fail" "HTTP 状态检查" "返回状态码：${http_status}"
    fi
    
    # 2. 健康端点检查
    log_info "检查健康端点..."
    local health_response=$(curl -s "${BACKEND_URL}/api/health" 2>/dev/null)
    
    if echo "${health_response}" | grep -q '"status":"UP"'; then
        record_result "pass" "健康端点" "服务状态正常"
    else
        record_result "fail" "健康端点" "服务状态异常"
    fi
    
    # 3. 数据库连接检查
    log_info "检查数据库连接..."
    local db_status=$(curl -s "${BACKEND_URL}/actuator/health/db" 2>/dev/null)
    
    if echo "${db_status}" | grep -q '"status":"UP"'; then
        record_result "pass" "数据库连接" "连接正常"
    else
        record_result "fail" "数据库连接" "连接失败"
    fi
    
    # 4. Redis 连接检查
    log_info "检查 Redis 连接..."
    local redis_status=$(curl -s "${BACKEND_URL}/actuator/health/redis" 2>/dev/null)
    
    if echo "${redis_status}" | grep -q '"status":"UP"'; then
        record_result "pass" "Redis 连接" "连接正常"
    else
        record_result "warning" "Redis 连接" "连接失败或未配置"
    fi
    
    # 5. API 响应时间检查
    log_info "检查 API 响应时间..."
    local response_time=$(curl -s -o /dev/null -w "%{time_total}" "${BACKEND_URL}/api/home/index" 2>/dev/null || echo "999")
    
    if (( $(echo "${response_time} < 1" | bc -l 2>/dev/null || echo 0) )); then
        record_result "pass" "API 响应时间" "${response_time}s"
    elif (( $(echo "${response_time} < 3" | bc -l 2>/dev/null || echo 0) )); then
        record_result "warning" "API 响应时间" "${response_time}s (较慢)"
    else
        record_result "fail" "API 响应时间" "${response_time}s (过慢)"
    fi
    
    # 6. 磁盘空间检查
    log_info "检查磁盘空间..."
    local disk_usage=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
    
    if [ "${disk_usage}" -lt 70 ]; then
        record_result "pass" "磁盘空间" "使用率：${disk_usage}%"
    elif [ "${disk_usage}" -lt 85 ]; then
        record_result "warning" "磁盘空间" "使用率：${disk_usage}% (较高)"
    else
        record_result "fail" "磁盘空间" "使用率：${disk_usage}% (过高)"
    fi
    
    # 7. 内存使用检查
    log_info "检查内存使用..."
    local mem_usage=$(free | grep Mem | awk '{printf("%.0f", $3/$2 * 100.0)}')
    
    if [ "${mem_usage}" -lt 70 ]; then
        record_result "pass" "内存使用" "使用率：${mem_usage}%"
    elif [ "${mem_usage}" -lt 85 ]; then
        record_result "warning" "内存使用" "使用率：${mem_usage}% (较高)"
    else
        record_result "fail" "内存使用" "使用率：${mem_usage}% (过高)"
    fi
    
    # 8. CPU 使用检查
    log_info "检查 CPU 使用..."
    local cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1 | cut -d'.' -f1)
    
    if [ "${cpu_usage}" -lt 70 ]; then
        record_result "pass" "CPU 使用" "使用率：${cpu_usage}%"
    elif [ "${cpu_usage}" -lt 85 ]; then
        record_result "warning" "CPU 使用" "使用率：${cpu_usage}% (较高)"
    else
        record_result "fail" "CPU 使用" "使用率：${cpu_usage}% (过高)"
    fi
}

# 检查数据库
check_database() {
    log_section "数据库健康检查"
    
    # 1. 数据库连接检查
    log_info "检查数据库连接..."
    if mysql \
        -h"${DB_HOST}" \
        -P"${DB_PORT}" \
        -u"${DB_USER}" \
        -p"${DB_PASSWORD}" \
        -e "SELECT 1;" \
        "${DB_NAME}" &>/dev/null; then
        record_result "pass" "数据库连接" "连接成功"
    else
        record_result "fail" "数据库连接" "连接失败"
        return 1
    fi
    
    # 2. 数据库版本检查
    log_info "检查数据库版本..."
    local db_version=$(mysql \
        -h"${DB_HOST}" \
        -P"${DB_PORT}" \
        -u"${DB_USER}" \
        -p"${DB_PASSWORD}" \
        "${DB_NAME}" \
        -N -e "SELECT VERSION();" 2>/dev/null)
    
    record_result "pass" "数据库版本" "${db_version}"
    
    # 3. 连接数检查
    log_info "检查连接数..."
    local connections=$(mysql \
        -h"${DB_HOST}" \
        -P"${DB_PORT}" \
        -u"${DB_USER}" \
        -p"${DB_PASSWORD}" \
        "${DB_NAME}" \
        -N -e "SHOW STATUS LIKE 'Threads_connected';" 2>/dev/null | awk '{print $2}')
    
    local max_connections=$(mysql \
        -h"${DB_HOST}" \
        -P"${DB_PORT}" \
        -u"${DB_USER}" \
        -p"${DB_PASSWORD}" \
        "${DB_NAME}" \
        -N -e "SHOW VARIABLES LIKE 'max_connections';" 2>/dev/null | awk '{print $2}')
    
    local usage_percent=$((connections * 100 / max_connections))
    
    if [ "${usage_percent}" -lt 70 ]; then
        record_result "pass" "连接数使用" "${connections}/${max_connections} (${usage_percent}%)"
    elif [ "${usage_percent}" -lt 85 ]; then
        record_result "warning" "连接数使用" "${connections}/${max_connections} (${usage_percent}%) (较高)"
    else
        record_result "fail" "连接数使用" "${connections}/${max_connections} (${usage_percent}%) (过高)"
    fi
    
    # 4. 慢查询检查
    log_info "检查慢查询..."
    local slow_queries=$(mysql \
        -h"${DB_HOST}" \
        -P"${DB_PORT}" \
        -u"${DB_USER}" \
        -p"${DB_PASSWORD}" \
        "${DB_NAME}" \
        -N -e "SHOW GLOBAL STATUS LIKE 'Slow_queries';" 2>/dev/null | awk '{print $2}')
    
    if [ "${slow_queries}" -lt 100 ]; then
        record_result "pass" "慢查询数量" "${slow_queries}"
    elif [ "${slow_queries}" -lt 1000 ]; then
        record_result "warning" "慢查询数量" "${slow_queries} (较多)"
    else
        record_result "fail" "慢查询数量" "${slow_queries} (过多)"
    fi
    
    # 5. 表空间检查
    log_info "检查表空间..."
    local tablespace=$(mysql \
        -h"${DB_HOST}" \
        -P"${DB_PORT}" \
        -u"${DB_USER}" \
        -p"${DB_PASSWORD}" \
        "${DB_NAME}" \
        -N -e "SELECT SUM(data_length + index_length) / 1024 / 1024 FROM information_schema.tables WHERE table_schema = '${DB_NAME}';" 2>/dev/null)
    
    record_result "pass" "表空间大小" "$(printf "%.2f" ${tablespace}) MB"
    
    # 6. 主从同步检查（仅生产环境）
    if [ "${ENV}" = "prod" ]; then
        log_info "检查主从同步..."
        local slave_status=$(mysql \
            -h"${DB_HOST}" \
            -P"${DB_PORT}" \
            -u"${DB_USER}" \
            -p"${DB_PASSWORD}" \
            "${DB_NAME}" \
            -e "SHOW SLAVE STATUS\G" 2>/dev/null)
        
        if echo "${slave_status}" | grep -q "Slave_IO_Running: Yes"; then
            record_result "pass" "主从同步 IO" "运行正常"
        else
            record_result "warning" "主从同步 IO" "未运行或未配置"
        fi
        
        if echo "${slave_status}" | grep -q "Slave_SQL_Running: Yes"; then
            record_result "pass" "主从同步 SQL" "运行正常"
        else
            record_result "warning" "主从同步 SQL" "未运行或未配置"
        fi
    fi
}

# 检查 Redis
check_redis() {
    log_section "Redis 健康检查"
    
    local redis_cli="redis-cli -h ${REDIS_HOST} -p ${REDIS_PORT}"
    
    if [ -n "${REDIS_PASSWORD}" ]; then
        redis_cli="${redis_cli} -a ${REDIS_PASSWORD}"
    fi
    
    # 1. Redis 连接检查
    log_info "检查 Redis 连接..."
    if ${redis_cli} ping &>/dev/null; then
        record_result "pass" "Redis 连接" "连接成功"
    else
        record_result "fail" "Redis 连接" "连接失败"
        return 1
    fi
    
    # 2. Redis 版本检查
    log_info "检查 Redis 版本..."
    local redis_version=$(${redis_cli} INFO server 2>/dev/null | grep "redis_version" | cut -d':' -f2 | tr -d '\r')
    
    record_result "pass" "Redis 版本" "${redis_version}"
    
    # 3. 内存使用检查
    log_info "检查 Redis 内存使用..."
    local used_memory=$(${redis_cli} INFO memory 2>/dev/null | grep "used_memory_human" | cut -d':' -f2 | tr -d '\r')
    local maxmemory=$(${redis_cli} CONFIG GET maxmemory 2>/dev/null | tail -1)
    
    if [ "${maxmemory}" != "0" ]; then
        local usage_percent=$((used_memory * 100 / maxmemory))
        if [ "${usage_percent}" -lt 70 ]; then
            record_result "pass" "Redis 内存使用" "${used_memory} / ${maxmemory} (${usage_percent}%)"
        elif [ "${usage_percent}" -lt 85 ]; then
            record_result "warning" "Redis 内存使用" "${used_memory} / ${maxmemory} (${usage_percent}%) (较高)"
        else
            record_result "fail" "Redis 内存使用" "${used_memory} / ${maxmemory} (${usage_percent}%) (过高)"
        fi
    else
        record_result "pass" "Redis 内存使用" "${used_memory} (无限制)"
    fi
    
    # 4. 连接数检查
    log_info "检查 Redis 连接数..."
    local connected_clients=$(${redis_cli} INFO clients 2>/dev/null | grep "connected_clients" | cut -d':' -f2 | tr -d '\r')
    
    record_result "pass" "Redis 连接数" "${connected_clients}"
    
    # 5. 持久化检查
    log_info "检查 Redis 持久化..."
    local rdb_status=$(${redis_cli} INFO persistence 2>/dev/null | grep "rdb_last_bgsave_status" | cut -d':' -f2 | tr -d '\r')
    
    if [ "${rdb_status}" = "ok" ]; then
        record_result "pass" "RDB 持久化" "正常"
    else
        record_result "warning" "RDB 持久化" "异常或未配置"
    fi
    
    # 6. 主从状态检查（哨兵模式）
    if [ "${ENV}" = "prod" ]; then
        log_info "检查 Redis 主从状态..."
        local master_status=$(${redis_cli} INFO replication 2>/dev/null | grep "role" | cut -d':' -f2 | tr -d '\r')
        
        record_result "pass" "Redis 角色" "${master_status}"
    fi
}

# 检查 Nginx（仅生产环境）
check_nginx() {
    if [ "${ENV}" != "prod" ]; then
        return 0
    fi
    
    log_section "Nginx 健康检查"
    
    # 1. Nginx 进程检查
    log_info "检查 Nginx 进程..."
    if pgrep -x "nginx" > /dev/null; then
        record_result "pass" "Nginx 进程" "运行正常"
    else
        record_result "fail" "Nginx 进程" "未运行"
    fi
    
    # 2. Nginx 配置检查
    log_info "检查 Nginx 配置..."
    if nginx -t &>/dev/null; then
        record_result "pass" "Nginx 配置" "配置正确"
    else
        record_result "fail" "Nginx 配置" "配置错误"
    fi
    
    # 3. 80 端口检查
    log_info "检查 80 端口..."
    if netstat -tuln &>/dev/null | grep -q ":80"; then
        record_result "pass" "80 端口" "监听正常"
    else
        record_result "fail" "80 端口" "未监听"
    fi
    
    # 4. 443 端口检查（HTTPS）
    log_info "检查 443 端口..."
    if netstat -tuln &>/dev/null | grep -q ":443"; then
        record_result "pass" "443 端口" "监听正常"
    else
        record_result "warning" "443 端口" "未监听"
    fi
}

# 生成健康报告
generate_report() {
    log_section "健康检查报告"
    
    mkdir -p "${HEALTH_REPORT_DIR}"
    
    cat >> "${HEALTH_REPORT}" << EOF

==========================================
健康检查汇总
==========================================
环境：${ENV}
组件：${COMPONENT}
时间：${TIMESTAMP}

总检查数：${TOTAL_CHECKS}
通过：${PASSED_CHECKS}
警告：${WARNING_CHECKS}
失败：${FAILED_CHECKS}

健康评分：$(( (PASSED_CHECKS * 100) / TOTAL_CHECKS ))/100

状态：$(if [ ${FAILED_CHECKS} -eq 0 ]; then echo "✓ 健康"; elif [ ${WARNING_CHECKS} -gt 0 ]; then echo "! 需要注意"; else echo "✗ 不健康"; fi)
==========================================
EOF

    # 显示报告
    cat "${HEALTH_REPORT}"
    
    # 如果失败数大于 0，返回错误码
    if [ ${FAILED_CHECKS} -gt 0 ]; then
        return 1
    fi
    
    return 0
}

# 显示帮助
show_help() {
    cat << EOF
健康检查脚本

使用方法:
  $0 [env] [component]

环境:
  dev       开发环境
  test      测试环境
  prod      生产环境

组件:
  all       检查所有组件（默认）
  backend   仅检查后端服务
  database  仅检查数据库
  redis     仅检查 Redis
  nginx     仅检查 Nginx

示例:
  $0 dev                      # 开发环境检查所有组件
  $0 prod all                 # 生产环境检查所有组件
  $0 prod backend             # 生产环境仅检查后端
  $0 prod database            # 生产环境仅检查数据库
  $0 test redis               # 测试环境仅检查 Redis

EOF
}

# 主函数
main() {
    log_info "=========================================="
    log_info "宠物服务平台 - 健康检查"
    log_info "环境：${ENV}"
    log_info "组件：${COMPONENT}"
    log_info "时间：${TIMESTAMP}"
    log_info "=========================================="
    
    # 加载配置
    load_config
    
    # 创建报告目录
    mkdir -p "${HEALTH_REPORT_DIR}"
    
    # 初始化报告
    echo "宠物服务平台健康检查报告" > "${HEALTH_REPORT}"
    echo "==========================================" >> "${HEALTH_REPORT}"
    echo "环境：${ENV}" >> "${HEALTH_REPORT}"
    echo "组件：${COMPONENT}" >> "${HEALTH_REPORT}"
    echo "时间：${TIMESTAMP}" >> "${HEALTH_REPORT}"
    echo "==========================================" >> "${HEALTH_REPORT}"
    
    case ${COMPONENT} in
        all)
            check_backend
            check_database
            check_redis
            check_nginx
            ;;
        backend)
            check_backend
            ;;
        database)
            check_database
            ;;
        redis)
            check_redis
            ;;
        nginx)
            check_nginx
            ;;
        help|--help|-h)
            show_help
            exit 0
            ;;
        *)
            log_error "未知组件：${COMPONENT}"
            show_help
            exit 1
            ;;
    esac
    
    # 生成报告
    generate_report
    
    local exit_code=$?
    
    log_info "=========================================="
    if [ ${exit_code} -eq 0 ]; then
        log_success "健康检查通过"
    else
        log_error "健康检查失败，请查看报告"
    fi
    log_info "报告文件：${HEALTH_REPORT}"
    log_info "=========================================="
    
    exit ${exit_code}
}

# 执行主函数
main
