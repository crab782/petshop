package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;

/**
 * 发票申请请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceApplicationRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 订单 ID
     */
    private Integer orderId;

    /**
     * 订单号
     */
    private String orderNo;

    /**
     * 发票类型 (ELECTRONIC_NORMAL/ELECTRONIC_SPECIAL/PAPER)
     */
    private String invoiceType;

    /**
     * 发票抬头类型 (PERSONAL/COMPANY)
     */
    private String titleType;

    /**
     * 发票抬头
     */
    private String title;

    /**
     * 纳税人识别号 (公司抬头必填)
     */
    private String taxNumber;

    /**
     * 公司注册地址
     */
    private String companyAddress;

    /**
     * 公司电话
     */
    private String companyPhone;

    /**
     * 开户银行
     */
    private String bankName;

    /**
     * 银行账号
     */
    private String bankAccount;

    /**
     * 发票内容
     */
    private String invoiceContent;

    /**
     * 发票金额
     */
    private java.math.BigDecimal invoiceAmount;

    /**
     * 收票人姓名
     */
    private String receiverName;

    /**
     * 收票人电话
     */
    private String receiverPhone;

    /**
     * 收票地址 (纸质发票必填)
     */
    private String receiverAddress;

    /**
     * 邮政编码 (纸质发票必填)
     */
    private String zipCode;

    /**
     * 电子邮箱 (电子发票必填)
     */
    private String email;

    /**
     * 备注
     */
    private String remark;

    /**
     * 申请人 ID
     */
    private Integer applicantId;
}
