#!/usr/bin/env python3
"""Compare Java interface list (markdown) with Go Gin router.go routes."""
import re
import sys

def parse_java(path):
    routes = set()
    with open(path, encoding='utf-8') as f:
        for line in f:
            if not line.strip().startswith('|'):
                continue
            cols = [c.strip().strip('`') for c in line.strip().strip('|').split('|')]
            if len(cols) < 6:
                continue
            method = None
            url = None
            for c in cols:
                if c in ('GET', 'POST', 'PUT', 'DELETE', 'PATCH'):
                    method = c
                if c.startswith('/') and url is None:
                    url = c
            if method and url:
                url = re.sub(r'\{[^}]+\}', ':id', url)
                url = re.sub(r':[A-Za-z_]+', ':id', url)
                routes.add((method, url))
    return routes

def parse_go(path):
    routes = set()
    group_prefix = {}
    with open(path, encoding='utf-8') as f:
        for line in f:
            # group definition: var := something.Group("prefix") or var = ...
            m = re.search(r'(\w+)\s*:?=\s*\w+\.Group\("([^"]*)"\)', line)
            if m:
                varname = m.group(1)
                prefix = m.group(2)
                # if base var known, prepend
                # find base variable before .Group
                base_m = re.search(r'(\w+)\.Group\(', line)
                base = base_m.group(1) if base_m else None
                if base and base in group_prefix and base != varname:
                    prefix = group_prefix[base] + prefix
                elif base == 'router':
                    pass
                group_prefix[varname] = prefix
                continue
            # route registration: var.METHOD("path", ...)
            m = re.search(r'(\w+)\.(GET|POST|PUT|DELETE|PATCH)\("([^"]*)"', line)
            if m:
                varname = m.group(1)
                method = m.group(2)
                rel = m.group(3)
                prefix = group_prefix.get(varname, '')
                full = prefix + rel
                # collapse double slashes
                full = re.sub(r'//+', '/', full)
                full = re.sub(r':[A-Za-z_]+', ':id', full)
                routes.add((method, full))
    return routes

def main():
    if len(sys.argv) < 3:
        print("usage: compare_routes.py <module> <java-md> [router.go]")
        sys.exit(1)
    module = sys.argv[1]
    java_routes = parse_java(sys.argv[2])
    go_routes = parse_go(sys.argv[3] if len(sys.argv) > 3 else 'internal/api/router.go')
    missing = java_routes - go_routes
    print(f"Module: {module}")
    print(f"Java routes: {len(java_routes)}")
    print(f"Go routes:   {len(go_routes)} (all)")
    print(f"Missing in Go: {len(missing)}")
    for m, u in sorted(missing)[:50]:
        print(f"  MISSING {m} {u}")

if __name__ == '__main__':
    main()
