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
 * 预约异常请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppointmentExceptionRequest {
    private Integer id;
    
    private Integer merchantId;
    
    @NotNull(message = "预约 ID 不能为空")
    private Integer appointmentId;
    
    @NotBlank(message = "异常类型不能为空")
    @Size(max = 50, message = "异常类型长度不能超过 50 字符")
    private String exceptionType;
    
    @Size(max = 50, message = "异常编码长度不能超过 50 字符")
    private String exceptionCode;
    
    @NotBlank(message = "异常描述不能为空")
    @Size(max = 2000, message = "异常描述长度不能超过 2000 字符")
    private String description;
    
    @Size(max = 2000, message = "证据长度不能超过 2000 字符")
    private String evidence;
    
    @NotNull(message = "严重程度不能为空")
    private Integer severityLevel;
    
    private Integer handlerId;
    
    @Size(max = 100, message = "处理方式长度不能超过 100 字符")
    private String handleMethod;
    
    @Size(max = 2000, message = "处理结果长度不能超过 2000 字符")
    private String handleResult;
    
    @DecimalMin(value = "0.00", message = "补偿金额不能为负数")
    private BigDecimal compensationAmount;
    
    @Size(max = 1000, message = "处理意见长度不能超过 1000 字符")
    private String handleOpinion;
    
    private LocalDateTime exceptionTime;
    
    @NotNull(message = "状态不能为空")
    private Integer status;
}
