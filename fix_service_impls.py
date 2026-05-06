#!/usr/bin/env python
"""
批量修复 ServiceImpl 文件的导入问题
"""
import os
import re
from pathlib import Path

def find_class_in_codebase(class_name: str, base_path: str) -> str | None:
    """在代码库中查找类定义并返回其包路径"""
    for root, dirs, files in os.walk(base_path):
        # 跳过 test 目录和 target 目录
        if 'test' in root or 'target' in root:
            continue
        for file in files:
            if file.endswith('.java'):
                file_path = os.path.join(root, file)
                try:
                    with open(file_path, 'r', encoding='utf-8') as f:
                        content = f.read()
                        # 查找类或接口定义
                        if re.search(rf'(class|interface|enum)\s+{class_name}\s', content):
                            # 提取包名
                            pkg_match = re.search(r'package\s+([\w.]+);', content)
                            if pkg_match:
                                return pkg_match.group(1)
                except Exception:
                    pass
    return None

def fix_imports_in_file(file_path: str, base_path: str) -> bool:
    """修复单个文件的导入"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        lines = content.split('\n')
        
        # 提取包名
        package_line = None
        for line in lines:
            if line.startswith('package '):
                package_line = line
                break
        
        if not package_line:
            return False
        
        # 查找所有缺失的类引用
        missing_classes = set()
        
        # 查找方法签名中的类名
        for line in lines:
            # 跳过 import 和 package 行
            if line.strip().startswith('import ') or line.strip().startswith('package '):
                continue
            # 查找类名（大写字母开头的单词）
            class_matches = re.findall(r'\b([A-Z][a-zA-Z0-9]*(?:DTO|Request|Response|Service|Exception|Config|Stats|Result|Page))\b', line)
            for class_name in class_matches:
                # 排除常见的 Java 类和 Spring 类
                if class_name not in ['String', 'Integer', 'Long', 'Boolean', 'List', 'Map', 'Set', 'Optional', 
                                     'Service', 'Override', 'Autowired', 'RestController', 'RequestMapping',
                                     'GetMapping', 'PostMapping', 'PutMapping', 'DeleteMapping', 'RequestBody',
                                     'PathVariable', 'RequestParam', 'ResponseEntity', 'CompletableFuture',
                                     'Page', 'Supplier', 'DateTimeFormatter', 'LocalDate', 'LocalDateTime',
                                     'BigDecimal', 'InputStream', 'OutputStream', 'MultipartFile',
                                     'Transaction', 'Transactional', 'Valid', 'NotNull', 'NotBlank',
                                     'JsonFormat', 'JsonProperty', 'JsonIgnore', 'JsonInclude',
                                     'Slf4j', 'Data', 'Builder', 'NoArgsConstructor', 'AllArgsConstructor']:
                    missing_classes.add(class_name)
        
        # 提取已有的导入
        existing_imports = set()
        for line in lines:
            if line.strip().startswith('import '):
                import_match = re.search(r'import\s+[\w.]+\.(\w+);', line)
                if import_match:
                    existing_imports.add(import_match.group(1))
        
        # 找出需要添加的导入
        imports_to_add = []
        for class_name in missing_classes:
            if class_name not in existing_imports:
                # 查找类的包路径
                package = find_class_in_codebase(class_name, base_path)
                if package:
                    imports_to_add.append(f'import {package}.{class_name};')
        
        if not imports_to_add:
            return False
        
        # 在 package 行后添加导入
        new_lines = []
        for i, line in enumerate(lines):
            new_lines.append(line)
            if line.startswith('package ') and i < len(lines) - 1:
                # 添加空行和新的导入
                new_lines.append('')
                for imp in sorted(imports_to_add):
                    new_lines.append(imp)
                new_lines.append('')
        
        new_content = '\n'.join(new_lines)
        
        if new_content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            return True
        
        return False
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False

def main():
    base_path = 'src/main/java/com/petshop'
    impl_path = os.path.join(base_path, 'service', 'impl')
    
    fixed_count = 0
    total_count = 0
    
    for root, dirs, files in os.walk(impl_path):
        for file in files:
            if file.endswith('ServiceImpl.java'):
                file_path = os.path.join(root, file)
                total_count += 1
                if fix_imports_in_file(file_path, base_path):
                    fixed_count += 1
                    print(f"Fixed: {file_path}")
    
    print(f"\nCompleted: Fixed {fixed_count}/{total_count} files")

if __name__ == '__main__':
    main()
