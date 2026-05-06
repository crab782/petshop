import os
import re
import glob

PROJECT_ROOT = r"E:\g\petshop"
SERVICE_DIR = os.path.join(PROJECT_ROOT, "src", "main", "java", "com", "petshop", "service")

def get_default_return_type(return_type):
    """Determine default return value based on return type."""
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
    return "return null;"

def needs_import(return_type, method_params):
    """Determine what additional imports are needed."""
    imports = set()
    all_text = return_type + " " + method_params
    if 'List<' in all_text or all_text.strip() == 'List':
        imports.add("import java.util.List;")
    if 'Set<' in all_text or all_text.strip() == 'Set':
        imports.add("import java.util.Set;")
    if 'Map<' in all_text or all_text.strip() == 'Map':
        imports.add("import java.util.Map;")
    if 'Optional<' in all_text or all_text.strip() == 'Optional':
        imports.add("import java.util.Optional;")
    if 'Page<' in all_text or all_text.strip() == 'Page':
        imports.add("import com.baomidou.mybatisplus.extension.plugins.pagination.Page;")
    if 'CompletableFuture' in all_text:
        imports.add("import java.util.concurrent.CompletableFuture;")
    if 'Stream<' in all_text:
        imports.add("import java.util.stream.Stream;")
    return imports

def parse_interface(content):
    """Parse a Java interface file and extract package, interface name, imports, and methods."""
    # Extract package
    pkg_match = re.search(r'package\s+([\w.]+)\s*;', content)
    package = pkg_match.group(1) if pkg_match else ""
    
    # Extract interface name
    iface_match = re.search(r'(?:public\s+)?interface\s+(\w+)', content)
    interface_name = iface_match.group(1) if iface_match else ""
    
    # Extract existing imports
    existing_imports = set()
    for imp_match in re.finditer(r'import\s+([\w.]+)\s*;', content):
        existing_imports.add(imp_match.group(1))
    
    # Extract methods
    methods = []
    # Pattern to match method declarations
    method_pattern = r'(?:public\s+)?(?:abstract\s+)?([\w<>,\s\[\]\?\.]+?)\s+(\w+)\s*\(([^)]*)\)\s*(?:throws\s+[\w,\s\.\[\]]+)?\s*;'
    
    for m in re.finditer(method_pattern, content):
        return_type = m.group(1).strip()
        method_name = m.group(2).strip()
        params = m.group(3).strip()
        
        # Skip Object methods
        skip_methods = {'equals', 'hashCode', 'toString', 'getClass', 'notify', 'notifyAll', 'wait', 'clone', 'finalize'}
        if method_name in skip_methods:
            continue
        
        # Skip if return type looks like it's not a valid type (probably a false match)
        if not return_type or return_type in ('public', 'abstract', 'package', 'import', 'interface'):
            continue
        
        return_value = get_default_return_type(return_type)
        
        methods.append({
            'return_type': return_type,
            'method_name': method_name,
            'params': params,
            'return_value': return_value
        })
    
    return package, interface_name, existing_imports, methods

def generate_impl_content(package, interface_name, methods):
    """Generate the implementation class content."""
    # Determine impl package
    impl_package = package.replace('.service', '.service.impl')
    
    # Collect all needed imports
    needed_imports = set()
    for method in methods:
        needed_imports.update(needs_import(method['return_type'], method['params']))
    
    # Build imports section
    import_lines = sorted(needed_imports) if needed_imports else []
    
    # Build class
    lines = []
    lines.append(f"package {impl_package};")
    lines.append("")
    
    # Standard imports
    lines.append("import org.springframework.stereotype.Service;")
    for imp in import_lines:
        lines.append(imp)
    lines.append("")
    
    lines.append("@Service")
    lines.append(f"public class {interface_name}Impl implements {interface_name} {{")
    
    for i, method in enumerate(methods):
        lines.append("")
        lines.append("    @Override")
        
        # Format params - ensure parameter names exist
        params = method['params']
        if params and 'arg' not in params and params.strip() and not re.search(r'\w+\s+\w+', params):
            # Parameters without names, add names
            param_parts = params.split(',')
            named_parts = []
            for j, p in enumerate(param_parts):
                p = p.strip()
                if p and not re.search(r'\w+\s+\w+', p):
                    # Type only, no name
                    named_parts.append(f"{p} arg{j}")
                else:
                    named_parts.append(p)
            params = ', '.join(named_parts)
        
        lines.append(f"    public {method['return_type']} {method['method_name']}({params}) {{")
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
    
    # Find all Service interface files
    service_files = glob.glob(os.path.join(SERVICE_DIR, "**", "*Service.java"), recursive=True)
    
    # Filter out Impl files
    service_files = [f for f in service_files if 'Impl.java' not in f]
    
    for service_file in sorted(service_files):
        # Read interface
        with open(service_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        package, interface_name, existing_imports, methods = parse_interface(content)
        
        if not interface_name:
            print(f"Warning: Could not parse interface from {service_file}")
            continue
        
        # Calculate impl file path
        rel_path = os.path.relpath(os.path.dirname(service_file), SERVICE_DIR)
        impl_dir = os.path.join(SERVICE_DIR, "impl", rel_path)
        impl_file = os.path.join(impl_dir, f"{interface_name}Impl.java")
        
        # Check if impl already exists and has content
        if os.path.exists(impl_file):
            with open(impl_file, 'r', encoding='utf-8') as f:
                existing = f.read().strip()
            if existing and len(existing) > 10:
                continue  # Skip non-empty existing files
        
        # Create impl directory
        os.makedirs(impl_dir, exist_ok=True)
        
        # Generate and write impl
        impl_content = generate_impl_content(package, interface_name, methods)
        
        with open(impl_file, 'w', encoding='utf-8') as f:
            f.write(impl_content)
        
        created_count += 1
        print(f"Created: {os.path.relpath(impl_file, PROJECT_ROOT)}")
    
    print(f"\nTotal created/updated: {created_count}")

if __name__ == "__main__":
    main()
