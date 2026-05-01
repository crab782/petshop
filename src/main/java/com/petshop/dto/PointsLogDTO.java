package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import java.time.LocalDateTime;

/**
 * 积分流水 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PointsLogDTO {
    
    /**
     * 流水 ID
     */
    private Integer id;
    
    /**
     * 会员 ID
     */
    @NotNull(message = "会员 ID 不能为空")
    private Integer memberId;
    
    /**
     * 会员名称
     */
    @Size(max = 50, message = "会员名称长度不能超过 50 个字符")
    private String memberName;
    
    /**
     * 积分变动类型：earn-获得，use-消耗，adjust-调整，expire-过期，refund-退还
     */
    @NotBlank(message = "积分变动类型不能为空")
    @Size(max = 20, message = "积分变动类型长度不能超过 20 个字符")
    private String type;
    
    /**
     * 变动积分数量（正数表示增加，负数表示减少）
     */
    @NotNull(message = "变动积分数量不能为空")
    private Integer points;
    
    /**
     * 变动前积分余额
     */
    @NotNull(message = "变动前积分余额不能为空")
    private Integer balanceBefore;
    
    /**
     * 变动后积分余额
     */
    @NotNull(message = "变动后积分余额不能为空")
    private Integer balanceAfter;
    
    /**
     * 描述
     */
    @Size(max = 200, message = "描述长度不能超过 200 个字符")
    private String description;
    
    /**
     * 关联业务类型：order-订单，activity-活动，signin-签到，refund-退款，manual-手动
     */
    @Size(max = 20, message = "关联业务类型长度不能超过 20 个字符")
    private String businessType;
    
    /**
     * 关联业务 ID（如订单 ID、活动 ID 等）
     */
    private Integer businessId;
    
    /**
     * 业务描述
     */
    @Size(max = 200, message = "业务描述长度不能超过 200 个字符")
    private String businessDescription;
    
    /**
     * 积分倍数（如生日积分倍数、活动积分倍数等）
     */
    @Min(value = 1, message = "积分倍数不能小于 1")
    private Integer pointsMultiplier;
    
    /**
     * 过期时间（仅过期类型的积分流水需要）
     */
    private LocalDateTime expiryDate;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 个字符")
    private String remark;
    
    /**
     * 操作人 ID（手动调整时记录操作人）
     */
    private Integer operatorId;
    
    /**
     * 操作人名称
     */
    @Size(max = 50, message = "操作人名称长度不能超过 50 个字符")
    private String operatorName;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
}
