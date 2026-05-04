# Fix Build Errors After Element Plus Migration Spec

## Why
在完成Element Plus到Tailwind CSS + shadcn/ui的迁移后，构建仍然存在错误。需要修复这些错误以确保前端项目能够成功编译。

## What Changes
- 修复缺失的API导出
- 修复缺失的图标导入
- 修复TypeScript编译错误
- 验证构建成功通过

## Impact
- Affected specs: element-plus-to-tailwind-migration
- Affected code: src/api/*.ts, src/views/**/*.vue, src/components/**/*.vue

## MODIFIED Requirements
### Requirement: Build Successfully
The frontend project SHALL compile without errors when running `npm run build`.

#### Scenario: Successful build
- **WHEN** user runs `npm run build`
- **THEN** the build completes with zero errors

## Migration Approach
1. Run `npm run build` to identify all errors
2. Fix missing API exports by adding stub functions
3. Fix missing icon imports by correcting Lucide icon names
4. Fix TypeScript compilation errors
5. Re-run build to verify
