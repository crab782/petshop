package com.petshop.entity.platform;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_info")
public class PlatformInfo implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("platform_name")
    private String platformName;

    @TableField("platform_logo")
    private String platformLogo;

    @TableField("platform_description")
    private String platformDescription;

    @TableField("customer_service_phone")
    private String customerServicePhone;

    @TableField("customer_service_email")
    private String customerServiceEmail;

    @TableField("business_license")
    private String businessLicense;

    @TableField("registered_address")
    private String registeredAddress;

    @TableField("website_url")
    private String websiteUrl;

    @TableField("icp_filing")
    private String icpFiling;

    @TableField("status")
    private String status = "active";

    @TableField("version")
    private String version;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getPlatformName() { return platformName; }
    public void setPlatformName(String platformName) { this.platformName = platformName; }
    public String getPlatformLogo() { return platformLogo; }
    public void setPlatformLogo(String platformLogo) { this.platformLogo = platformLogo; }
    public String getPlatformDescription() { return platformDescription; }
    public void setPlatformDescription(String platformDescription) { this.platformDescription = platformDescription; }
    public String getCustomerServicePhone() { return customerServicePhone; }
    public void setCustomerServicePhone(String customerServicePhone) { this.customerServicePhone = customerServicePhone; }
    public String getCustomerServiceEmail() { return customerServiceEmail; }
    public void setCustomerServiceEmail(String customerServiceEmail) { this.customerServiceEmail = customerServiceEmail; }
    public String getBusinessLicense() { return businessLicense; }
    public void setBusinessLicense(String businessLicense) { this.businessLicense = businessLicense; }
    public String getRegisteredAddress() { return registeredAddress; }
    public void setRegisteredAddress(String registeredAddress) { this.registeredAddress = registeredAddress; }
    public String getWebsiteUrl() { return websiteUrl; }
    public void setWebsiteUrl(String websiteUrl) { this.websiteUrl = websiteUrl; }
    public String getIcpFiling() { return icpFiling; }
    public void setIcpFiling(String icpFiling) { this.icpFiling = icpFiling; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
