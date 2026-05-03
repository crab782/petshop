package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 预约异常 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentExceptionDTO {
    private Integer id;
    private String exceptionNo;
    private Integer appointmentId;
    private String appointmentNo;
    private Integer merchantId;
    private String merchantName;
    private Integer serviceId;
    private String serviceName;
    private Integer userId;
    private String username;
    private String exceptionType;
    private String exceptionCode;
    private String description;
    private String evidence;
    private Integer severityLevel;
    private Integer status;
    private Integer handlerId;
    private String handlerName;
    private String handleMethod;
    private String handleResult;
    private BigDecimal compensationAmount;
    private String handleOpinion;
    private LocalDateTime handleTime;
    private LocalDateTime exceptionTime;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    // 统计概览字段
    private Long totalCount;
    private Long pendingCount;
    private Long handledCount;
    private Long closedCount;
    private BigDecimal totalCompensation;
}
