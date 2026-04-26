package com.petshop.config;

import com.petshop.security.annotation.RequirePermission;
import com.petshop.security.aspect.PermissionAspect;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * ERP 模块权限配置类
 * 
 * 配置 ERP 模块的权限验证规则
 */
@Configuration
public class ErpPermissionConfig {

    /**
     * 权限验证切面
     * 用于处理@RequirePermission 注解的权限验证
     */
    @Bean
    public PermissionAspect permissionAspect() {
        return new PermissionAspect();
    }

    /**
     * 定义 ERP 模块权限码
     * 这些权限码将用于 API 级别的权限验证
     */
    public static class ErpPermissions {
        
        // ==================== 库存管理模块 ====================
        public static final String INVENTORY_VIEW = "erp:inventory:view";
        public static final String INVENTORY_CHECK = "erp:inventory:check";
        public static final String INVENTORY_TRANSFER = "erp:inventory:transfer";
        
        // ==================== 采购管理模块 ====================
        public static final String PURCHASE_VIEW = "erp:purchase:view";
        public static final String PURCHASE_CREATE = "erp:purchase:create";
        public static final String PURCHASE_AUDIT = "erp:purchase:audit";
        
        // ==================== 销售管理模块 ====================
        public static final String SALES_VIEW = "erp:sales:view";
        public static final String SALES_ANALYSIS = "erp:sales:analysis";
        public static final String SALES_DISCOUNT = "erp:sales:discount";
        
        // ==================== 仓储管理模块 ====================
        public static final String WAREHOUSE_VIEW = "erp:warehouse:view";
        public static final String WAREHOUSE_MANAGE = "erp:warehouse:manage";
        public static final String WAREHOUSE_COLDCHAIN = "erp:warehouse:coldchain";
        
        // ==================== 财务管理模块 ====================
        public static final String FINANCE_VIEW = "erp:finance:view";
        public static final String FINANCE_RECONCILIATION = "erp:finance:reconciliation";
        public static final String FINANCE_REPORT = "erp:finance:report";
    }

    /**
     * 商家角色 ERP 权限配置
     * 
     * 商家角色默认拥有以下 ERP 权限：
     * - 库存管理：查看、盘点、调拨
     * - 采购管理：查看、创建、审核
     * - 销售管理：查看、分析、优惠管理
     * - 仓储管理：查看、管理、冷链监控
     * - 财务管理：查看、对账、报表
     */
    public static String[] getMerchantErpPermissions() {
        return new String[] {
            // 库存管理
            ErpPermissions.INVENTORY_VIEW,
            ErpPermissions.INVENTORY_CHECK,
            ErpPermissions.INVENTORY_TRANSFER,
            // 采购管理
            ErpPermissions.PURCHASE_VIEW,
            ErpPermissions.PURCHASE_CREATE,
            ErpPermissions.PURCHASE_AUDIT,
            // 销售管理
            ErpPermissions.SALES_VIEW,
            ErpPermissions.SALES_ANALYSIS,
            ErpPermissions.SALES_DISCOUNT,
            // 仓储管理
            ErpPermissions.WAREHOUSE_VIEW,
            ErpPermissions.WAREHOUSE_MANAGE,
            ErpPermissions.WAREHOUSE_COLDCHAIN,
            // 财务管理
            ErpPermissions.FINANCE_VIEW,
            ErpPermissions.FINANCE_RECONCILIATION,
            ErpPermissions.FINANCE_REPORT,
        };
    }
}
