package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 物流服务商管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class LogisticsProviderResponse {
    
    /**
     * 物流商 ID
     */
    private Integer id;
    
    /**
     * 物流商名称
     */
    private String logisticsName;
    
    /**
     * 物流商类型：1-快递，2-冷链物流，3-同城配送，4-其他
     */
    private Integer logisticsType;
    
    /**
     * 物流商类型名称
     */
    private String logisticsTypeName;
    
    /**
     * 联系人
     */
    private String contactPerson;
    
    /**
     * 联系电话
     */
    private String contactPhone;
    
    /**
     * 联系邮箱
     */
    private String contactEmail;
    
    /**
     * 物流商官网 URL
     */
    private String website;
    
    /**
     * 物流跟踪 API URL
     */
    private String trackingApiUrl;
    
    /**
     * 服务区域
     */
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
     * 合作开始日期
     */
    private String cooperationStartDate;
    
    /**
     * 总订单数
     */
    private Integer totalOrders;
    
    /**
     * 准时送达率（百分比）
     */
    private Double onTimeRate;
    
    /**
     * 平均评分
     */
    private Double averageRating;
    
    /**
     * 备注
     */
    private String remark;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
