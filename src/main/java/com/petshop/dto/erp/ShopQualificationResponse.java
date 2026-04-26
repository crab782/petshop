package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/**
 * 店铺资质管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ShopQualificationResponse {
    
    /**
     * 资质 ID
     */
    private Integer id;
    
    /**
     * 商家 ID
     */
    private Integer merchantId;
    
    /**
     * 商家名称
     */
    private String merchantName;
    
    /**
     * 资质类型：1-营业执照，2-经营许可证，3-卫生许可证，4-其他
     */
    private Integer qualificationType;
    
    /**
     * 资质类型名称
     */
    private String qualificationTypeName;
    
    /**
     * 资质名称
     */
    private String qualificationName;
    
    /**
     * 资质编号
     */
    private String qualificationNumber;
    
    /**
     * 资质图片 URL
     */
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
     * 资质状态：0-无效，1-有效，2-过期
     */
    private Integer status;
    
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
