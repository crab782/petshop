package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import java.time.LocalDateTime;

/**
 * 服务请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceRequestDTO {
    
    /**
     * 服务请求 ID
     */
    private Integer id;
    
    /**
     * 客户 ID
     */
    @NotNull(message = "客户 ID 不能为空")
    private Integer customerId;
    
    /**
     * 客户名称
     */
    @Size(max = 50, message = "客户名称长度不能超过 50 个字符")
    private String customerName;
    
    /**
     * 客户手机号
     */
    @Size(max = 20, message = "手机号长度不能超过 20 个字符")
    private String customerPhone;
    
    /**
     * 服务类型：grooming-美容，bathing-洗澡，training-训练，boarding-寄养，medical-医疗，other-其他
     */
    @NotBlank(message = "服务类型不能为空")
    @Size(max = 20, message = "服务类型长度不能超过 20 个字符")
    private String serviceType;
    
    /**
     * 请求服务名称
     */
    @NotBlank(message = "服务名称不能为空")
    @Size(max = 100, message = "服务名称长度不能超过 100 个字符")
    private String serviceName;
    
    /**
     * 宠物 ID
     */
    private Integer petId;
    
    /**
     * 宠物名称
     */
    @Size(max = 50, message = "宠物名称长度不能超过 50 个字符")
    private String petName;
    
    /**
     * 宠物类型
     */
    @Size(max = 50, message = "宠物类型长度不能超过 50 个字符")
    private String petType;
    
    /**
     * 期望服务时间
     */
    private LocalDateTime expectedServiceTime;
    
    /**
     * 服务地址类型：store-到店，home-上门
     */
    @Size(max = 20, message = "服务地址类型长度不能超过 20 个字符")
    private String serviceAddressType;
    
    /**
     * 服务地址（上门服务时填写）
     */
    @Size(max = 255, message = "服务地址长度不能超过 255 个字符")
    private String serviceAddress;
    
    /**
     * 服务要求/备注
     */
    @Size(max = 500, message = "服务要求长度不能超过 500 个字符")
    private String requirements;
    
    /**
     * 请求状态：pending-待处理，accepted-已接单，in_progress-服务中，completed-已完成，cancelled-已取消，rejected-已拒绝
     */
    @Size(max = 20, message = "请求状态长度不能超过 20 个字符")
    private String status;
    
    /**
     * 指派给商家/服务人员 ID
     */
    private Integer assignedTo;
    
    /**
     * 指派给商家/服务人员名称
     */
    @Size(max = 100, message = "服务人员名称长度不能超过 100 个字符")
    private String assignedToName;
    
    /**
     * 服务费用
     */
    private Double serviceFee;
    
    /**
     * 上门服务费
     */
    private Double homeServiceFee;
    
    /**
     * 总费用
     */
    private Double totalFee;
    
    /**
     * 拒绝原因
     */
    @Size(max = 500, message = "拒绝原因长度不能超过 500 个字符")
    private String rejectReason;
    
    /**
     * 取消原因
     */
    @Size(max = 500, message = "取消原因长度不能超过 500 个字符")
    private String cancelReason;
    
    /**
     * 服务完成时间
     */
    private LocalDateTime completedTime;
    
    /**
     * 客户评分（1-5 星）
     */
    @Min(value = 1, message = "评分不能小于 1")
    @Max(value = 5, message = "评分不能大于 5")
    private Integer rating;
    
    /**
     * 客户评价
     */
    @Size(max = 500, message = "客户评价长度不能超过 500 个字符")
    private String review;
    
    /**
     * 创建时间
     */
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
