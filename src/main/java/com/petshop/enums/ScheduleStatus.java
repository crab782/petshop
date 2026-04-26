package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 日程状态枚举
 */
@Getter
public enum ScheduleStatus {
    /**
     * 未开始
     */
    PENDING("pending", "未开始"),
    
    /**
     * 进行中
     */
    IN_PROGRESS("in_progress", "进行中"),
    
    /**
     * 已完成
     */
    COMPLETED("completed", "已完成"),
    
    /**
     * 已取消
     */
    CANCELLED("cancelled", "已取消"),
    
    /**
     * 已延期
     */
    OVERDUE("overdue", "已延期");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    ScheduleStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
