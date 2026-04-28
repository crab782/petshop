package com.petshop.dto.merchant;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.io.Serializable;

/**
 * 店铺状态更新 DTO
 */
@Data
public class ShopStatusDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 店铺 ID
     */
    private Integer id;

    /**
     * 店铺状态：open/closed
     */
    @NotBlank(message = "店铺状态不能为空")
    private String shopStatus;

    /**
     * 状态变更原因
     */
    private String changeReason;
}
