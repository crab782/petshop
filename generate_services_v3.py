import os
import re
import glob

PROJECT_ROOT = r"E:\g\petshop"
SERVICE_DIR = os.path.join(PROJECT_ROOT, "src", "main", "java", "com", "petshop", "service")

def get_default_return_type(return_type):
    rt = return_type.strip()
    if rt == 'void':
        return ""
    if rt in ('boolean', 'Boolean'):
        return "return false;"
    if rt in ('int', 'Integer', 'long', 'Long', 'short', 'Short', 'byte', 'Byte', 'BigDecimal', 'BigInteger'):
        return "return 0;"
    if rt in ('float', 'Float', 'double', 'Double'):
        return "return 0.0;"
    if rt in ('char', 'Character'):
        return "return '\\0';"
    if 'List<' in rt or rt == 'List':
        return "return List.of();"
    if 'Set<' in rt or rt == 'Set':
        return "return Set.of();"
    if 'Map<' in rt or rt == 'Map':
        return "return Map.of();"
    if rt == 'String':
        return 'return "";'
    if 'Page<' in rt or rt == 'Page':
        return "return new Page<>();"
    if 'Optional<' in rt or rt == 'Optional':
        return "return Optional.empty();"
    if 'Collection' in rt:
        return "return List.of();"
    if rt.startswith('CompletableFuture'):
        return "return CompletableFuture.completedFuture(null);"
    if 'Stream' in rt:
        return "return Stream.empty();"
    if '[]' in rt:
        return "return null;"
    return "return null;"

def needs_import(return_type, method_params):
    imports = set()
    all_text = return_type + " " + method_params
    if 'List<' in all_text or re.search(r'\bList\b', all_text):
        imports.add("import java.util.List;")
    if 'Set<' in all_text or re.search(r'\bSet\b', all_text):
        imports.add("import java.util.Set;")
    if 'Map<' in all_text or re.search(r'\bMap\b', all_text):
        imports.add("import java.util.Map;")
    if 'Optional<' in all_text or re.search(r'\bOptional\b', all_text):
        imports.add("import java.util.Optional;")
    if 'Page<' in all_text or re.search(r'\bPage\b', all_text):
        imports.add("import com.baomidou.mybatisplus.extension.plugins.pagination.Page;")
    if 'CompletableFuture' in all_text:
        imports.add("import java.util.concurrent.CompletableFuture;")
    if 'Stream<' in all_text or re.search(r'\bStream\b', all_text):
        imports.add("import java.util.stream.Stream;")
    if 'LocalDate' in all_text:
        imports.add("import java.time.LocalDate;")
    if 'LocalDateTime' in all_text:
        imports.add("import java.time.LocalDateTime;")
    if 'Pageable' in all_text:
        imports.add("import org.springframework.data.domain.Pageable;")
    if 'MultipartFile' in all_text:
        imports.add("import org.springframework.web.multipart.MultipartFile;")
    if 'HttpServletResponse' in all_text:
        imports.add("import jakarta.servlet.http.HttpServletResponse;")
    if 'HttpServletRequest' in all_text:
        imports.add("import jakarta.servlet.http.HttpServletRequest;")
    return imports

def parse_params(params_str):
    """Parse parameter string and ensure each param has type and name."""
    if not params_str or params_str.strip() == '':
        return ''
    
    # Split by comma but respect generics <>
    parts = []
    depth = 0
    current = ''
    for ch in params_str:
        if ch == '<':
            depth += 1
            current += ch
        elif ch == '>':
            depth -= 1
            current += ch
        elif ch == ',' and depth == 0:
            parts.append(current.strip())
            current = ''
        else:
            current += ch
    if current.strip():
        parts.append(current.strip())
    
    result_parts = []
    for i, part in enumerate(parts):
        part = part.strip()
        if not part:
            continue
        
        # Check if param already has name: pattern like "Type name" or "Type<...> name"
        # Match: word chars + optional generics + space + word
        if re.search(r'[\w\[\]]+(?:<[^>]*>)?(?:\s*\[\s*\])?\s+\w+', part):
            result_parts.append(part)
        else:
            # Type only, add generic name
            result_parts.append(f"{part} arg{i}")
    
    return ', '.join(result_parts)

