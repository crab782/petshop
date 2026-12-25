package com.petshop.entity.erp.purchase;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 供应商实体
 * 用于记录供应商基本信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_supplier")
public class Supplier implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 供应商 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 供应商编号
     */
    @TableField("supplier_code")
    private String supplierCode;

    /**
     * 供应商名称
     */
    @TableField("supplier_name")
    private String supplierName;

    /**
     * 供应商类型：manufacturer-生产商/distributor-经销商/agent-代理商/other-其他
     */
    @TableField("supplier_type")
    private String supplierType;

    /**
     * 统一社会信用代码
     */
    @TableField("credit_code")
    private String creditCode;

    /**
     * 法人代表
     */
    @TableField("legal_representative")
    private String legalRepresentative;

    /**
     * 注册资本
     */
    @TableField("registered_capital")
    private String registeredCapital;

    /**
     * 成立日期
     */
    @TableField("establish_date")
    private LocalDateTime establishDate;

    /**
     * 经营期限
     */
    @TableField("business_term")
    private String businessTerm;

    /**
     * 联系人
     */
    @TableField("contact_person")
    private String contactPerson;

    /**
     * 联系人职位
     */
    @TableField("contact_position")
    private String contactPosition;

    /**
     * 联系电话
     */
    @TableField("contact_phone")
    private String contactPhone;

    /**
     * 手机号码
     */
    @TableField("contact_mobile")
    private String contactMobile;

    /**
     * 传真
     */
    @TableField("fax")
    private String fax;

    /**
     * 邮箱
     */
    @TableField("email")
    private String email;

    /**
     * 网址
     */
    @TableField("website")
    private String website;

    /**
     * 省份
     */
    @TableField("province")
    private String province;

    /**
     * 城市
     */
    @TableField("city")
    private String city;

    /**
     * 区县
     */
    @TableField("district")
    private String district;

    /**
     * 详细地址
     */
    @TableField("address")
    private String address;

    /**
     * 邮政编码
     */
    @TableField("postal_code")
    private String postalCode;

    /**
     * 开户银行
     */
    @TableField("bank_name")
    private String bankName;

    /**
     * 银行账号
     */
    @TableField("bank_account")
    private String bankAccount;

    /**
     * 纳税人识别号
     */
    @TableField("tax_number")
    private String taxNumber;

    /**
     * 经营范围
     */
    @TableField("business_scope")
    private String businessScope;

    /**
     * 主营产品
     */
    @TableField("main_products")
    private String mainProducts;

    /**
     * 供应商等级：A-优秀/B-良好/C-一般/D-较差
     */
    @TableField("supplier_level")
    private String supplierLevel;

    /**
     * 合作状态：cooperating-合作中/suspended-暂停/terminated-终止
     */
    @TableField("cooperation_status")
    private String cooperationStatus;

    /**
     * 合作开始日期
     */
    @TableField("cooperation_start_date")
    private LocalDateTime cooperationStartDate;

    /**
     * 合作结束日期
     */
    @TableField("cooperation_end_date")
    private LocalDateTime cooperationEndDate;

    /**
     * 付款方式
     */
    @TableField("payment_method")
    private String paymentMethod;

    /**
     * 付款账期（天）
     */
    @TableField("payment_term_days")
    private Integer paymentTermDays;

    /**
     * 信用等级
     */
    @TableField("credit_level")
    private String creditLevel;

    /**
     * 信用额度
     */
    @TableField("credit_limit")
    private String creditLimit;

    /**
     * 交货准时率
     */
    @TableField("delivery_rate")
    private String deliveryRate;

    /**
     * 质量合格率
     */
    @TableField("quality_rate")
    private String qualityRate;

    /**
     * 综合评分
     */
    @TableField("total_score")
    private Double totalScore;

    /**
     * 是否优先供应商
     */
    @TableField("is_priority")
    private Boolean isPriority;

    /**
     * 是否战略合作伙伴
     */
    @TableField("is_strategic_partner")
    private Boolean isStrategicPartner;

    /**
     * 营业执照附件
     */
    @TableField("business_license_attachment")
    private String businessLicenseAttachment;

    /**
     * 许可证附件
     */
    @TableField("license_attachment")
    private String licenseAttachment;

    /**
     * 其他附件
     */
    @TableField("other_attachments")
    private String otherAttachments;

    /**
     * 审核状态：pending-待审核/approved-已通过/rejected-已拒绝
     */
    @TableField("approve_status")
    private String approveStatus;

    /**
     * 审核人 ID
     */
    @TableField("approver_id")
    private Integer approverId;

    /**
     * 审核人姓名
     */
    @TableField("approver_name")
    private String approverName;

    /**
     * 审核时间
     */
    @TableField("approve_time")
    private LocalDateTime approveTime;

    /**
     * 审核意见
     */
    @TableField("approve_opinion")
    private String approveOpinion;

    /**
     * 拒绝人 ID
     */
    @TableField("rejecter_id")
    private Integer rejecterId;

    /**
     * 拒绝时间
     */
    @TableField("reject_time")
    private LocalDateTime rejectTime;

    /**
     * 拒绝原因
     */
    @TableField("reject_reason")
    private String rejectReason;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
