package com.petshop.finance.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

/**
 * 理赔申请请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClaimApplicationRequest {

    @NotNull(message = "保单 ID 不能为空")
    private Integer policyId;

    @NotNull(message = "用户 ID 不能为空")
    private Integer userId;

    @NotNull(message = "理赔金额不能为空")
    @Min(value = 0, message = "理赔金额不能为负数")
    private BigDecimal claimAmount;

    @NotNull(message = "理赔原因不能为空")
    @Size(max = 500, message = "理赔原因长度不能超过 500 字符")
    private String reason;

    @Size(max = 2000, message = "理赔描述长度不能超过 2000 字符")
    private String description;

    private String evidenceImages;

    private String medicalRecords;
}
