package com.petshop.dto.platform;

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
    private Long id;

    /**
     * 预警类型：revenue/order/user/shop/product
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
     * 触发时间
     */
    private LocalDateTime triggeredAt;

    /**
     * 处理状态：pending/processing/resolved/ignored
     */
    private String status;

    /**
     * 处理人
     */
    private String handler;

    /**
     * 处理时间
     */
    private LocalDateTime handledAt;

    /**
     * 处理备注
     */
    private String handleRemark;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
}
