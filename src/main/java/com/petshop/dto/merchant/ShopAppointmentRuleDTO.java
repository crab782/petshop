package com.petshop.dto.merchant;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;

/**
 * 店铺预约规则 DTO
 */
@Data
public class ShopAppointmentRuleDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 规则 ID
     */
    private Integer id;

    /**
     * 店铺 ID
     */
    private Integer shopId;

    /**
     * 规则名称
     */
    @NotBlank(message = "规则名称不能为空")
    private String ruleName;

    /**
     * 服务 ID（0 表示所有服务）
     */
    private Integer serviceId;

    /**
     * 最小提前预约时间（分钟）
     */
    @NotNull(message = "最小提前预约时间不能为空")
    private Integer minAdvanceTime;

    /**
     * 最大提前预约时间（天）
     */
    @NotNull(message = "最大提前预约时间不能为空")
    private Integer maxAdvanceDays;

    /**
     * 单个时间段最大预约数
     */
    @NotNull(message = "最大预约数不能为空")
    private Integer maxAppointmentsPerSlot;

    /**
     * 时间段长度（分钟）
     */
    @NotNull(message = "时间段长度不能为空")
    private Integer slotDuration;

    /**
     * 每日开始时间（格式：HH:mm）
     */
    @NotBlank(message = "开始时间不能为空")
    private String startTime;

    /**
     * 每日结束时间（格式：HH:mm）
     */
    @NotBlank(message = "结束时间不能为空")
    private String endTime;

    /**
     * 是否启用周末预约
     */
    private Boolean enableWeekend;

    /**
     * 是否启用节假日预约
     */
    private Boolean enableHoliday;

    /**
     * 取消预约截止时间（分钟）
     */
    private Integer cancelDeadline;

    /**
     * 爽约次数限制
     */
    private Integer noShowLimit;

    /**
     * 规则状态：active/inactive
     */
    private String status;

    /**
     * 备注
     */
    private String remark;

    /**
     * 创建时间
     */
    private java.time.LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private java.time.LocalDateTime updatedAt;
}
