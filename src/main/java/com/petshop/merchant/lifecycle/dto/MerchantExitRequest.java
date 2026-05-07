package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import java.io.Serializable;

/**
 * 商户退出申请请求 DTO
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Data
public class MerchantExitRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 商户 ID
     */
    private Integer merchantId;

    /**
     * 退出类型：voluntary-主动退出，forced-强制退出
     */
    private String exitType;

    /**
     * 退出原因
     */
    private String exitReason;

    /**
     * 退出说明
     */
    private String exitDescription;
}
