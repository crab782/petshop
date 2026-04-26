package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 数据预警 DTO
 */
@Data
public class DataWarningDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 预警 ID
     */
    private Integer id;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 预警类型：revenue/order/user/service/product/compliance
     */
    private String warningType;

    /**
     * 预警级别：low/medium/high/critical
     */
    private String level;

    /**
     * 预警标题
     */
    private String title;

    /**
     * 预警内容
     */
    private String content;

    /**
     * 预警数据值
     */
    private String dataValue;

    /**
     * 阈值
     */
    private String threshold;

    /**
     * 预警指标
     */
    private String metric;

    /**
     * 实际值
     */
    private String actualValue;

    /**
     * 触发时间
     */
    private LocalDateTime triggeredAt;

    /**
     * 处理状态：pending/processing/resolved/ignored
     */
    private String status;

    /**
     * 处理人 ID
     */
    private Integer handlerId;

    /**
     * 处理人姓名
     */
    private String handlerName;

    /**
     * 处理时间
     */
    private LocalDateTime handledAt;

    /**
     * 处理备注
     */
    private String handleRemark;

    /**
     * 预警来源：system/manual
     */
    private String source;

    /**
     * 通知方式：email/sms/system/all
     */
    private String notificationMethod;

    /**
     * 是否已读
     */
    private Boolean isRead;

    /**
     * 阅读时间
     */
    private LocalDateTime readAt;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
