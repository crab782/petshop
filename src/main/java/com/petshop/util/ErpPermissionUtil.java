package com.petshop.util;

import com.petshop.config.ErpPermissionConfig;
import com.petshop.security.model.MerchantUserDetails;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.StringUtils;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * ERP 权限验证工具类
 * 
 * 提供 ERP 模块权限验证的便捷方法
 */
@Slf4j
public class ErpPermissionUtil {

    /**
     * 检查当前用户是否拥有指定 ERP 权限
     *
     * @param permission 权限码
     * @return 是否拥有权限
     */
    public static boolean hasPermission(String permission) {
        if (!StringUtils.hasText(permission)) {
            return false;
        }

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return false;
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof MerchantUserDetails)) {
            return false;
        }

        MerchantUserDetails userDetails = (MerchantUserDetails) principal;
        List<String> permissions = userDetails.getPermissions();
        
        if (permissions == null || permissions.isEmpty()) {
            return false;
        }

        // 检查是否拥有超级管理员权限（拥有所有权限）
        if (permissions.contains("*:*:*")) {
            return true;
        }

        // 检查是否拥有指定权限
        return permissions.contains(permission);
    }

    /**
     * 检查当前用户是否拥有任一 ERP 权限
     *
     * @param permissions 权限码数组
     * @return 是否拥有任一权限
     */
    public static boolean hasAnyPermission(String... permissions) {
        if (permissions == null || permissions.length == 0) {
            return false;
        }

        for (String permission : permissions) {
            if (hasPermission(permission)) {
                return true;
            }
        }

        return false;
    }

    /**
     * 检查当前用户是否拥有所有 ERP 权限
     *
     * @param permissions 权限码数组
     * @return 是否拥有所有权限
     */
    public static boolean hasAllPermissions(String... permissions) {
        if (permissions == null || permissions.length == 0) {
            return false;
        }

        for (String permission : permissions) {
            if (!hasPermission(permission)) {
                return false;
            }
        }

        return true;
    }

    /**
     * 检查当前用户是否拥有库存管理模块权限
     *
     * @return 是否拥有库存管理权限
     */
    public static boolean hasInventoryPermission() {
        return hasAnyPermission(
            ErpPermissionConfig.ErpPermissions.INVENTORY_VIEW,
            ErpPermissionConfig.ErpPermissions.INVENTORY_CHECK,
            ErpPermissionConfig.ErpPermissions.INVENTORY_TRANSFER
        );
    }

    /**
     * 检查当前用户是否拥有采购管理模块权限
     *
     * @return 是否拥有采购管理权限
     */
    public static boolean hasPurchasePermission() {
        return hasAnyPermission(
            ErpPermissionConfig.ErpPermissions.PURCHASE_VIEW,
            ErpPermissionConfig.ErpPermissions.PURCHASE_CREATE,
            ErpPermissionConfig.ErpPermissions.PURCHASE_AUDIT
        );
    }

    /**
     * 检查当前用户是否拥有销售管理模块权限
     *
     * @return 是否拥有销售管理权限
     */
    public static boolean hasSalesPermission() {
        return hasAnyPermission(
            ErpPermissionConfig.ErpPermissions.SALES_VIEW,
            ErpPermissionConfig.ErpPermissions.SALES_ANALYSIS,
            ErpPermissionConfig.ErpPermissions.SALES_DISCOUNT
        );
    }

    /**
     * 检查当前用户是否拥有仓储管理模块权限
     *
     * @return 是否拥有仓储管理权限
     */
    public static boolean hasWarehousePermission() {
        return hasAnyPermission(
            ErpPermissionConfig.ErpPermissions.WAREHOUSE_VIEW,
            ErpPermissionConfig.ErpPermissions.WAREHOUSE_MANAGE,
            ErpPermissionConfig.ErpPermissions.WAREHOUSE_COLDCHAIN
        );
    }

    /**
     * 检查当前用户是否拥有财务管理模块权限
     *
     * @return 是否拥有财务管理权限
     */
    public static boolean hasFinancePermission() {
        return hasAnyPermission(
            ErpPermissionConfig.ErpPermissions.FINANCE_VIEW,
            ErpPermissionConfig.ErpPermissions.FINANCE_RECONCILIATION,
            ErpPermissionConfig.ErpPermissions.FINANCE_REPORT
        );
    }

    /**
     * 获取当前用户拥有的所有 ERP 权限
     *
     * @return ERP 权限列表
     */
    public static List<String> getCurrentUserErpPermissions() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return List.of();
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof MerchantUserDetails)) {
            return List.of();
        }

        MerchantUserDetails userDetails = (MerchantUserDetails) principal;
        List<String> allPermissions = userDetails.getPermissions();
        
        if (allPermissions == null || allPermissions.isEmpty()) {
            return List.of();
        }

        // 获取所有 ERP 权限码
        List<String> allErpPermissions = Arrays.asList(ErpPermissionConfig.getMerchantErpPermissions());

        // 返回用户拥有的 ERP 权限
        return allPermissions.stream()
                .filter(allErpPermissions::contains)
                .collect(Collectors.toList());
    }

    /**
     * 检查当前用户是否拥有完整的 ERP 权限
     * （拥有所有 ERP 模块的所有权限）
     *
     * @return 是否拥有完整 ERP 权限
     */
    public static boolean hasFullErpAccess() {
        return hasAllPermissions(ErpPermissionConfig.getMerchantErpPermissions());
    }

    /**
     * 验证并记录权限检查结果
     *
     * @param permission 权限码
     * @param operation 操作描述
     */
    public static void logPermissionCheck(String permission, String operation) {
        boolean hasPermission = hasPermission(permission);
        log.info("权限检查 - 操作：{}, 权限码：{}, 结果：{}", 
                operation, permission, hasPermission ? "通过" : "拒绝");
    }
}
