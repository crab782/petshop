package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import java.io.Serializable;

/**
 * 退出审核请求 DTO
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Data
public class ExitReviewRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 退出申请 ID
     */
    private Integer id;

    /**
     * 审核结果：approved-通过，rejected-驳回
     */
    private String reviewResult;

    /**
     * 审核意见
     */
    private String reviewComment;

    /**
     * 审核人 ID
     */
    private Integer reviewerId;
}
