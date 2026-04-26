package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;
import java.util.List;

/**
 * 预警规则 DTO
 */
@Data
public class WarningRuleDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 规则 ID
     */
    private Long id;

    /**
     * 规则类型：revenue/order/user/shop/product
     */
    private String ruleType;

    /**
     * 规则名称
     */
    private String ruleName;

    /**
     * 规则描述
     */
    private String description;

    /**
     * 检测指标
     */
    private String metric;

    /**
     * 操作符：gt/lt/eq/ne/gte/lte
     */
    private String operator;

    /**
     * 阈值
     */
    private String threshold;

    /**
     * 预警级别：low/medium/high/critical
     */
    private String level;

    /**
     * 是否启用
     */
    private Boolean enabled;

    /**
     * 检测频率：hourly/daily/weekly
     */
    private String checkFrequency;

    /**
     * 通知方式：email/sms/system
     */
    private List<String> notificationMethods;

    /**
     * 通知接收人
     */
    private List<String> receivers;

    /**
     * 最后检测时间
     */
    private String lastCheckTime;

    /**
     * 更新时间
     */
    private String updatedAt;
}
