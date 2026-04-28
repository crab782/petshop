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
 * 供应商管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class SupplierRequest {
    
    /**
     * 供应商 ID
     */
    private Integer id;
    
    /**
     * 供应商名称
     */
    @NotBlank(message = "供应商名称不能为空")
    @Size(max = 100, message = "供应商名称长度不能超过 100 字符")
    private String supplierName;
    
    /**
     * 供应商类型：1-生产商，2-经销商，3-批发商，4-其他
     */
    @NotNull(message = "供应商类型不能为空")
    private Integer supplierType;
    
    /**
     * 联系人
     */
    @NotBlank(message = "联系人不能为空")
    @Size(max = 50, message = "联系人长度不能超过 50 字符")
    private String contactPerson;
    
    /**
     * 联系电话
     */
    @NotBlank(message = "联系电话不能为空")
    @Size(max = 20, message = "联系电话长度不能超过 20 字符")
    private String contactPhone;
    
    /**
     * 联系邮箱
     */
    @Size(max = 100, message = "联系邮箱长度不能超过 100 字符")
    private String contactEmail;
    
    /**
     * 公司地址
     */
    @Size(max = 255, message = "公司地址长度不能超过 255 字符")
    private String companyAddress;
    
    /**
     * 营业执照号
     */
    @Size(max = 50, message = "营业执照号长度不能超过 50 字符")
    private String businessLicense;
    
    /**
     * 开户银行
     */
    @Size(max = 100, message = "开户银行长度不能超过 100 字符")
    private String bankName;
    
    /**
     * 银行账号
     */
    @Size(max = 50, message = "银行账号长度不能超过 50 字符")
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
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
