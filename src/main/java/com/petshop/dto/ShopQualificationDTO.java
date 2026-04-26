package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺资质 DTO
 */
@Data
@Schema(description = "店铺资质信息")
public class ShopQualificationDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "资质 ID")
    private Long id;

    @Schema(description = "店铺 ID")
    private Long shopId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "资质类型：1-营业执照，2-食品经营许可证，3-动物防疫合格证，4-其他")
    private Integer qualificationType;

    @Schema(description = "资质名称")
    private String qualificationName;

    @Schema(description = "资质编号")
    private String qualificationNumber;

    @Schema(description = "资质图片 URL")
    private String qualificationImage;

    @Schema(description = "发证机关")
    private String issuingAuthority;

    @Schema(description = "有效期开始日期")
    private LocalDateTime validFrom;

    @Schema(description = "有效期结束日期")
    private LocalDateTime validTo;

    @Schema(description = "状态：0-无效，1-有效，2-过期")
    private Integer status;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
