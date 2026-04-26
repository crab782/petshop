#!/bin/bash
################################################################################
# 宠物服务平台部署脚本 (Linux)
# Petshop Platform Deployment Script
# 
# 使用方法:
#   ./deploy.sh [dev|test|prod] [version]
# 
# 示例:
#   ./deploy.sh dev latest
#   ./deploy.sh test 1.0.0
#   ./deploy.sh prod 1.0.0
################################################################################

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${BLUE}[INFO]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# 环境变量
ENV=${1:-dev}
VERSION=${2:-latest}
APP_NAME="petshop"
APP_DIR="/opt/${APP_NAME}"
BACKUP_DIR="${APP_DIR}/backup"
LOG_DIR="${APP_DIR}/logs"
CURRENT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 加载环境配置
load_env_config() {
    log_info "加载${ENV}环境配置..."
    
    case ${ENV} in
        dev)
            export SERVER_PORT=8080
            export DB_HOST="localhost"
            export DB_PORT="3306"
            export DB_NAME="petshop_dev"
            export DB_USER="root"
            export DB_PASSWORD="123456"
            export REDIS_HOST="localhost"
            export REDIS_PORT="6379"
            export REDIS_PASSWORD=""
            export LOG_LEVEL="DEBUG"
            ;;
        test)
            export SERVER_PORT=8080
            export DB_HOST="test-db.pet-service.com"
            export DB_PORT="3306"
            export DB_NAME="petshop_test"
            export DB_USER="petshop_test"
            export DB_PASSWORD="test_password"
            export REDIS_HOST="test-redis.pet-service.com"
            export REDIS_PORT="6379"
            export REDIS_PASSWORD="test_redis_password"
            export LOG_LEVEL="INFO"
            ;;
        prod)
            export SERVER_PORT=8080
            export DB_HOST="prod-db.pet-service.com"
            export DB_PORT="3306"
            export DB_NAME="petshop_prod"
            export DB_USER="petshop_prod"
            export DB_PASSWORD="prod_db_password"
            export REDIS_HOST="prod-redis.pet-service.com"
            export REDIS_PORT="6379"
            export REDIS_PASSWORD="prod_redis_password"
            export LOG_LEVEL="WARN"
            ;;
        *)
            log_error "不支持的环境：${ENV}"
            exit 1
            ;;
    esac
    
    log_success "环境配置加载完成"
}

