package com.petshop.merchant.lifecycle.dto;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 商户入驻申请 DTO
 * 用于商户入驻申请的数据传输
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Data
public class MerchantApplicationDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    private Integer id;

    /**
     * 申请编号
     */
    private String applicationNo;

    /**
     * 用户 ID
     */
    private Integer userId;

    /**
     * 商户类型：individual-个体工商户，enterprise-企业，other-其他
     */
    private String merchantType;

    /**
     * 商户类型文本
     */
    private String merchantTypeLabel;

    /**
     * 商户名称
     */
    private String merchantName;

    /**
     * 经营范围
     */
    private String businessScope;

    /**
     * 联系人姓名
     */
    private String contactPerson;

    /**
     * 联系人电话
     */
    private String contactPhone;

    /**
     * 电子邮箱
     */
    private String email;

    /**
     * 经营地址
     */
    private String address;

    /**
     * 申请状态：pending-待审核，approved-已通过，rejected-已拒绝，withdrawn-已撤回
     */
    private String status;

    /**
     * 状态文本
     */
    private String statusLabel;

    /**
     * 提交时间
     */
    private LocalDateTime submissionTime;

    /**
     * 审核时间
     */
    private LocalDateTime reviewTime;

    /**
     * 审核人 ID
     */
    private Integer reviewerId;

    /**
     * 审核人姓名
     */
    private String reviewerName;

    /**
     * 驳回原因
     */
    private String rejectionReason;

    /**
     * 撤回原因
     */
    private String withdrawalReason;

    /**
     * 撤回时间
     */
    private LocalDateTime withdrawalTime;

    /**
     * 备注说明
     */
    private String remark;

    /**
     * 创建时间
     */
    private LocalDateTime createdTime;

    /**
     * 更新时间
     */
    private LocalDateTime updatedTime;
}
