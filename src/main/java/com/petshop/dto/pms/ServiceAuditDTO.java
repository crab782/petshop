package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;

/**
 * 服务审核 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceAuditDTO {
    private Integer id;
    private Integer merchantId;
    private String merchantName;
    private Integer serviceId;
    private String serviceName;
    private String auditType;
    private String auditStatus;
    private Integer auditResult;
    private String auditOpinion;
    private Integer auditorId;
    private String auditorName;
    private LocalDateTime auditTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
