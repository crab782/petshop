package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 供应商表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("supplier")
public class Supplier implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 供应商 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 供应商名称
     */
    @TableField("supplier_name")
    private String supplierName;

    /**
     * 供应商编码
     */
    @TableField("supplier_code")
    private String supplierCode;

    /**
     * 供应商类型：1-生产商，2-经销商，3-代理商，4-其他
     */
    @TableField("supplier_type")
    private Integer supplierType;

    /**
     * 联系人姓名
     */
    @TableField("contact_person")
    private String contactPerson;

    /**
     * 联系电话
     */
    @TableField("contact_phone")
    private String contactPhone;

    /**
     * 联系邮箱
     */
    @TableField("contact_email")
    private String contactEmail;

    /**
     * 公司地址
     */
    @TableField("company_address")
    private String companyAddress;

    /**
     * 营业执照号
     */
    @TableField("business_license")
    private String businessLicense;

    /**
     * 营业执照图片 URL
     */
    @TableField("business_license_image")
    private String businessLicenseImage;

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
     * 供应商品类别
     */
    @TableField("product_category")
    private String productCategory;

    /**
     * 合作状态：0-未合作，1-合作中，2-已终止，3-黑名单
     */
    @TableField("cooperation_status")
    private Integer cooperationStatus;

    /**
     * 供应商评级：1-普通，2-良好，3-优秀，4-战略
     */
    @TableField("supplier_level")
    private Integer supplierLevel;

    /**
     * 总采购金额
     */
    @TableField("total_purchase_amount")
    private BigDecimal totalPurchaseAmount;

    /**
     * 总采购次数
     */
    @TableField("total_purchase_count")
    private Integer totalPurchaseCount;

    /**
     * 履约评分
     */
    @TableField("performance_score")
    private BigDecimal performanceScore;

    /**
     * 质量评分
     */
    @TableField("quality_score")
    private BigDecimal qualityScore;

    /**
     * 服务评分
     */
    @TableField("service_score")
    private BigDecimal serviceScore;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
