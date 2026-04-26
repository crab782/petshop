package com.petshop.erp;

public class ErpTestConstants {
    
    public static final String DEFAULT_KEYWORD = "测试";
    public static final Integer DEFAULT_PAGE_NUM = 1;
    public static final Integer DEFAULT_PAGE_SIZE = 10;
    
    public static final Integer AUDIT_STATUS_PENDING = 0;
    public static final Integer AUDIT_STATUS_PROCESSING = 1;
    public static final Integer AUDIT_STATUS_APPROVED = 2;
    public static final Integer AUDIT_STATUS_REJECTED = 3;
    
    public static final Integer AUDIT_TYPE_OPEN = 1;
    public static final Integer AUDIT_TYPE_CHANGE = 2;
    public static final Integer AUDIT_TYPE_RENEWAL = 3;
    
    public static final String DEFAULT_OPINION = "审核通过";
    public static final String DEFAULT_REJECTION_REASON = "资料不齐全";
    
    public static final String TEST_SHOP_NAME = "测试店铺";
    public static final String TEST_PRODUCT_NAME = "测试商品";
    public static final String TEST_MERCHANT_NAME = "测试商家";
    
    private ErpTestConstants() {
    }
}
