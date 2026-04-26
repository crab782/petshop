package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 违规请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ViolationRequest {
    private Integer id;
    
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;
    
    private Integer serviceId;
    
    @NotBlank(message = "违规类型不能为空")
    @Size(max = 50, message = "违规类型长度不能超过 50 字符")
    private String violationType;
    
    @Size(max = 50, message = "违规编码长度不能超过 50 字符")
    private String violationCode;
    
    @NotBlank(message = "违规描述不能为空")
    @Size(max = 2000, message = "违规描述长度不能超过 2000 字符")
    private String description;
    
    @Size(max = 2000, message = "证据长度不能超过 2000 字符")
    private String evidence;
    
    @NotNull(message = "严重程度不能为空")
    private Integer severityLevel;
    
    @NotNull(message = "处罚类型不能为空")
    private Integer penaltyType;
    
    @DecimalMin(value = "0.00", message = "处罚金额不能为负数")
    private BigDecimal penaltyAmount;
    
    private Integer penaltyPoints;
    
    @Size(max = 500, message = "处罚说明长度不能超过 500 字符")
    private String penaltyDescription;
    
    private LocalDateTime penaltyStartTime;
    
    private LocalDateTime penaltyEndTime;
    
    @NotNull(message = "状态不能为空")
    private Integer status;
    
    private Integer handlerId;
    
    @Size(max = 1000, message = "处理意见长度不能超过 1000 字符")
    private String handleOpinion;
}
