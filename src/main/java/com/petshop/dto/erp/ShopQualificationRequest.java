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
 * 店铺资质管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopQualificationRequest {
    
    /**
     * 资质 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    @NotNull(message = "商家 ID 不能为空")
    private Integer merchantId;
    
    /**
     * 资质类型：1-营业执照，2-经营许可证，3-卫生许可证，4-其他
     */
    @NotNull(message = "资质类型不能为空")
    private Integer qualificationType;
    
    /**
     * 资质名称
     */
    @NotBlank(message = "资质名称不能为空")
    @Size(max = 100, message = "资质名称长度不能超过 100 字符")
    private String qualificationName;
    
    /**
     * 资质编号
     */
    @Size(max = 50, message = "资质编号长度不能超过 50 字符")
    private String qualificationNumber;
    
    /**
     * 资质图片 URL
     */
    @Size(max = 500, message = "资质图片 URL 长度不能超过 500 字符")
    private String qualificationImage;
    
    /**
     * 有效期开始日期
     */
    private String validFrom;
    
    /**
     * 有效期结束日期
     */
    private String validTo;
    
    /**
     * 备注
     */
    @Size(max = 500, message = "备注长度不能超过 500 字符")
    private String remark;
}