# 检查依赖
check_dependencies() {
    log_info "检查依赖..."
    
    local deps=("java" "mvn" "node" "npm" "docker" "docker-compose")
    local missing=()
    
    for dep in "${deps[@]}"; do
        if ! command -v "${dep}" &> /dev/null; then
            missing+=("${dep}")
        fi
    done
    
    if [ ${#missing[@]} -ne 0 ]; then
        log_error "缺少依赖：${missing[*]}"
        log_info "请安装缺少的依赖后重新运行"
        exit 1
    fi
    
    log_success "依赖检查通过"
}

# 创建目录结构
create_directories() {
    log_info "创建目录结构..."
    
    mkdir -p "${APP_DIR}"/{backend,frontend,logs,backup,config}
    
    log_success "目录创建完成"
}

# 备份当前版本
backup_current() {
    log_info "备份当前版本..."
    
    local backup_name="${APP_NAME}-backup-$(date '+%Y%m%d-%H%M%S')"
    local backup_path="${BACKUP_DIR}/${backup_name}"
    
    mkdir -p "${backup_path}"
    
    # 备份后端
    if [ -f "${APP_DIR}/backend/${APP_NAME}.jar" ]; then
        cp "${APP_DIR}/backend/${APP_NAME}.jar" "${backup_path}/"
    fi
    
    # 备份前端
    if [ -d "${APP_DIR}/frontend/dist" ]; then
        cp -r "${APP_DIR}/frontend/dist" "${backup_path}/"
    fi
    
    # 备份配置文件
    if [ -f "${APP_DIR}/config/application.yml" ]; then
        cp "${APP_DIR}/config/application.yml" "${backup_path}/"
    fi
    
    # 保留最近 10 个备份
    cd "${BACKUP_DIR}"
    ls -dt */ | tail -n +11 | xargs -r rm -rf
    
    log_success "备份完成：${backup_name}"
}

# 构建后端
build_backend() {
    log_info "构建后端应用..."
    
    cd "${CURRENT_DIR}/src"
    
    # 清理
    mvn clean
    
    # 编译
    mvn compile
    
    # 测试
    if [ "${ENV}" != "dev" ]; then
        log_info "执行单元测试..."
        mvn test
    else
        log_warning "跳过测试"
    fi
    
    # 打包
    mvn package -DskipTests
    
    # 复制 JAR 文件
    mkdir -p "${APP_DIR}/backend"
    cp target/*.jar "${APP_DIR}/backend/${APP_NAME}.jar"
    
    log_success "后端构建完成"
}

# 构建前端
build_frontend() {
    log_info "构建前端应用..."
    
    cd "${CURRENT_DIR}/petshop-vue"
    
    # 设置环境变量
    if [ "${ENV}" == "prod" ]; then
        export VITE_USE_MOCK=false
        export VITE_API_BASE_URL="https://api.pet-service.com"
        export VITE_APP_TITLE="宠物服务平台"
    elif [ "${ENV}" == "test" ]; then
        export VITE_USE_MOCK=false
        export VITE_API_BASE_URL="http://test-api.pet-service.com"
        export VITE_APP_TITLE="宠物服务平台（测试）"
    else
        export VITE_USE_MOCK=true
        export VITE_API_BASE_URL="http://localhost:8080"
        export VITE_APP_TITLE="宠物服务平台（开发）"
    fi
    
    # 安装依赖
    npm ci
    
    # 类型检查
    npm run type-check
    
    # 代码检查
    npm run lint
    
    # 构建
    npm run build
    
    # 复制构建产物
    mkdir -p "${APP_DIR}/frontend"
    cp -r dist "${APP_DIR}/frontend/"
    
    log_success "前端构建完成"
}

# 生成配置文件
generate_config() {
    log_info "生成配置文件..."
    
    cat > "${APP_DIR}/config/application.yml" <<EOF
server:
  port: ${SERVER_PORT}

spring:
  datasource:
    url: jdbc:mysql://${DB_HOST}:${DB_PORT}/${DB_NAME}?useUnicode=true&characterEncoding=utf8&useSSL=false&serverTimezone=Asia/Shanghai&allowPublicKeyRetrieval=true
    username: ${DB_USER}
    password: ${DB_PASSWORD}
    driver-class-name: com.mysql.cj.jdbc.Driver
  
  redis:
    host: ${REDIS_HOST}
    port: ${REDIS_PORT}
    password: ${REDIS_PASSWORD}
    database: 0
    timeout: 5000ms

logging:
  level:
    root: ${LOG_LEVEL}
    com.petshop: ${LOG_LEVEL}
EOF

    log_success "配置文件生成完成"
}

# 停止服务
stop_service() {
    log_info "停止服务..."
    
    local pid=$(ps aux | grep "${APP_NAME}.jar" | grep -v grep | awk '{print $2}')
    
    if [ -n "${pid}" ]; then
        kill "${pid}"
        log_info "等待服务停止..."
        sleep 5
        
        # 强制停止
        if ps -p "${pid}" > /dev/null; then
            log_warning "服务未停止，强制终止..."
            kill -9 "${pid}"
        fi
        
        log_success "服务已停止"
    else
        log_warning "服务未运行"
    fi
}

# 启动服务
start_service() {
    log_info "启动服务..."
    
    cd "${APP_DIR}/backend"
    
    # 设置 JVM 参数
    JAVA_OPTS="-Xms512m -Xmx2g -XX:+UseG1GC -XX:MaxGCPauseMillis=200"
    JAVA_OPTS="${JAVA_OPTS} -Dspring.profiles.active=${ENV}"
    JAVA_OPTS="${JAVA_OPTS} -Dspring.config.location=${APP_DIR}/config/application.yml"
    JAVA_OPTS="${JAVA_OPTS} -Dlogging.file.path=${LOG_DIR}"
    
    # 启动后端
    nohup java ${JAVA_OPTS} -jar "${APP_NAME}.jar" > "${LOG_DIR}/backend.log" 2>&1 &
    
    log_info "等待服务启动..."
    sleep 10
    
    # 检查服务是否启动成功
    if curl -s "http://localhost:${SERVER_PORT}/api/health" > /dev/null; then
        log_success "服务启动成功"
    else
        log_error "服务启动失败，请查看日志：${LOG_DIR}/backend.log"
        exit 1
    fi
}

# 健康检查
health_check() {
    log_info "执行健康检查..."
    
    local max_retries=10
    local retry_count=0
    
    while [ ${retry_count} -lt ${max_retries} ]; do
        if curl -s -o /dev/null -w "%{http_code}" "http://localhost:${SERVER_PORT}/api/health" | grep -q "200"; then
            log_success "健康检查通过"
            return 0
        fi
        
        retry_count=$((retry_count + 1))
        log_warning "健康检查失败，第${retry_count}次重试..."
        sleep 5
    done
    
    log_error "健康检查失败，已重试${max_retries}次"
    return 1
}

# 执行数据库迁移
run_migration() {
    log_info "执行数据库迁移..."
    
    if [ -f "${CURRENT_DIR}/migrations/migrate.sh" ]; then
        "${CURRENT_DIR}/migrations/migrate.sh" "${ENV}"
        log_success "数据库迁移完成"
    else
        log_warning "数据库迁移脚本不存在，跳过"
    fi
}

# 清理旧版本
cleanup_old_versions() {
    log_info "清理旧版本..."
    
    # 保留最近 5 个版本的 JAR 文件
    cd "${APP_DIR}/backend"
    ls -t *.jar 2>/dev/null | tail -n +6 | xargs -r rm -f
    
    log_success "清理完成"
}

# 主函数
main() {
    log_info "=========================================="
    log_info "宠物服务平台部署脚本"
    log_info "环境：${ENV}"
    log_info "版本：${VERSION}"
    log_info "=========================================="
    
    # 1. 加载配置
    load_env_config
    
    # 2. 检查依赖
    check_dependencies
    
    # 3. 创建目录
    create_directories
    
    # 4. 备份当前版本
    if [ "${ENV}" != "dev" ]; then
        backup_current
    fi
    
    # 5. 停止服务
    if [ "${ENV}" != "dev" ]; then
        stop_service
    fi
    
    # 6. 构建应用
    build_backend
    build_frontend
    
    # 7. 生成配置
    generate_config
    
    # 8. 执行数据库迁移
    if [ "${ENV}" != "dev" ]; then
        run_migration
    fi
    
    # 9. 启动服务
    start_service
    
    # 10. 健康检查
    health_check
    
    # 11. 清理旧版本
    if [ "${ENV}" != "dev" ]; then
        cleanup_old_versions
    fi
    
    log_info "=========================================="
    log_success "部署完成！"
    log_info "服务地址：http://localhost:${SERVER_PORT}"
    log_info "日志目录：${LOG_DIR}"
    log_info "=========================================="
}

# 捕获错误
trap 'log_error "部署失败"; exit 1' ERR

# 执行主函数
main
