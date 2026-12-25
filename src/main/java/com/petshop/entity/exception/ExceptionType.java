package com.petshop.entity.exception;


/**
 * 异常类型枚举
 * 定义系统中所有异常的分类
 */
public enum ExceptionType {
    
    /**
     * 订单相关异常
     */
    ORDER_CREATE(1001, "订单创建异常", "order", "下单失败"),
    ORDER_PAY(1002, "订单支付异常", "order", "支付失败"),
    ORDER_DELIVERY(1003, "订单发货异常", "order", "发货失败"),
    ORDER_RECEIVE(1004, "订单收货异常", "order", "收货异常"),
    ORDER_CANCEL(1005, "订单取消异常", "order", "取消失败"),
    ORDER_REFUND(1006, "订单退款异常", "order", "退款失败"),
    
    /**
     * 服务相关异常
     */
    SERVICE_QUALITY(2001, "服务质量异常", "service", "服务质量不达标"),
    SERVICE_STAFF_LEAVE(2002, "服务人员异常", "service", "人员请假"),
    SERVICE_SCHEDULE(2003, "服务排期异常", "service", "排期冲突"),
    SERVICE_NO_SHOW(2004, "服务未履约", "service", "技师未到场"),
    SERVICE_COMPLETION(2005, "服务完成异常", "service", "服务完成确认失败"),
    
    /**
     * 商品相关异常
     */
    PRODUCT_QUALITY(3001, "商品质量异常", "product", "商品质量问题"),
    PRODUCT_EXPIRED(3002, "商品过期异常", "product", "商品已过期"),
    PRODUCT_NEAR_EXPIRY(3003, "商品临期异常", "product", "商品临近保质期"),
    PRODUCT_RECALL(3004, "商品召回异常", "product", "商品需要召回"),
    PRODUCT_STOCK(3005, "商品库存异常", "product", "库存不足"),
    PRODUCT_DAMAGE(3006, "商品破损异常", "product", "商品运输破损"),
    
    /**
     * 系统相关异常
     */
    SYSTEM_CRASH(4001, "系统崩溃", "system", "系统服务不可用"),
    SYSTEM_TIMEOUT(4002, "系统超时", "system", "接口响应超时"),
    SYSTEM_DATABASE(4003, "数据库异常", "system", "数据库连接失败"),
    SYSTEM_CACHE(4004, "缓存异常", "system", "缓存服务异常"),
    SYSTEM_NETWORK(4005, "网络异常", "system", "网络连接失败"),
    SYSTEM_API(4006, "接口异常", "system", "第三方接口调用失败"),
    SYSTEM_DATA_LOSS(4007, "数据丢失", "system", "数据异常丢失"),
    
    /**
     * 支付相关异常
     */
    PAYMENT_FAILED(5001, "支付失败", "payment", "支付处理失败"),
    PAYMENT_TIMEOUT(5002, "支付超时", "payment", "支付超时"),
    PAYMENT_REFUND(5003, "退款异常", "payment", "退款处理失败"),
    PAYMENT_VERIFY(5004, "支付验证异常", "payment", "支付验证失败"),
    
    /**
     * 物流相关异常
     */
    LOGISTICS_DELAY(6001, "物流延误", "logistics", "配送延误"),
    LOGISTICS_LOST(6002, "物流丢失", "logistics", "包裹丢失"),
    LOGISTICS_DAMAGE(6003, "物流破损", "logistics", "运输破损"),
    LOGISTICS_WRONG(6004, "物流错误", "logistics", "配送错误"),
    
    /**
     * 用户相关异常
     */
    USER_ACCOUNT(7001, "用户账户异常", "user", "账户状态异常"),
    USER_PERMISSION(7002, "用户权限异常", "user", "权限不足"),
    USER_VERIFICATION(7003, "用户验证异常", "user", "身份验证失败"),
    
    /**
     * 商家相关异常
     */
    MERCHANT_AUDIT(8001, "商家审核异常", "merchant", "审核失败"),
    MERCHANT_VIOLATION(8002, "商家违规异常", "merchant", "违规操作"),
    MERCHANT_SHUTDOWN(8003, "商家关停异常", "merchant", "店铺关停"),
    
    /**
     * 其他异常
     */
    UNKNOWN(9999, "未知异常", "other", "未知错误");
    
    /**
     * 类型码
     */
    ExceptionType(Integer code, String name, String category, String description) {
        this.code = code;
        this.name = name;
        this.category = category;
        this.description = description;
    }

    private final Integer code;
    
    /**
     * 类型名称
     */
    private final String name;
    
    /**
     * 分类标识
     */
    private final String category;
    
    /**
     * 描述
     */
    private final String description;
    
    /**
     * 根据 code 获取枚举
     */
    public static ExceptionType valueOfCode(Integer code) {
        for (ExceptionType type : values()) {
            if (type.getCode().equals(code)) {
                return type;
            }
        }
        return UNKNOWN;
    }
    
    /**
     * 根据分类获取所有类型
     */
    public static ExceptionType[] getByCategory(String category) {
        return java.util.Arrays.stream(values())
                .filter(t -> t.getCategory().equals(category))
                .toArray(ExceptionType[]::new);
    }
    public Integer getCode() { return code; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getDescription() { return description; }

}
