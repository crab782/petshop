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
 * 物流商表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("logistics_provider")
public class LogisticsProvider implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 物流商 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 物流商名称
     */
    @TableField("provider_name")
    private String providerName;

    /**
     * 物流商编码
     */
    @TableField("provider_code")
    private String providerCode;

    /**
     * 物流商标志 URL
     */
    @TableField("provider_logo")
    private String providerLogo;

    /**
     * 物流类型：1-快递，2-零担，3-整车，4-冷链，5-同城配送
     */
    @TableField("logistics_type")
    private Integer logisticsType;

    /**
     * 服务热线
     */
    @TableField("service_phone")
    private String servicePhone;

    /**
     * 客服邮箱
     */
    @TableField("service_email")
    private String serviceEmail;

    /**
     * 公司网站
     */
    @TableField("website")
    private String website;

    /**
     * 公司地址
     */
    @TableField("company_address")
    private String companyAddress;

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
     * 合作状态：0-未合作，1-合作中，2-已终止
     */
    @TableField("cooperation_status")
    private Integer cooperationStatus;

    /**
     * 服务区域（JSON 格式存储）
     */
    @TableField("service_areas")
    private String serviceAreas;

    /**
     * 是否支持冷链：0-否，1-是
     */
    @TableField("support_cold_chain")
    private Integer supportColdChain;

    /**
     * 是否支持 COD：0-否，1-是
     */
    @TableField("support_cod")
    private Integer supportCod;

    /**
     * 平均配送时效（小时）
     */
    @TableField("avg_delivery_time")
    private Integer avgDeliveryTime;

    /**
     * 基础运费（元/公斤）
     */
    @TableField("base_freight")
    private BigDecimal baseFreight;

    /**
     * 续重运费（元/公斤）
     */
    @TableField("additional_freight")
    private BigDecimal additionalFreight;

    /**
     * 总发货次数
     */
    @TableField("total_shipment_count")
    private Integer totalShipmentCount;

    /**
     * 准时送达率（百分比）
     */
    @TableField("on_time_rate")
    private BigDecimal onTimeRate;

    /**
     * 货物破损率（百分比）
     */
    @TableField("damage_rate")
    private BigDecimal damageRate;

    /**
     * 客户投诉率（百分比）
     */
    @TableField("complaint_rate")
    private BigDecimal complaintRate;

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
