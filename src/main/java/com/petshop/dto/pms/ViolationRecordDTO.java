package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 违规记录 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ViolationRecordDTO {
    private Integer id;
    private Integer merchantId;
    private String merchantName;
    private Integer serviceId;
    private String serviceName;
    private String violationType;
    private String violationCode;
    private String description;
    private String evidence;
    private Integer severityLevel;
    private Integer penaltyType;
    private BigDecimal penaltyAmount;
    private Integer penaltyPoints;
    private String penaltyDescription;
    private LocalDateTime penaltyStartTime;
    private LocalDateTime penaltyEndTime;
    private Integer status;
    private Integer handlerId;
    private String handlerName;
    private String handleOpinion;
    private LocalDateTime handleTime;
    private Integer isAppealed;
    private String appealReason;
    private LocalDateTime appealTime;
    private String appealResult;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
