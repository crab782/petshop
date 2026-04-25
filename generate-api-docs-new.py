import os
import re
import json
from datetime import datetime
import javalang

# 读取配置文件
with open('api-doc-generator-config.json', 'r', encoding='utf-8') as f:
    config = json.load(f)

# API模块定义
api_modules = config['api_modules']

# 控制器文件路径
controller_dir = 'src/main/java/com/petshop/controller/api'

# 解析Java控制器文件，提取API接口信息
def parse_controller_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 使用javalang解析Java代码
    try:
        tree = javalang.parse.parse(content)
    except Exception as e:
        print(f"解析文件 {file_path} 失败: {e}")
        return []
    
    api_annotations = []
    
    # 遍历所有类
    for path, node in tree.filter(javalang.tree.ClassDeclaration):
        # 检查是否有@RestController注解
        has_rest_controller = False
        for annotation in node.annotations:
            if annotation.name == 'RestController':
                has_rest_controller = True
                break
        
        if not has_rest_controller:
            continue
        
        # 获取@RequestMapping注解的值
        base_path = ''
        for annotation in node.annotations:
            if annotation.name == 'RequestMapping':
                # 尝试获取注解参数
                try:
                    if hasattr(annotation, 'arguments') and annotation.arguments:
                        # 处理直接的字符串参数
                        if isinstance(annotation.arguments[0], javalang.tree.Literal):
                            base_path = annotation.arguments[0].value.strip('"')
                        # 处理键值对参数
                        else:
                            for arg in annotation.arguments:
                                if isinstance(arg, javalang.tree.AnnotationElement):
                                    if arg.name == 'value' or arg.name == 'path':
                                        if isinstance(arg.value, javalang.tree.Literal):
                                            base_path = arg.value.value.strip('"')
                except Exception:
                    pass
        
        # 遍历所有方法
        for method in node.methods:
            # 检查是否有HTTP方法注解
            http_method = None
            api_path = ''
            operation_summary = ''
            operation_description = ''
            
            # 提取方法上的注解
            for annotation in method.annotations:
                # HTTP方法注解
                if annotation.name in ['GetMapping', 'PostMapping', 'PutMapping', 'DeleteMapping', 'PatchMapping']:
                    http_method = annotation.name.replace('Mapping', '')
                    # 尝试获取注解参数
                    try:
                        if hasattr(annotation, 'arguments') and annotation.arguments:
                            # 处理直接的字符串参数
                            if isinstance(annotation.arguments[0], javalang.tree.Literal):
                                api_path = annotation.arguments[0].value.strip('"')
                            # 处理键值对参数
                            else:
                                for arg in annotation.arguments:
                                    if isinstance(arg, javalang.tree.AnnotationElement):
                                        if arg.name == 'value' or arg.name == 'path':
                                            if isinstance(arg.value, javalang.tree.Literal):
                                                api_path = arg.value.value.strip('"')
                    except Exception:
                        pass
                # Operation注解（Swagger）
                elif annotation.name == 'Operation':
                    # 尝试获取注解参数
                    try:
                        if hasattr(annotation, 'arguments') and annotation.arguments:
                            for arg in annotation.arguments:
                                if isinstance(arg, javalang.tree.AnnotationElement):
                                    if arg.name == 'summary':
                                        if isinstance(arg.value, javalang.tree.Literal):
                                            operation_summary = arg.value.value.strip('"')
                                    elif arg.name == 'description':
                                        if isinstance(arg.value, javalang.tree.Literal):
                                            operation_description = arg.value.value.strip('"')
                    except Exception:
                        pass
            
            if http_method:
                full_path = base_path
                if api_path:
                    if not api_path.startswith('/'):
                        api_path = '/' + api_path
                    full_path = base_path + api_path
                
                # 提取参数信息
                params = []
                for param in method.parameters:
                    param_name = param.name
                    param_type = param.type.name if hasattr(param.type, 'name') else str(param.type)
                    
                    # 检查参数上的注解
                    param_annotations = []
                    for annotation in param.annotations:
                        param_annotations.append(annotation.name)
                    
                    params.append({
                        'name': param_name,
                        'type': param_type,
                        'annotations': param_annotations
                    })
                
                # 提取返回类型
                return_type = method.return_type.name if hasattr(method.return_type, 'name') else str(method.return_type)
                
                api_annotations.append({
                    'http_method': http_method,
                    'path': full_path,
                    'summary': operation_summary,
                    'description': operation_description,
                    'params': params,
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
            if 'RequestBody' in param['annotations']:
                params_desc.append(f"请求体: {param['type']}")
            elif 'PathVariable' in param['annotations']:
                params_desc.append(f"路径参数: {param['name']} ({param['type']})")
            elif 'RequestParam' in param['annotations']:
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
