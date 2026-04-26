package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.AssetStatus;
import com.petshop.enums.AssetType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 资产管理实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_asset")
@Schema(description = "资产管理")
public class OaAsset {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 资产编号
     */
    @Schema(description = "资产编号")
    private String assetNo;

    /**
     * 资产名称
     */
    @Schema(description = "资产名称")
    private String assetName;

    /**
     * 资产类型
     */
    @Schema(description = "资产类型")
    private AssetType assetType;

    /**
     * 规格型号
     */
    @Schema(description = "规格型号")
    private String specification;

    /**
     * 品牌
     */
    @Schema(description = "品牌")
    private String brand;

    /**
     * 单位
     */
    @Schema(description = "单位")
    private String unit;

    /**
     * 数量
     */
    @Schema(description = "数量")
    private Integer quantity;

    /**
     * 单价
     */
    @Schema(description = "单价")
    private BigDecimal unitPrice;

    /**
     * 总价
     */
    @Schema(description = "总价")
    private BigDecimal totalPrice;

    /**
     * 供应商
     */
    @Schema(description = "供应商")
    private String supplier;

    /**
     * 供应商联系人
     */
    @Schema(description = "供应商联系人")
    private String supplierContact;

    /**
     * 供应商电话
     */
    @Schema(description = "供应商电话")
    private String supplierPhone;

    /**
     * 购买日期
     */
    @Schema(description = "购买日期")
    private LocalDateTime purchaseDate;

    /**
     * 使用部门 ID
     */
    @Schema(description = "使用部门 ID")
    private Integer departmentId;

    /**
     * 使用部门名称
     */
    @Schema(description = "使用部门名称")
    private String departmentName;

    /**
     * 使用人 ID
     */
    @Schema(description = "使用人 ID")
    private Integer userId;

    /**
     * 使用人姓名
     */
    @Schema(description = "使用人姓名")
    private String userName;

    /**
     * 使用人电话
     */
    @Schema(description = "使用人电话")
    private String userPhone;

    /**
     * 存放地点
     */
    @Schema(description = "存放地点")
    private String location;

    /**
     * 资产状态
     */
    @Schema(description = "资产状态")
    private AssetStatus status;

    /**
     * 折旧年限
     */
    @Schema(description = "折旧年限")
    private Integer depreciationYears;

    /**
     * 已折旧金额
     */
    @Schema(description = "已折旧金额")
    private BigDecimal depreciatedAmount;

    /**
     * 剩余价值
     */
    @Schema(description = "剩余价值")
    private BigDecimal residualValue;

    /**
     * 保修期限（月）
     */
    @Schema(description = "保修期限")
    private Integer warrantyPeriod;

    /**
     * 保修到期日期
     */
    @Schema(description = "保修到期日期")
    private LocalDateTime warrantyExpiryDate;

    /**
     * 图片 URL
     */
    @Schema(description = "图片 URL")
    private String imageUrl;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
