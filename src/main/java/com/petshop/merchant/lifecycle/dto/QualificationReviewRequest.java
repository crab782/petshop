package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.io.Serializable;

/**
 * 资质审核请求 DTO
 * 
 * 用于审核人员对商户资质进行审核时的请求参数。
 */
@Data
public class QualificationReviewRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 资质 ID
     */
    @NotNull(message = "资质 ID 不能为空")
    private Long id;

    /**
     * 审核结果：approved-通过，rejected-拒绝
     */
    @NotBlank(message = "审核结果不能为空")
    private String reviewResult;

    /**
     * 审核备注
     */
    private String reviewComment;

    /**
     * 审核人 ID
     */
    @NotNull(message = "审核人 ID 不能为空")
    private Long reviewerId;
}
