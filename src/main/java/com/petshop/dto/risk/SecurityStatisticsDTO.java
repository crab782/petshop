package com.petshop.dto.risk;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 安全统计 DTO
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecurityStatisticsDTO {

    /**
     * 总事件数
     */
    private Long totalEvents;

    /**
     * 待处理事件数
     */
    private Long pendingEvents;

    /**
     * 已处理事件数
     */
    private Long handledEvents;

    /**
     * 登录失败次数
     */
    private Long loginFailCount;

    /**
     * 攻击检测次数
     */
    private Long attackCount;

    /**
     * 漏洞数量
     */
    private Long vulnerabilityCount;

    /**
     * 高风险事件数
     */
    private Long highRiskEvents;

    /**
     * 中风险事件数
     */
    private Long mediumRiskEvents;

    /**
     * 低风险事件数
     */
    private Long lowRiskEvents;
}
