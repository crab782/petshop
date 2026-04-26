package com.petshop.merchant.lifecycle.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 商户入驻申请实体类
 * 用于记录商户入驻申请的完整信息
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@TableName("merchant_application")
public class MerchantApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 申请编号
     */
    @TableField("application_no")
    private String applicationNo;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    private Integer userId;

    /**
     * 商户类型：individual-个体工商户，enterprise-企业，other-其他
     */
    @TableField("merchant_type")
    private String merchantType;

    /**
     * 商户名称
     */
    @TableField("merchant_name")
    private String merchantName;

    /**
     * 经营范围
     */
    @TableField("business_scope")
    private String businessScope;

    /**
     * 联系人姓名
     */
    @TableField("contact_person")
    private String contactPerson;

    /**
     * 联系人电话
     */
    @TableField("contact_phone")
    private String contactPhone;

    /**
     * 电子邮箱
     */
    @TableField("email")
    private String email;

    /**
     * 经营地址
     */
    @TableField("address")
    private String address;

    /**
     * 申请状态：pending-待审核，approved-已通过，rejected-已拒绝，withdrawn-已撤回
     */
    @TableField("status")
    private String status = "pending";

    /**
     * 提交时间
     */
    @TableField("submission_time")
    private LocalDateTime submissionTime;

    /**
     * 审核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 审核人 ID
     */
    @TableField("reviewer_id")
    private Integer reviewerId;

    /**
     * 驳回原因
     */
    @TableField("rejection_reason")
    private String rejectionReason;

    /**
     * 撤回原因
     */
    @TableField("withdrawal_reason")
    private String withdrawalReason;

    /**
     * 撤回时间
     */
    @TableField("withdrawal_time")
    private LocalDateTime withdrawalTime;

    /**
     * 备注说明
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_time", fill = FieldFill.INSERT)
    private LocalDateTime createdTime;

    /**
     * 更新时间
     */
    @TableField(value = "updated_time", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedTime;
}
