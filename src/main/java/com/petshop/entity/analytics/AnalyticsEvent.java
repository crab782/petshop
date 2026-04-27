package com.petshop.entity.analytics;

import com.baomidou.mybatisplus.annotation.FieldFill;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("analytics_event")
public class AnalyticsEvent implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Integer userId;

    @TableField("session_id")
    private String sessionId;

    @TableField("event_type")
    private String eventType;

    @TableField("event_name")
    private String eventName;

    @TableField("event_category")
    private String eventCategory;

    @TableField("event_action")
    private String eventAction;

    @TableField("event_label")
    private String eventLabel;

    @TableField("event_value")
    private BigDecimal eventValue;

    @TableField("page_url")
    private String pageUrl;

    @TableField("page_title")
    private String pageTitle;

    @TableField("referrer_url")
    private String referrerUrl;

    @TableField("device_type")
    private String deviceType;

    @TableField("browser")
    private String browser;

    @TableField("browser_version")
    private String browserVersion;

    @TableField("os")
    private String os;

    @TableField("os_version")
    private String osVersion;

    @TableField("screen_resolution")
    private String screenResolution;

    @TableField("ip_address")
    private String ipAddress;

    @TableField("geo_country")
    private String geoCountry;

    @TableField("geo_province")
    private String geoProvince;

    @TableField("geo_city")
    private String geoCity;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("product_id")
    private Integer productId;

    @TableField("service_id")
    private Integer serviceId;

    @TableField("order_id")
    private Integer orderId;

    @TableField("custom_properties")
    private String customProperties;

    @TableField("utm_source")
    private String utmSource;

    @TableField("utm_medium")
    private String utmMedium;

    @TableField("utm_campaign")
    private String utmCampaign;

    @TableField("utm_term")
    private String utmTerm;

    @TableField("utm_content")
    private String utmContent;

    @TableField("event_time")
    private LocalDateTime eventTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
