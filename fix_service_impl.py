#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
批量修复 ServiceImpl 文件的 self-import 和缺失 import 问题
"""

import os
import re
from pathlib import Path
from typing import Dict, List, Set, Tuple

# 项目根目录
PROJECT_ROOT = r"e:\g\petshop"
SRC_DIR = os.path.join(PROJECT_ROOT, "src", "main", "java", "com", "petshop")

# 统计信息
stats = {
    "total_files": 0,
    "fixed_files": 0,
    "self_imports_removed": 0,
    "missing_imports_added": 0,
    "files_with_self_import": [],
    "files_with_missing_import": []
}

# 常见需要导入的类及其完整包路径
COMMON_IMPORTS = {
    "ApiResponse": "com.petshop.common.Response",
    "PageResult": "com.petshop.common.PageResult",
    "IPage": "com.baomidou.mybatisplus.core.metadata.IPage",
    "BigDecimal": "java.math.BigDecimal",
    "Page": "com.baomidou.mybatisplus.extension.plugins.pagination.Page",
    "LambdaQueryWrapper": "com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper",
    "StringUtils": "org.apache.commons.lang3.StringUtils",
    "LocalDateTime": "java.time.LocalDateTime",
    "LocalDate": "java.time.LocalDate",
    "Autowired": "org.springframework.beans.factory.annotation.Autowired",
    "RestController": "org.springframework.web.bind.annotation.RestController",
    "Service": "org.springframework.stereotype.Service",
    "Transactional": "org.springframework.transaction.annotation.Transactional",
    "Slf4j": "lombok.extern.slf4j.Slf4j",
    "Data": "lombok.Data",
    "Builder": "lombok.Builder",
    "AllArgsConstructor": "lombok.AllArgsConstructor",
    "NoArgsConstructor": "lombok.NoArgsConstructor",
    "DataAccessException": "org.springframework.dao.DataAccessException",
    "IllegalArgumentException": "java.lang.IllegalArgumentException",
    "IllegalStateException": "java.lang.IllegalStateException",
    "Objects": "java.util.Objects",
    "Optional": "java.util.Optional",
    "Collectors": "java.util.stream.Collectors",
    "Arrays": "java.util.Arrays",
    "List": "java.util.List",
    "ArrayList": "java.util.ArrayList",
    "Map": "java.util.Map",
    "HashMap": "java.util.HashMap",
    "Set": "java.util.Set",
    "HashSet": "java.util.HashSet",
    "Date": "java.util.Date",
    "UUID": "java.util.UUID",
    "Comparator": "java.util.Comparator",
    "StreamSupport": "java.util.stream.StreamSupport",
}

def find_service_impl_files() -> List[str]:
    """查找所有 ServiceImpl 文件"""
    service_impl_files = []
    
    for root, dirs, files in os.walk(SRC_DIR):
        # 跳过 impl 目录下的 impl 子目录（重复的）
        if 'impl' in root and root.endswith('\\impl\\impl'):
            continue
            
        for file in files:
            if file.endswith('ServiceImpl.java'):
                file_path = os.path.join(root, file)
                service_impl_files.append(file_path)
    
    return service_impl_files

def analyze_file(file_path: str) -> Tuple[List[str], List[str], bool]:
    """
    分析文件，返回：
    - 需要移除的 self-import 列表
    - 需要添加的缺失 import 列表
    - 是否有修改
    """
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
        lines = content.split('\n')
    
    # 获取文件名（不含扩展名）
    file_name = os.path.basename(file_path).replace('.java', '')
    
    # 获取包名
    package_name = ""
    for line in lines:
        if line.strip().startswith('package '):
            package_name = line.strip().replace('package ', '').replace(';', '').strip()
            break
    
    # 1. 查找 self-import
    self_imports_to_remove = []
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith('import ') and file_name in stripped:
            # 检查是否是自身类的 import
            if f'import {package_name}.{file_name};' in stripped or \
               f'import {package_name};' in stripped and file_name in stripped:
                self_imports_to_remove.append((i, line))
    
    # 2. 查找已存在的 import
    existing_imports = set()
    import_end_line = 0
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith('import '):
            # 提取类名
            match = re.search(r'import\s+([\w.]+);', stripped)
            if match:
                full_import = match.group(1)
                existing_imports.add(full_import)
                existing_imports.add(full_import.split('.')[-1])  # 简单类名
        elif stripped.startswith('public ') or stripped.startswith('abstract '):
            if 'class' in stripped or 'interface' in stripped:
                import_end_line = i
                break
    
    # 3. 查找缺失的 import
    missing_imports = []
    
    # 扫描文件中使用的类
    used_classes = set()
    for line in lines:
        # 跳过 import 和 package 行
        if line.strip().startswith('import ') or line.strip().startswith('package '):
            continue
        
        # 查找大写字母开头的类名（可能是需要导入的类）
        potential_classes = re.findall(r'\b([A-Z][a-zA-Z0-9]*)\b', line)
        for cls in potential_classes:
            if cls in COMMON_IMPORTS and cls not in existing_imports:
                # 检查是否在注释或字符串中
                if not (line.strip().startswith('//') or '/*' in line):
                    used_classes.add(cls)
    
    # 添加缺失的 import
    for cls in sorted(used_classes):
        if cls in COMMON_IMPORTS:
            full_import = COMMON_IMPORTS[cls]
            if full_import not in existing_imports and cls not in existing_imports:
                missing_imports.append(f'import {full_import};')
    
    has_modifications = len(self_imports_to_remove) > 0 or len(missing_imports) > 0
    
    return self_imports_to_remove, missing_imports, has_modifications

def fix_file(file_path: str) -> bool:
    """修复文件的 import 问题"""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
        lines = content.split('\n')
    
    self_imports, missing_imports, has_modifications = analyze_file(file_path)
    
    if not has_modifications:
        return False
    
    # 1. 移除 self-import（从后往前删除，避免索引问题）
    for line_num, line in reversed(self_imports):
        if 0 <= line_num < len(lines):
            lines.pop(line_num)
            stats["self_imports_removed"] += 1
    
    # 2. 添加缺失的 import
    if missing_imports:
        # 找到插入位置（最后一个 import 之后，类声明之前）
        insert_pos = 0
        for i, line in enumerate(lines):
            if line.strip().startswith('import '):
                insert_pos = i + 1
            elif line.strip().startswith('public ') or line.strip().startswith('abstract '):
                if 'class' in line or 'interface' in line:
                    break
        
        # 插入缺失的 import
        for i, import_stmt in enumerate(sorted(missing_imports)):
            lines.insert(insert_pos + i, import_stmt)
        
        stats["missing_imports_added"] += len(missing_imports)
    
    # 3. 写回文件
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write('\n'.join(lines))
    
    return True

def main():
    print("=" * 80)
    print("开始批量修复 ServiceImpl 文件")
    print("=" * 80)
    
    # 查找所有 ServiceImpl 文件
    service_impl_files = find_service_impl_files()
    stats["total_files"] = len(service_impl_files)
    
    print(f"\n找到 {len(service_impl_files)} 个 ServiceImpl 文件")
    
    # 逐个修复
    for i, file_path in enumerate(service_impl_files, 1):
        rel_path = os.path.relpath(file_path, PROJECT_ROOT)
        print(f"[{i}/{len(service_impl_files)}] 处理：{rel_path}")
        
        try:
            if fix_file(file_path):
                stats["fixed_files"] += 1
                
                # 记录有 self-import 的文件
                self_imports, missing_imports, _ = analyze_file(file_path + ".bak" if os.path.exists(file_path + ".bak") else file_path)
                
        except Exception as e:
            print(f"  错误：{e}")
    
    # 打印统计信息
    print("\n" + "=" * 80)
    print("修复完成！统计信息：")
    print("=" * 80)
    print(f"总文件数：{stats['total_files']}")
    print(f"修复文件数：{stats['fixed_files']}")
    print(f"移除 self-import 数量：{stats['self_imports_removed']}")
    print(f"添加缺失 import 数量：{stats['missing_imports_added']}")
    print("=" * 80)
    
    return stats

if __name__ == "__main__":
    main()
