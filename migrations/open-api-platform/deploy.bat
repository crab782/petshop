@echo off
REM =====================================================
REM 开放API平台数据库迁移脚本 - Windows PowerShell
REM =====================================================

echo ========================================
echo 开放API平台数据库迁移
echo ========================================
echo.

REM 设置数据库连接信息
set DB_HOST=localhost
set DB_PORT=3306
set DB_NAME=cg
set DB_USER=root
set DB_PASS=123456

echo 数据库连接信息:
echo   主机: %DB_HOST%:%DB_PORT%
echo   数据库: %DB_NAME%
echo   用户: %DB_USER%
echo.

REM 执行迁移脚本
echo 正在执行迁移脚本...
mysql -h%DB_HOST% -P%DB_PORT% -u%DB_USER% -p%DB_PASS% %DB_NAME% < ..\V20260427__create_open_api_platform_tables.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo 迁移成功完成！
    echo ========================================
    echo.
    echo 已创建以下表:
    echo   1. api_application - API应用表
    echo   2. api_key - API密钥表
    echo   3. api_permission - API权限表
    echo   4. webhook_subscription - Webhook订阅表
    echo   5. webhook_event - Webhook事件表
    echo   6. webhook_log - Webhook日志表
    echo   7. sdk_version - SDK版本表
    echo.
    echo 已插入初始数据:
    echo   - 40+ 条API权限记录
    echo   - 5 个SDK版本记录
    echo.
) else (
    echo.
    echo ========================================
    echo 迁移失败！
    echo ========================================
    echo 请检查数据库连接信息和SQL脚本。
    echo.
)

pause
