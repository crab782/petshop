package com.petshop.erp;

import com.petshop.erp.finance.*;
import com.petshop.erp.inventory.*;
import com.petshop.erp.product.*;
import com.petshop.erp.shop.*;
import com.petshop.erp.supply.*;
import org.junit.platform.suite.api.SelectClasses;
import org.junit.platform.suite.api.Suite;

@Suite
@SelectClasses({
    // 店铺管理模块
    ShopAuditApiTest.class,
    ShopQualificationApiTest.class,
    ShopLevelApiTest.class,
    ShopViolationApiTest.class,
    ShopClosureApiTest.class,
    
    // 商品管控模块
    ProductAuditApiTest.class,
    ProductCategoryApiTest.class,
    ProductQualityApiTest.class,
    ProductPriceApiTest.class,
    
    // 供应链管理模块
    SupplierApiTest.class,
    PurchaseApiTest.class,
    LogisticsApiTest.class,
    
    // 财务管理模块
    PlatformRevenueApiTest.class,
    CommissionSettlementApiTest.class,
    DepositManagementApiTest.class,
    RefundManagementApiTest.class,
    FinancialStatementApiTest.class,
    
    // 库存管理模块
    InventorySummaryApiTest.class,
    InventoryWarningApiTest.class,
    InventoryTransferApiTest.class,
    SlowMovingInventoryApiTest.class,
    ExpiringInventoryApiTest.class
})
public class ErpAllTestsSuite {
}
