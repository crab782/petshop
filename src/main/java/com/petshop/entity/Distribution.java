package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_distribution")
public class Distribution implements Serializable {

    public Integer getParentId() {
        return this.parentDistributorId;
    }

    public void setParentId(Integer parentId) {
        this.parentDistributorId = parentId;
    }

    public Integer getLevel() {
        return this.distributorLevel;
    }

    public void setLevel(Integer level) {
        this.distributorLevel = level;
    }

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("parent_distributor_id")
    private Integer parentDistributorId;

    @TableField(exist = false)
    private Integer parentId;

    @TableField("distributor_level")
    private Integer distributorLevel;

    @TableField(exist = false)
    private Integer level;

    @TableField("distributor_code")
    private String distributorCode;

    @TableField("distributor_type")
    private String distributorType;

    @TableField("company_name")
    private String companyName;

    @TableField("business_license")
    private String businessLicense;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("team_commission_rate")
    private BigDecimal teamCommissionRate;

    @TableField("total_sales")
    private BigDecimal totalSales;

    @TableField("total_commission")
    private BigDecimal totalCommission;

    @TableField("withdrawn_commission")
    private BigDecimal withdrawnCommission;

    @TableField("pending_commission")
    private BigDecimal pendingCommission;

    @TableField("available_commission")
    private BigDecimal availableCommission;

    @TableField("total_referrals")
    private Integer totalReferrals;

    @TableField("total_team_members")
    private Integer totalTeamMembers;

    @TableField("bank_account")
    private String bankAccount;

    @TableField("bank_name")
    private String bankName;

    @TableField("account_holder")
    private String accountHolder;

    @TableField("alipay_account")
    private String alipayAccount;

    @TableField("wechat_account")
    private String wechatAccount;

    @TableField("status")
    private String status;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("auditor_id")
    private Integer auditorId;

    @TableField("reject_reason")
    private String rejectReason;

    @TableField("join_time")
    private LocalDateTime joinTime;

    @TableField("quit_time")
    private LocalDateTime quitTime;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
