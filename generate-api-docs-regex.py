import os
import re
import json
from datetime import datetime

# 读取配置文件
with open('api-doc-generator-config.json', 'r', encoding='utf-8') as f:
    config = json.load(f)

# API模块定义
api_modules = config['api_modules']

# 控制器文件路径
controller_dir = 'src/main/java/com/petshop/controller/api'

# 使用正则表达式解析Java控制器文件，提取API接口信息
def parse_controller_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    api_annotations = []
    
    # 提取类级别的@RequestMapping注解
    class_request_mapping = re.search(r'@RequestMapping\(\s*"([^"]+)"\s*\)', content)
    base_path = class_request_mapping.group(1) if class_request_mapping else ''
    
    # 提取所有方法，包括多行注解
    # 匹配模式：@Operation注解 + HTTP方法注解 + public方法定义
    pattern = r'(@Operation\([\s\S]*?\)\s*)?(@(GetMapping|PostMapping|PutMapping|DeleteMapping|PatchMapping)\([\s\S]*?\)\s*)+public\s+([\s\S]*?)\s+([a-zA-Z0-9_]+)\s*\(([\s\S]*?)\)'
    methods = re.findall(pattern, content, re.DOTALL)
    
    for method_match in methods:
        operation_annotation = method_match[0]
        http_annotations = method_match[1]
        http_method = method_match[2]
        return_type = method_match[3]
        method_name = method_match[4]
        params = method_match[5]
        
        if not http_method:
            continue
        
        # 提取API路径
        api_path = ''
        http_mapping = re.search(r'@(GetMapping|PostMapping|PutMapping|DeleteMapping|PatchMapping)\(\s*"([^"]*)"\s*\)', http_annotations)
        if http_mapping:
            api_path = http_mapping.group(2)
        
        # 提取Operation注解的summary和description
        operation_summary = ''
        operation_description = ''
        
        if operation_annotation:
            operation_summary_match = re.search(r'@Operation\([\s\S]*?summary\s*=\s*"([^"]+)"', operation_annotation, re.DOTALL)
            if operation_summary_match:
                operation_summary = operation_summary_match.group(1)
            
            operation_description_match = re.search(r'@Operation\([\s\S]*?description\s*=\s*"([^"]+)"', operation_annotation, re.DOTALL)
            if operation_description_match:
                operation_description = operation_description_match.group(1)
        
        # 提取参数信息
        param_list = []
        param_matches = re.findall(r'(@[A-Za-z]+)\s+([^\s]+)\s+([a-zA-Z0-9_]+)', params)
        for param_match in param_matches:
            param_annotation = param_match[0]
            param_type = param_match[1]
            param_name = param_match[2]
            
            param_list.append({
                'name': param_name,
                'type': param_type,
                'annotations': [param_annotation]
            })
        
        # 构建完整路径
        full_path = base_path
        if api_path:
            if not api_path.startswith('/'):
                api_path = '/' + api_path
            full_path = base_path + api_path
        
        api_annotations.append({
            'http_method': http_method,
            'path': full_path,
            'summary': operation_summary,
            'description': operation_description,
            'params': param_list,
            'return_type': return_type
        })
    
    return api_annotations

# 生成API文档函数
def generate_api_doc(module):
    print(f"开始生成 {module['name']} 模块的API文档...")
    
    # 查找对应的控制器文件
    controller_file = None
    for file in os.listdir(controller_dir):
        if file.lower().startswith(module['name'].lower()) and file.endswith('Controller.java'):
            controller_file = os.path.join(controller_dir, file)
            break
    
    if not controller_file:
        print(f"未找到 {module['name']} 模块的控制器文件")
        return module['name']
    
    # 解析控制器文件，提取API接口信息
    api_annotations = parse_controller_file(controller_file)
    
    # 生成文档内容
    doc_content = f"""# {module['description']} API文档

## 概述
本文档包含{module['description']}的所有API接口定义，用于指导Go语言版本的实现。

## 接口列表

"""
    
    # 添加API接口列表
    for i, api in enumerate(api_annotations, 1):
        doc_content += f"### {i}. {api['summary'] or '未命名接口'}\n\n"
        doc_content += f"| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |\n"
        doc_content += f"|---------|------|----------|----------|----------|\n"
        
        # 构建请求参数描述
        params_desc = []
        for param in api['params']:
            if 'RequestBody' in param['annotations'][0]:
                params_desc.append(f"请求体: {param['type']}")
            elif 'PathVariable' in param['annotations'][0]:
                params_desc.append(f"路径参数: {param['name']} ({param['type']})")
            elif 'RequestParam' in param['annotations'][0]:
                params_desc.append(f"查询参数: {param['name']} ({param['type']})")
        params_str = '<br>'.join(params_desc) if params_desc else '无'
        
        # 构建成功响应描述
        response_desc = f"{api['return_type']}"
        
        doc_content += f"| {api['path']} | {api['http_method']} | {api['description'] or '无描述'} | {params_str} | {response_desc} |\n\n"
    
    # 添加技术实现要点
    doc_content += """
## 技术实现要点
- 使用标准HTTP方法
- 响应格式统一为JSON
- 错误处理遵循HTTP状态码规范
- 支持Go语言标准库实现
- 认证机制：JWT token
- 权限控制：基于角色的访问控制

"""
    
    # 添加生成时间
    doc_content += f"生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
    
    # 确保输出目录存在
    output_dir = os.path.dirname(module['output_file'])
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
    
    # 写入文档文件
    with open(module['output_file'], 'w', encoding='utf-8') as f:
        f.write(doc_content)
    
    print(f"{module['name']} 模块的API文档生成完成: {module['output_file']}")
    return module['name']

if __name__ == '__main__':
    print("开始生成API文档...")
    
    # 生成各个模块的API文档
    results = []
    for module in api_modules:
        results.append(generate_api_doc(module))
    
    print("\nAPI文档生成完成！")
    print(f"生成的模块: {', '.join(results)}")
    
    # 生成整合文档
    print("\n开始生成整合文档...")
    
    integrated_content = """# 完整API文档

## 项目概述
宠物服务平台API接口文档，包含认证、用户、商家、管理员和公共模块的所有接口。

## 模块列表

"""
    
    for module in api_modules:
        integrated_content += f"- [{module['description']}]({module['output_file']})\n"
    
    integrated_content += f"\n生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"
    
    with open('docs/api/complete-api.md', 'w', encoding='utf-8') as f:
        f.write(integrated_content)
    
    print("整合文档生成完成: docs/api/complete-api.md")
    print("\n所有API文档生成任务已完成！")
