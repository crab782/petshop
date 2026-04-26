package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

/**
 * 客户信息 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerDTO {
    
    /**
     * 客户 ID
     */
    private Integer id;
    
    /**
     * 客户名称
     */
    @NotBlank(message = "客户名称不能为空")
    @Size(max = 50, message = "客户名称长度不能超过 50 个字符")
    private String name;
    
    /**
     * 手机号
     */
    @Size(max = 20, message = "手机号长度不能超过 20 个字符")
    private String phone;
    
    /**
     * 邮箱
     */
    @Email(message = "邮箱格式不正确")
    @Size(max = 100, message = "邮箱长度不能超过 100 个字符")
    private String email;
    
    /**
     * 性别：male-男，female-女，unknown-未知
     */
    private String gender;
    
    /**
     * 生日
     */
    private LocalDateTime birthday;
    
    /**
     * 头像 URL
     */
    @Size(max = 255, message = "头像 URL 长度不能超过 255 个字符")
    private String avatar;
    
    /**
     * 客户来源：online-线上，offline-线下，referral-推荐
     */
    @Size(max = 20, message = "客户来源长度不能超过 20 个字符")
    private String source;
    
    /**
     * 客户等级：普通，VIP，SVIP
     */
    @Size(max = 20, message = "客户等级长度不能超过 20 个字符")
    private String level;
    
    /**
     * 积分余额
     */
    private Integer points;
    
    /**
     * 累计消费金额
     */
    private Double totalConsumption;
    
    /**
     * 订单数量
     */
    private Integer orderCount;
    
    /**
     * 最后消费时间
     */
    private LocalDateTime lastConsumptionTime;
    
    /**
     * 客户状态：active-活跃，inactive-不活跃，lost-流失
     */
    @Size(max = 20, message = "客户状态长度不能超过 20 个字符")
    private String status;
    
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
