package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 供应商管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class SupplierResponse {
    
    /**
     * 供应商 ID
     */
    private Integer id;
    
    /**
     * 供应商名称
     */
    private String supplierName;
    
    /**
     * 供应商类型：1-生产商，2-经销商，3-批发商，4-其他
     */
    private Integer supplierType;
    
    /**
     * 供应商类型名称
     */
    private String supplierTypeName;
    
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
     * 公司地址
     */
    private String companyAddress;
    
    /**
     * 营业执照号
     */
    private String businessLicense;
    
    /**
     * 开户银行
     */
    private String bankName;
    
    /**
     * 银行账号
     */
    private String bankAccount;
    
    /**
     * 信用评级：1-AAA，2-AA，3-A，4-B，5-C
     */
    private Integer creditRating;
    
    /**
     * 状态：0-禁用，1-启用
     */
    private Integer status;
    
    /**
     * 合作开始日期
     */
    private String cooperationStartDate;
    
    /**
     * 供应商品数量
     */
    private Integer productCount;
    
    /**
     * 采购订单数量
     */
    private Integer purchaseOrderCount;
    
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