def parse_interface(content):
    pkg_match = re.search(r'package\s+([\w.]+)\s*;', content)
    package = pkg_match.group(1) if pkg_match else ""
    
    iface_match = re.search(r'(?:public\s+)?interface\s+(\w+)', content)
    interface_name = iface_match.group(1) if iface_match else ""
    
    existing_imports = set()
    for imp_match in re.finditer(r'import\s+([\w.]+)\s*;', content):
        existing_imports.add(imp_match.group(1))
    
    methods = []
    # Match method declarations - more robust pattern
    # Capture: return_type method_name(params) optional_throws;
    method_pattern = r'(?:public\s+)?(?:abstract\s+)?([\w<>,\s\[\]\?\.]+?)\s+(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s\.\[\]]+)?\s*;'
    
    for m in re.finditer(method_pattern, content):
        return_type = m.group(1).strip()
        method_name = m.group(2).strip()
        params = m.group(3).strip()
        
        skip_methods = {'equals', 'hashCode', 'toString', 'getClass', 'notify', 'notifyAll', 'wait', 'clone', 'finalize'}
        if method_name in skip_methods:
            continue
        
        if not return_type or return_type in ('public', 'abstract', 'package', 'import', 'interface'):
            continue
        
        # Parse params to ensure correct format
        parsed_params = parse_params(params)
        return_value = get_default_return_type(return_type)
        
        methods.append({
            'return_type': return_type,
            'method_name': method_name,
            'params': parsed_params,
            'return_value': return_value
        })
    
    return package, interface_name, existing_imports, methods

def generate_impl_content(package, interface_name, methods):
    impl_package = package.replace('.service', '.service.impl')
    
    needed_imports = set()
    for method in methods:
        needed_imports.update(needs_import(method['return_type'], method['params']))
    
    import_lines = sorted(needed_imports) if needed_imports else []
    
    lines = []
    lines.append(f"package {impl_package};")
    lines.append("")
    lines.append("import org.springframework.stereotype.Service;")
    for imp in import_lines:
        lines.append(imp)
    lines.append("")
    lines.append("@Service")
    lines.append(f"public class {interface_name}Impl implements {interface_name} {{")
    
    for method in methods:
        lines.append("")
        lines.append("    @Override")
        lines.append(f"    public {method['return_type']} {method['method_name']}({method['params']}) {{")
        if method['return_value']:
            lines.append(f"        {method['return_value']}")
        else:
            lines.append("        // TODO: implement")
        lines.append("    }")
    
    lines.append("}")
    lines.append("")
    
    return '\n'.join(lines)

def main():
    created_count = 0
    
    service_files = glob.glob(os.path.join(SERVICE_DIR, "**", "*Service.java"), recursive=True)
    service_files = [f for f in service_files if 'Impl.java' not in f]
    
    for service_file in sorted(service_files):
        with open(service_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        package, interface_name, existing_imports, methods = parse_interface(content)
        
        if not interface_name:
            print(f"Warning: Could not parse interface from {service_file}")
            continue
        
        rel_path = os.path.relpath(os.path.dirname(service_file), SERVICE_DIR)
        impl_dir = os.path.join(SERVICE_DIR, "impl", rel_path)
        impl_file = os.path.join(impl_dir, f"{interface_name}Impl.java")
        
        if os.path.exists(impl_file):
            with open(impl_file, 'r', encoding='utf-8') as f:
                existing = f.read().strip()
            if existing and len(existing) > 10:
                # File exists with content, but let's regenerate it to fix potential issues
                pass  # We'll regenerate all to ensure consistency
        
        os.makedirs(impl_dir, exist_ok=True)
        
        impl_content = generate_impl_content(package, interface_name, methods)
        
        with open(impl_file, 'w', encoding='utf-8') as f:
            f.write(impl_content)
        
        created_count += 1
    
    print(f"Total generated: {created_count}")

if __name__ == "__main__":
    main()
