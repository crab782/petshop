#!/bin/bash

# =============================================================================
# 安全工具部署脚本
# 用于部署 OWASP ZAP 和 SonarQube 安全扫描工具
# =============================================================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 配置变量
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="${SCRIPT_DIR}/docker-compose.yml"
PROJECT_NAME="petshop-security"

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

# 检查 Docker 是否安装
check_docker() {
    log_info "检查 Docker 环境..."
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker 未安装，请先安装 Docker"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
        log_error "Docker Compose 未安装，请先安装 Docker Compose"
        exit 1
    fi
    
    log_success "Docker 环境检查通过"
}

# 检查 Docker 是否运行
check_docker_running() {
    log_info "检查 Docker 服务是否运行..."
    
    if ! docker info &> /dev/null; then
        log_error "Docker 服务未运行，请启动 Docker Desktop"
        exit 1
    fi
    
    log_success "Docker 服务运行正常"
}

# 停止并清理现有容器
cleanup() {
    log_info "停止并清理现有容器..."
    
    cd "${SCRIPT_DIR}"
    
    if docker compose -p "${PROJECT_NAME}" ps &> /dev/null; then
        docker compose -p "${PROJECT_NAME}" down
        log_success "已停止并清理现有容器"
    else
        log_warning "未发现运行中的容器"
    fi
}

# 拉取最新镜像
pull_images() {
    log_info "拉取最新 Docker 镜像..."
    
    cd "${SCRIPT_DIR}"
    
    docker compose -p "${PROJECT_NAME}" pull
    
    log_success "镜像拉取完成"
}

# 启动服务
start_services() {
    log_info "启动安全工具服务..."
    
    cd "${SCRIPT_DIR}"
    
    docker compose -p "${PROJECT_NAME}" up -d
    
    log_success "服务启动完成"
}

# 等待服务就绪
wait_for_services() {
    log_info "等待服务启动..."
    
    local max_attempts=30
    local attempt=1
    
    # 等待 PostgreSQL
    log_info "等待 PostgreSQL 启动..."
    while [ $attempt -le $max_attempts ]; do
        if docker exec sonar-postgresql pg_isready -U sonar -d sonarqube &> /dev/null; then
            log_success "PostgreSQL 已就绪"
            break
        fi
        
        echo -ne "\\r等待 PostgreSQL 启动... ($attempt/$max_attempts)"
        sleep 5
        ((attempt++))
    done
    
    if [ $attempt -gt $max_attempts ]; then
        log_error "PostgreSQL 启动超时"
        return 1
    fi
    
    # 等待 SonarQube
    log_info "等待 SonarQube 启动..."
    attempt=1
    while [ $attempt -le $max_attempts ]; do
        if curl -s http://localhost:9000/api/system/health &> /dev/null; then
            log_success "SonarQube 已就绪"
            break
        fi
        
        echo -ne "\\r等待 SonarQube 启动... ($attempt/$max_attempts)"
        sleep 10
        ((attempt++))
    done
    
    if [ $attempt -gt $max_attempts ]; then
        log_error "SonarQube 启动超时"
        return 1
    fi
    
    # 等待 OWASP ZAP
    log_info "等待 OWASP ZAP 启动..."
    attempt=1
    while [ $attempt -le $max_attempts ]; do
        if curl -s http://localhost:8080 &> /dev/null; then
            log_success "OWASP ZAP 已就绪"
            break
        fi
        
        echo -ne "\\r等待 OWASP ZAP 启动... ($attempt/$max_attempts)"
        sleep 5
        ((attempt++))
    done
    
    if [ $attempt -gt $max_attempts ]; then
        log_error "OWASP ZAP 启动超时"
        return 1
    fi
    
    log_success "所有服务已就绪"
}

# 显示服务状态
show_status() {
    log_info "服务状态:"
    
    cd "${SCRIPT_DIR}"
    
    docker compose -p "${PROJECT_NAME}" ps
}

# 显示访问信息
show_access_info() {
    echo ""
    echo "====================================================================="
    echo -e "${GREEN}安全工具部署完成!${NC}"
    echo "====================================================================="
    echo ""
    echo -e "${BLUE}OWASP ZAP:${NC}"
    echo "  访问地址：http://localhost:8080"
    echo "  API 端口：8090"
    echo "  说明：Web 应用安全扫描器"
    echo ""
    echo -e "${BLUE}SonarQube:${NC}"
    echo "  访问地址：http://localhost:9000"
    echo "  默认账号：admin"
    echo "  默认密码：admin (首次登录需修改)"
    echo "  说明：代码质量管理平台"
    echo ""
    echo "====================================================================="
    echo -e "${YELLOW}常用命令:${NC}"
    echo "  查看状态：docker compose -p ${PROJECT_NAME} ps"
    echo "  停止服务：docker compose -p ${PROJECT_NAME} down"
    echo "  重启服务：docker compose -p ${PROJECT_NAME} restart"
    echo "  查看日志：docker compose -p ${PROJECT_NAME} logs -f [服务名]"
    echo "  清理数据：docker compose -p ${PROJECT_NAME} down -v"
    echo "====================================================================="
    echo ""
}

# 主函数
main() {
    echo "====================================================================="
    echo "  宠物服务平台 - 安全工具部署脚本"
    echo "====================================================================="
    echo ""
    
    # 检查环境
    check_docker
    check_docker_running
    
    # 解析参数
    case "${1:-deploy}" in
        deploy)
            log_info "开始部署安全工具..."
            cleanup
            pull_images
            start_services
            wait_for_services
            show_status
            show_access_info
            ;;
        start)
            log_info "启动服务..."
            start_services
            wait_for_services
            show_status
            show_access_info
            ;;
        stop)
            log_info "停止服务..."
            cleanup
            log_success "服务已停止"
            ;;
        restart)
            log_info "重启服务..."
            cleanup
            start_services
            wait_for_services
            show_status
            show_access_info
            ;;
        status)
            show_status
            ;;
        clean)
            log_warning "清理所有数据和容器..."
            cleanup
            cd "${SCRIPT_DIR}"
            docker compose -p "${PROJECT_NAME}" down -v
            log_success "清理完成"
            ;;
        *)
            echo "用法：$0 {deploy|start|stop|restart|status|clean}"
            echo ""
            echo "命令说明:"
            echo "  deploy   - 部署并启动所有服务"
            echo "  start    - 启动服务"
            echo "  stop     - 停止服务"
            echo "  restart  - 重启服务"
            echo "  status   - 查看服务状态"
            echo "  clean    - 清理所有数据和容器"
            exit 1
            ;;
    esac
}

# 执行主函数
main "$@"
