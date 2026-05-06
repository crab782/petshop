#!/bin/bash

# 迁移脚本版本号冲突检测脚本
# 用于检测数据库迁移脚本中的版本号冲突

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 配置
MIGRATIONS_DIR="${MIGRATIONS_DIR:-./migrations}"
VERSION_PATTERN='^V[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]{4}__.*\.sql$'

# 统计变量
total_files=0
valid_files=0
invalid_files=0
conflicts=0

# 打印标题
print_header() {
    echo ""
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}  迁移脚本版本号冲突检测工具${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
    echo -e "检测时间: $(date '+%Y-%m-%d %H:%M:%S')"
    echo -e "检测目录: ${MIGRATIONS_DIR}"
    echo ""
}

# 打印分隔线
print_separator() {
    echo -e "${BLUE}----------------------------------------${NC}"
}

# 检查目录是否存在
check_directory() {
    if [ ! -d "$MIGRATIONS_DIR" ]; then
        echo -e "${RED}错误: 迁移脚本目录不存在: ${MIGRATIONS_DIR}${NC}"
        exit 1
    fi
}

# 提取版本号
extract_version() {
    local filename="$1"
    echo "$filename" | sed -E 's/^(V[0-9]{4}\.[0-9]{2}\.[0-9]{2}\.[0-9]{4}).*/\1/'
}

# 验证版本号格式
validate_version_format() {
    local filename="$1"
    if [[ "$filename" =~ $VERSION_PATTERN ]]; then
        return 0
    else
        return 1
    fi
}

# 扫描迁移脚本
scan_migrations() {
    echo -e "${YELLOW}正在扫描迁移脚本...${NC}"
    echo ""
    
    # 查找所有 SQL 文件
    mapfile -t files < <(find "$MIGRATIONS_DIR" -type f -name "*.sql" | sort)
    
    total_files=${#files[@]}
    
    if [ $total_files -eq 0 ]; then
        echo -e "${YELLOW}警告: 未找到任何迁移脚本${NC}"
        exit 0
    fi
    
    echo -e "找到 ${total_files} 个迁移脚本"
    echo ""
}

# 检测版本号格式
check_format() {
    print_separator
    echo -e "${YELLOW}检查版本号格式...${NC}"
    echo ""
    
    local format_errors=()
    
    for file in "${files[@]}"; do
        filename=$(basename "$file")
        
        if validate_version_format "$filename"; then
            ((valid_files++))
            echo -e "${GREEN}✓${NC} $filename"
        else
            ((invalid_files++))
            echo -e "${RED}✗${NC} $filename"
            format_errors+=("$file")
        fi
    done
    
    echo ""
    
    if [ ${#format_errors[@]} -gt 0 ]; then
        echo -e "${RED}发现 ${#format_errors[@]} 个格式错误:${NC}"
        echo ""
        for file in "${format_errors[@]}"; do
            filename=$(basename "$file")
            echo -e "  ${RED}✗${NC} $filename"
            echo -e "    ${YELLOW}建议: 使用格式 VYYYY.MM.DD.HHMM__description.sql${NC}"
        done
        echo ""
    else
        echo -e "${GREEN}所有迁移脚本格式正确${NC}"
        echo ""
    fi
}

# 检测版本号冲突
check_conflicts() {
    print_separator
    echo -e "${YELLOW}检测版本号冲突...${NC}"
    echo ""
    
    # 使用关联数组统计版本号出现次数
    declare -A version_count
    declare -A version_files
    
    for file in "${files[@]}"; do
        filename=$(basename "$file")
        
        if validate_version_format "$filename"; then
            version=$(extract_version "$filename")
            
            if [ -z "${version_count[$version]}" ]; then
                version_count[$version]=1
                version_files[$version]="$file"
            else
                ((version_count[$version]++))
                version_files[$version]="${version_files[$version]}|$file"
            fi
        fi
    done
    
    # 检查冲突
    local conflict_found=0
    
    for version in "${!version_count[@]}"; do
        if [ ${version_count[$version]} -gt 1 ]; then
            ((conflicts++))
            conflict_found=1
            
            echo -e "${RED}发现冲突: 版本号 $version 重复 ${version_count[$version]} 次${NC}"
            
            # 分割文件列表
            IFS='|' read -ra conflict_files <<< "${version_files[$version]}"
            for file in "${conflict_files[@]}"; do
                echo -e "  ${RED}→${NC} $file"
            done
            
            echo ""
        fi
    done
    
    if [ $conflict_found -eq 0 ]; then
        echo -e "${GREEN}未发现版本号冲突${NC}"
        echo ""
    fi
}

# 检测版本号顺序
check_order() {
    print_separator
    echo -e "${YELLOW}检测版本号顺序...${NC}"
    echo ""
    
    local prev_version=""
    local order_errors=0
    
    for file in "${files[@]}"; do
        filename=$(basename "$file")
        
        if validate_version_format "$filename"; then
            version=$(extract_version "$filename")
            
            if [ -n "$prev_version" ]; then
                if [[ "$version" < "$prev_version" ]]; then
                    ((order_errors++))
                    echo -e "${RED}✗ 版本号顺序错误:${NC}"
                    echo -e "  前一个: $prev_version"
                    echo -e "  当前:   $version"
                    echo ""
                fi
            fi
            
            prev_version="$version"
        fi
    done
    
    if [ $order_errors -eq 0 ]; then
        echo -e "${GREEN}版本号顺序正确${NC}"
        echo ""
    else
        echo -e "${RED}发现 $order_errors 个顺序错误${NC}"
        echo ""
    fi
}

# 生成修复建议
generate_suggestions() {
    if [ $conflicts -gt 0 ]; then
        print_separator
        echo -e "${YELLOW}修复建议:${NC}"
        echo ""
        echo "1. 重命名冲突的迁移脚本，使用更大的版本号"
        echo "2. 使用以下命令生成新的版本号:"
        echo -e "   ${GREEN}date +\"V%Y.%m.%d.%H%M__description.sql\"${NC}"
        echo ""
        echo "3. 确保版本号按时间顺序递增"
        echo ""
        echo "4. 提交前运行冲突检测脚本验证"
        echo ""
    fi
}

# 生成报告
generate_report() {
    print_separator
    echo -e "${BLUE}检测报告${NC}"
    echo ""
    echo -e "总文件数:     $total_files"
    echo -e "格式正确:     ${GREEN}$valid_files${NC}"
    echo -e "格式错误:     ${RED}$invalid_files${NC}"
    echo -e "版本号冲突:   ${RED}$conflicts${NC}"
    echo ""
    
    if [ $invalid_files -eq 0 ] && [ $conflicts -eq 0 ]; then
        echo -e "${GREEN}✓ 所有检查通过${NC}"
        exit 0
    else
        echo -e "${RED}✗ 发现问题，请修复后重新检测${NC}"
        exit 1
    fi
}

# 主函数
main() {
    print_header
    check_directory
    scan_migrations
    check_format
    check_conflicts
    check_order
    generate_suggestions
    generate_report
}

# 运行主函数
main
