package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;

/**
 * 店铺列表查询 DTO
 */
@Data
public class MerchantShopListDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 当前页码
     */
    private Integer page = 1;

    /**
     * 每页大小
     */
    private Integer pageSize = 10;

    /**
     * 店铺名称关键字
     */
    private String shopName;

    /**
     * 店铺状态：open/closed/all
     */
    private String shopStatus;

    /**
     * 审核状态：pending/approved/rejected/all
     */
    private String auditStatus;

    /**
     * 省份
     */
    private String province;

    /**
     * 城市
     */
    private String city;

    /**
     * 最小评分
     */
    private Double minRating;

    /**
     * 是否营业中
     */
    private Boolean isOpen;
}
