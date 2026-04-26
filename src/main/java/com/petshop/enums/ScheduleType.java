package com.petshop.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import com.fasterxml.jackson.annotation.JsonValue;
import lombok.Getter;

/**
 * 日程类型枚举
 */
@Getter
public enum ScheduleType {
    /**
     * 会议
     */
    MEETING("meeting", "会议"),
    
    /**
     * 培训
     */
    TRAINING("training", "培训"),
    
    /**
     * 出差
     */
    TRAVEL("travel", "出差"),
    
    /**
     * 请假
     */
    LEAVE("leave", "请假"),
    
    /**
     * 加班
     */
    OVERTIME("overtime", "加班"),
    
    /**
     * 面试
     */
    INTERVIEW("interview", "面试"),
    
    /**
     * 拜访客户
     */
    CUSTOMER_VISIT("customer_visit", "拜访客户"),
    
    /**
     * 项目
     */
    PROJECT("project", "项目"),
    
    /**
     * 任务
     */
    TASK("task", "任务"),
    
    /**
     * 其他
     */
    OTHER("other", "其他");

    @EnumValue
    @JsonValue
    private final String code;
    
    private final String description;

    ScheduleType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}
