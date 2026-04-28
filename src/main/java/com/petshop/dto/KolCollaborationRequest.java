package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class KolCollaborationRequest {

    @NotBlank(message = "KOL名称不能为空")
    private String kolName;

    @NotBlank(message = "KOL平台不能为空")
    private String kolPlatform;

    @NotBlank(message = "KOL账号不能为空")
    private String kolAccount;

    private Integer kolFollowerCount;

    @NotNull(message = "商家ID不能为空")
    private Long merchantId;

    private Long productId;

    @NotBlank(message = "协作类型不能为空")
    private String collaborationType;

    @NotNull(message = "开始时间不能为空")
    private LocalDateTime startTime;

    private LocalDateTime endTime;

    @NotNull(message = "合同金额不能为空")
    private BigDecimal contractAmount;

    @NotNull(message = "佣金比例不能为空")
    private BigDecimal commissionRate;

    private String promotionLink;

    private String promotionCode;

    private String remark;
}
