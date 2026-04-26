package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 店铺信息 DTO
 */
@Data
public class MerchantShopDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 店铺 ID
     */
    private Integer id;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 店铺名称
     */
    private String shopName;

    /**
     * 店铺 Logo
     */
    private String shopLogo;

    /**
     * 店铺描述
     */
    private String description;

    /**
     * 店铺地址
     */
    private String address;

    /**
     * 省份
     */
    private String province;

    /**
     * 城市
     */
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
    private String phone;

    /**
     * 营业时间（格式：09:00-21:00）
     */
    private String businessHours;

    /**
     * 店铺状态：open/closed
     */
    private String shopStatus;

    /**
     * 审核状态：pending/approved/rejected
     */
    private String auditStatus;

    /**
     * 店铺评分
     */
    private Double rating;

    /**
     * 总评价数
     */
    private Integer reviewCount;

    /**
     * 总服务数
     */
    private Integer serviceCount;

    /**
     * 总商品数
     */
    private Integer productCount;

    /**
     * 是否营业中
     */
    private Boolean isOpen;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
