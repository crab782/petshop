package com.petshop.orderhub.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 发票申请 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceApplicationDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 发票申请 ID
     */
    private Integer id;

    /**
     * 发票申请单号
     */
    private String applicationNo;

    /**
     * 订单 ID
     */
    private Integer orderId;

    /**
     * 订单号
     */
    private String orderNo;

    /**
     * 用户 ID
     */
    private Integer userId;

    /**
     * 用户名称
     */
    private String userName;

    /**
     * 商家 ID
     */
    private Integer merchantId;

    /**
     * 商家名称
     */
    private String merchantName;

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
     * 纳税人识别号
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
    private BigDecimal invoiceAmount;

    /**
     * 收票人姓名
     */
    private String receiverName;

    /**
     * 收票人电话
     */
    private String receiverPhone;

    /**
     * 收票地址
     */
    private String receiverAddress;

    /**
     * 邮政编码
     */
    private String zipCode;

    /**
     * 电子邮箱
     */
    private String email;

    /**
     * 申请状态 (PENDING/APPROVED/ISSUED/SENT/COMPLETED)
     */
    private String applicationStatus;

    /**
     * 备注
     */
    private String remark;

    /**
     * 审核人 ID
     */
    private Integer reviewerId;

    /**
     * 审核意见
     */
    private String reviewComment;

    /**
     * 审核时间
     */
    private LocalDateTime reviewedAt;

    /**
     * 发票开具时间
     */
    private LocalDateTime issuedAt;

    /**
     * 发票号码
     */
    private String invoiceNumber;

    /**
     * 发票代码
     */
    private String invoiceCode;

    /**
     * 发票 PDF URL (电子发票)
     */
    private String invoicePdfUrl;

    /**
     * 物流单号 (纸质发票)
     */
    private String trackingNumber;

    /**
     * 物流公司 (纸质发票)
     */
    private String logisticsCompany;

    /**
     * 发货时间 (纸质发票)
     */
    private LocalDateTime shippedAt;

    /**
     * 签收时间 (纸质发票)
     */
    private LocalDateTime receivedAt;

    /**
     * 申请人 ID
     */
    private Integer applicantId;

    /**
     * 创建时间
     */
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    private LocalDateTime updatedAt;
}
