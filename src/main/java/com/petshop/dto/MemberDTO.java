package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

/**
 * 会员信息 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberDTO {
    
    /**
     * 会员 ID
     */
    private Integer id;
    
    /**
     * 会员名称 (别名，映射到 memberName)
     */
    private String name;
    
    /**
     * 用户 ID
     */
    private Integer userId;
    
    /**
     * 会员号
     */
    @NotBlank(message = "会员号不能为空")
    @Size(max = 50, message = "会员号长度不能超过 50 个字符")
    private String memberCode;
    
    /**
     * 会员名称
     */
    @NotBlank(message = "会员名称不能为空")
    @Size(max = 50, message = "会员名称长度不能超过 50 个字符")
    private String memberName;
    
    /**
     * 手机号
     */
    @Size(max = 20, message = "手机号长度不能超过 20 个字符")
    private String phone;
    
    /**
     * 邮箱
     */
    @Size(max = 100, message = "邮箱长度不能超过 100 个字符")
    private String email;
    
    /**
     * 会员等级 ID
     */
    private Integer levelId;
    
    /**
     * 会员等级名称
     */
    @Size(max = 50, message = "会员等级名称长度不能超过 50 个字符")
    private String levelName;
    
    /**
     * 积分余额
     */
    private Integer points;
    
    /**
     * 累计积分
     */
    private Integer totalPoints;
    
    /**
     * 已使用积分
     */
    private Integer usedPoints;
    
    /**
     * 累计消费金额
     */
    private Double totalConsumption;
    
    /**
     * 消费次数
     */
    private Integer consumptionCount;
    
    /**
     * 平均消费金额
     */
    private Double averageConsumption;
    
    /**
     * 最后登录时间
     */
    private LocalDateTime lastLoginTime;
    
    /**
     * 最后消费时间
     */
    private LocalDateTime lastConsumptionTime;
    
    /**
     * 会员状态：active-正常，frozen-冻结，invalid-失效
     */
    @Size(max = 20, message = "会员状态长度不能超过 20 个字符")
    private String status;
    
    /**
     * 会员到期时间
     */
    private LocalDateTime expiryDate;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 个字符")
    private String remark;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
