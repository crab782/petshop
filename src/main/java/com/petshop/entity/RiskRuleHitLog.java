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
@TableName("risk_rule_hit_log")
public class RiskRuleHitLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("rule_id")
    private Integer ruleId;

    @TableField("rule_code")
    private String ruleCode;

    @TableField("rule_name")
    private String ruleName;

    @TableField("entity_type")
    private String entityType;

    @TableField("entity_id")
    private Integer entityId;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("hit_value")
    private BigDecimal hitValue;

    @TableField("threshold_value")
    private BigDecimal thresholdValue;

    @TableField("action_taken")
    private String actionTaken;

    @TableField("hit_context")
    private String hitContext;

    @TableField(value = "hit_time", fill = FieldFill.INSERT)
    private LocalDateTime hitTime;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getRuleId() { return ruleId; }
    public void setRuleId(Integer ruleId) { this.ruleId = ruleId; }
    public String getRuleCode() { return ruleCode; }
    public void setRuleCode(String ruleCode) { this.ruleCode = ruleCode; }
    public String getRuleName() { return ruleName; }
    public void setRuleName(String ruleName) { this.ruleName = ruleName; }
    public String getEntityType() { return entityType; }
    public void setEntityType(String entityType) { this.entityType = entityType; }
    public Integer getEntityId() { return entityId; }
    public void setEntityId(Integer entityId) { this.entityId = entityId; }
    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public BigDecimal getHitValue() { return hitValue; }
    public void setHitValue(BigDecimal hitValue) { this.hitValue = hitValue; }
    public BigDecimal getThresholdValue() { return thresholdValue; }
    public void setThresholdValue(BigDecimal thresholdValue) { this.thresholdValue = thresholdValue; }
    public String getActionTaken() { return actionTaken; }
    public void setActionTaken(String actionTaken) { this.actionTaken = actionTaken; }
    public String getHitContext() { return hitContext; }
    public void setHitContext(String hitContext) { this.hitContext = hitContext; }
    public LocalDateTime getHitTime() { return hitTime; }
    public void setHitTime(LocalDateTime hitTime) { this.hitTime = hitTime; }
}
