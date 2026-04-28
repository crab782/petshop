package com.petshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class LogisticsOrderRequest {

    @NotNull(message = "商家ID不能为空")
    private Long merchantId;

    @NotNull(message = "店铺ID不能为空")
    private Long shopId;

    @NotBlank(message = "订单号不能为空")
    private String orderNo;

    @NotBlank(message = "物流商编码不能为空")
    private String providerCode;

    @NotBlank(message = "寄件人姓名不能为空")
    private String senderName;

    @NotBlank(message = "寄件人电话不能为空")
    private String senderPhone;

    private String senderProvince;
    private String senderCity;
    private String senderDistrict;
    private String senderAddress;

    @NotBlank(message = "收件人姓名不能为空")
    private String receiverName;

    @NotBlank(message = "收件人电话不能为空")
    private String receiverPhone;

    @NotBlank(message = "收件人省份不能为空")
    private String receiverProvince;

    @NotBlank(message = "收件人城市不能为空")
    private String receiverCity;

    private String receiverDistrict;

    @NotBlank(message = "收件人地址不能为空")
    private String receiverAddress;

    @NotNull(message = "包裹重量不能为空")
    private BigDecimal weight;

    private BigDecimal length;
    private BigDecimal width;
    private BigDecimal height;

    private String goodsName;
    private String goodsType;
    private Integer goodsCount;

    private Integer isInsured;
    private BigDecimal insuredAmount;

    private Integer isCod;
    private BigDecimal codAmount;

    private String remark;
    private String callbackUrl;
}
