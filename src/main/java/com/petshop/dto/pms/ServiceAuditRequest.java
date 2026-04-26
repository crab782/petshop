package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 服务审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceAuditRequest {
    @NotNull(message = "审核 ID 不能为空")
    private Integer id;
    
    @NotNull(message = "服务 ID 不能为空")
    private Integer serviceId;
    
    @NotNull(message = "审核结果不能为空")
    private Integer auditResult;
    
    @Size(max = 500, message = "审核意见长度不能超过 500 字符")
    private String auditOpinion;
    
    private Integer isUrgent;
}
