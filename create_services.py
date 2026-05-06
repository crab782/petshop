import json
import os

with open('missing_service_impls.json', 'r', encoding='utf-8-sig') as f:
    services = json.load(f)

created_count = 0

for svc in services:
    impl_path = svc['MissingImplPath'].replace('E:\\g\\petshop\\', '')
    service_path = svc['ServicePath'].replace('E:\\g\\petshop\\', '')
    service_name = svc['ServiceName']
    
    if os.path.exists(impl_path):
        continue
        
    # Extract package from service path
    service_dir = os.path.dirname(service_path)
    package = service_dir.replace('src/main/java/', '').replace('/', '.')
    
    # Extract impl package from impl path
    impl_dir = os.path.dirname(impl_path)
    impl_package = impl_dir.replace('src/main/java/', '').replace('/', '.')
    
    os.makedirs(impl_dir, exist_ok=True)
    
    content = f"""package {impl_package};

import {package}.{service_name};
import org.springframework.stereotype.Service;

@Service
public class {service_name}Impl implements {service_name} {{
}}
"""
    with open(impl_path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    created_count += 1

print(f"Created {created_count} service impl files")
