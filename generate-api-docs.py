import json
import os
import multiprocessing
from datetime import datetime

# 读取配置文件
with open('api-doc-generator-config.json', 'r', encoding='utf-8') as f:
    config = json.load(f)

# API模块定义
api_modules = config['api_modules']

# 模拟API文档生成函数
def generate_api_doc(module):
    print(f"开始生成 {module['name']} 模块的API文档...")
    
    # 模拟生成过程
    import time
    time.sleep(2)  # 模拟处理时间
    
    # 生成文档内容
    doc_content = f"""# {module['description']} API文档

## 概述
本文档包含{module['description']}的所有API接口定义，用于指导Go语言版本的实现。

## 接口列表

### 1. 示例接口

| API路径 | 方法 | 功能描述 | 请求参数 | 成功响应 |
|---------|------|----------|----------|----------|
| `/api/{module['name']}/example` | GET | 示例接口 | 无 | `{{"success": true, "data": "example"}}` |

## 技术实现要点
- 使用标准HTTP方法
- 响应格式统一为JSON
- 错误处理遵循HTTP状态码规范
- 支持Go语言标准库实现

生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
"""
    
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
    print("开始并行生成API文档...")
    
    # 使用多进程并行处理
    with multiprocessing.Pool(processes=config['parallel_processing']['max_workers']) as pool:
        results = pool.map(generate_api_doc, api_modules)
    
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
