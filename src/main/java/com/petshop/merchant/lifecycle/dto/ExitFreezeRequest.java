package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import java.io.Serializable;

/**
 * 退出冻结请求 DTO
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Data
public class ExitFreezeRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 商户 ID
     */
    private Integer merchantId;

    /**
     * 冻结原因
     */
    private String freezeReason;

    /**
     * 冻结说明
     */
    private String freezeDescription;

    /**
     * 操作人 ID
     */
    private Integer operatorId;
}
