package com.petshop.dto.merchant;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.io.Serializable;

/**
 * 店铺信息更新 DTO
 */
@Data
public class MerchantShopUpdateDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 店铺 ID
     */
    private Integer id;

    /**
     * 店铺名称
     */
    @NotBlank(message = "店铺名称不能为空")
    @Size(max = 100, message = "店铺名称不能超过 100 字符")
    private String shopName;

    /**
     * 店铺描述
     */
    @Size(max = 500, message = "店铺描述不能超过 500 字符")
    private String description;

    /**
     * 店铺地址
     */
    @NotBlank(message = "店铺地址不能为空")
    @Size(max = 255, message = "店铺地址不能超过 255 字符")
    private String address;

    /**
     * 省份
     */
    @NotBlank(message = "省份不能为空")
    private String province;

    /**
     * 城市
     */
    @NotBlank(message = "城市不能为空")
    private String city;

    /**
     * 区县
     */
    private String district;

    /**
     * 经度
     */
    private Double longitude;

    /**
     * 纬度
     */
    private Double latitude;

    /**
     * 联系电话
     */
    @NotBlank(message = "联系电话不能为空")
    @Size(max = 20, message = "联系电话不能超过 20 字符")
    private String phone;

    /**
     * 营业时间
     */
    private String businessHours;

    /**
     * 店铺 Logo URL
     */
    private String shopLogo;
}
