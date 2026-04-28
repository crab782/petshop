package com.petshop.dto.erp;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 物流服务商管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class LogisticsProviderRequest {
    
    /**
     * 物流商 ID
     */
    private Integer id;
    
    /**
     * 物流商名称
     */
    @NotBlank(message = "物流商名称不能为空")
    @Size(max = 100, message = "物流商名称长度不能超过 100 字符")
    private String logisticsName;
    
    /**
     * 物流商类型：1-快递，2-冷链物流，3-同城配送，4-其他
     */
    @NotNull(message = "物流商类型不能为空")
    private Integer logisticsType;
    
    /**
     * 联系人
     */
    @Size(max = 50, message = "联系人长度不能超过 50 字符")
    private String contactPerson;
    
    /**
     * 联系电话
     */
    @Size(max = 20, message = "联系电话长度不能超过 20 字符")
    private String contactPhone;
    
    /**
     * 联系邮箱
     */
    @Size(max = 100, message = "联系邮箱长度不能超过 100 字符")
    private String contactEmail;
    
    /**
     * 物流商官网 URL
     */
    @Size(max = 500, message = "物流商官网 URL 长度不能超过 500 字符")
    private String website;
    
    /**
     * 物流跟踪 API URL
     */
    @Size(max = 500, message = "物流跟踪 API URL 长度不能超过 500 字符")
    private String trackingApiUrl;
    
    /**
     * API 密钥
     */
    @Size(max = 200, message = "API 密钥长度不能超过 200 字符")
    private String apiKey;
    
    /**
     * 服务区域
     */
    @Size(max = 500, message = "服务区域长度不能超过 500 字符")
    private String serviceArea;
    
    /**
     * 配送时效（天）
     */
    private Integer deliveryDays;
    
    /**
     * 状态：0-禁用，1-启用
     */
    private Integer status;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
