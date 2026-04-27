package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商品价格基准库实体
 * 用于存储和管理商品价格基准数据
 * 对应数据库表：risk_price_baseline
 * 
 * @author PetShop
 * @since 2026-04-26
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_price_baseline")
@Schema(description = "商品价格基准库")
public class RiskPriceBaseline implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 商品类型（如：活体宠物/宠物食品/宠物用品）
     */
    @TableField("product_type")
    @Schema(description = "商品类型")
    private String productType;

    /**
     * 分类 ID
     */
    @TableField("category_id")
    @Schema(description = "分类 ID")
    private Integer categoryId;

    /**
     * 商品名称（用于模糊匹配）
     */
    @TableField("product_name")
    @Schema(description = "商品名称")
    private String productName;

    /**
     * 基准类型
     */
    @TableField("baseline_type")
    @Schema(description = "基准类型：average/median/min/max")
    private String baselineType;

    /**
     * 基准价格
     */
    @TableField("baseline_price")
    @Schema(description = "基准价格")
    private BigDecimal baselinePrice;

    /**
     * 最低价格
     */
    @TableField("min_price")
    @Schema(description = "最低价格")
    private BigDecimal minPrice;

    /**
     * 最高价格
     */
    @TableField("max_price")
    @Schema(description = "最高价格")
    private BigDecimal maxPrice;

    /**
     * 样本数量
     */
    @TableField("sample_size")
    @Schema(description = "样本数量")
    private Integer sampleSize;

    /**
     * 数据来源
     */
    @TableField("data_source")
    @Schema(description = "数据来源：platform/market/mixed")
    private String dataSource;

    /**
     * 更新频率
     */
    @TableField("update_frequency")
    @Schema(description = "更新频率：daily/weekly/monthly")
    private String updateFrequency;

    /**
     * 最后更新时间
     */
    @TableField("last_updated_at")
    @Schema(description = "最后更新时间")
    private LocalDateTime lastUpdatedAt;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：active/inactive")
    private String status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
