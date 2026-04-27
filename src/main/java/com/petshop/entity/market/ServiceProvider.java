package com.petshop.entity.market;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("service_provider")
public class ServiceProvider {

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("name")
    private String name;

    @TableField("type_id")
    private Long typeId;

    @TableField("contact_person")
    private String contactPerson;

    @TableField("phone")
    private String phone;

    @TableField("email")
    private String email;

    @TableField("address")
    private String address;

    @TableField("logo")
    private String logo;

    @TableField("description")
    private String description;

    @TableField("api_key")
    private String apiKey;

    @TableField("api_secret")
    private String apiSecret;

    @TableField("callback_url")
    private String callbackUrl;

    @TableField("status")
    private String status;

    @TableField("rating")
    private BigDecimal rating;

    @TableField("service_count")
    private Integer serviceCount;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("settlement_cycle")
    private Integer settlementCycle;

    @TableField("contract_start")
    private LocalDateTime contractStart;

    @TableField("contract_end")
    private LocalDateTime contractEnd;

    @TableField("created_at")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    private LocalDateTime updatedAt;
}
