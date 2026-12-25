package com.petshop.entity.exception;


/**
 * 异常等级枚举
 * 用于划分异常的严重程度，便于优先级处理和告警
 */
public enum ExceptionLevel {
    
    /**
     * 信息级异常
     * 不影响业务，仅用于记录和通知
     */
    INFO(1, "信息", "info", "#909399"),
    
    /**
     * 警告级异常
     * 可能影响用户体验，需要关注但不紧急
     */
    WARNING(2, "警告", "warning", "#E6A23C"),
    
    /**
     * 错误级异常
     * 影响业务功能，需要及时处理
     */
    ERROR(3, "错误", "error", "#F56C6C"),
    
    /**
     * 严重级异常
     * 严重影响系统运行，需要立即处理
     */
    CRITICAL(4, "严重", "critical", "#F56C6C");
    
    /**
     * 等级数值
     */
    ExceptionLevel(Integer code, String name, String key, String color) {
        this.code = code;
        this.name = name;
        this.key = key;
        this.color = color;
    }

    private final Integer code;
    
    /**
     * 等级名称
     */
    private final String name;
    
    /**
     * 等级标识
     */
    private final String key;
    
    /**
     * 显示颜色
     */
    private final String color;
    
    /**
     * 根据 code 获取枚举
     */
    public static ExceptionLevel valueOfCode(Integer code) {
        for (ExceptionLevel level : values()) {
            if (level.getCode().equals(code)) {
                return level;
            }
        }
        return INFO;
    }
    
    /**
     * 根据 key 获取枚举
     */
    public static ExceptionLevel valueOfKey(String key) {
        for (ExceptionLevel level : values()) {
            if (level.getKey().equals(key)) {
                return level;
            }
        }
        return INFO;
    }
    public Integer getCode() { return code; }
    public String getName() { return name; }
    public String getKey() { return key; }
    public String getColor() { return color; }

}
