package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 会员等级 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberLevelDTO {
    
    /**
     * 等级 ID
     */
    private Integer id;
    
    /**
     * 等级名称
     */
    @NotBlank(message = "等级名称不能为空")
    @Size(max = 50, message = "等级名称长度不能超过 50 个字符")
    private String name;
    
    /**
     * 等级名称（别名）
     */
    private String levelName;
    
    /**
     * 等级图标
     */
    @Size(max = 255, message = "等级图标 URL 长度不能超过 255 个字符")
    private String icon;
    
    /**
     * 等级描述
     */
    @Size(max = 500, message = "等级描述长度不能超过 500 个字符")
    private String description;
    
    /**
     * 升级所需积分
     */
    @Min(value = 0, message = "升级所需积分不能小于 0")
    private Integer requiredPoints;
    
    /**
     * 最低积分（别名）
     */
    private Integer minPoints;
    
    /**
     * 升级所需消费金额
     */
    @Min(value = 0, message = "升级所需消费金额不能小于 0")
    private BigDecimal requiredConsumption;
    
    /**
     * 等级折扣率（0-100，例如 95 表示 95 折）
     */
    @Min(value = 0, message = "折扣率不能小于 0")
    @Size(max = 100, message = "折扣率不能大于 100")
    private Integer discountRate;
    
    /**
     * 生日积分倍数
     */
    @Min(value = 1, message = "生日积分倍数不能小于 1")
    private Integer birthdayPointsMultiplier;
    
    /**
     * 消费积分倍数
     */
    @Min(value = 1, message = "消费积分倍数不能小于 1")
    private Integer consumptionPointsMultiplier;
    
    /**
     * 等级特权列表（JSON 格式或逗号分隔）
     */
    @Size(max = 1000, message = "等级特权描述长度不能超过 1000 个字符")
    private String privileges;
    
    /**
     * 等级排序（数字越小等级越高）
     */
    @Min(value = 1, message = "等级排序不能小于 1")
    private Integer sort;
    
    /**
     * 等级排序（别名）
     */
    private Integer sortOrder;
    
    /**
     * 等级状态：enabled-启用，disabled-禁用
     */
    @Size(max = 20, message = "等级状态长度不能超过 20 个字符")
    private String status;
    
    /**
     * 会员数量（该等级下的会员数量）
     */
    private Integer memberCount;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
