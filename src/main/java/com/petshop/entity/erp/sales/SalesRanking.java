package com.petshop.entity.erp.sales;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 销量排行实体
 * 用于记录商品销量排行数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_sales_ranking")
public class SalesRanking implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 排行 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 排行类型：sales_quantity-销量/sales_amount-销售额/profit-利润/customer_count-客户数
     */
    @TableField("ranking_type")
    private String rankingType;

    /**
     * 排行维度：product-商品/category-分类/brand-品牌
     */
    @TableField("ranking_dimension")
    private String rankingDimension;

    /**
     * 统计周期：daily-日榜/weekly-周榜/monthly-月榜/quarterly-季榜/yearly-年榜/all_time-总榜
     */
    @TableField("period_type")
    private String periodType;

    /**
     * 统计周期开始日期
     */
    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    /**
     * 统计周期结束日期
     */
    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    /**
     * 排行日期
     */
    @TableField("ranking_date")
    private LocalDateTime rankingDate;

    /**
     * 排行范围：all-全部/category-分类/region-区域
     */
    @TableField("ranking_scope")
    private String rankingScope;

    /**
     * 范围 ID（分类 ID/区域 ID 等）
     */
    @TableField("scope_id")
    private Integer scopeId;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    private Integer productId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 商品分类 ID
     */
    @TableField("category_id")
    private Integer categoryId;

    /**
     * 商品分类名称
     */
    @TableField("category_name")
    private String categoryName;

    /**
     * 品牌
     */
    @TableField("brand")
    private String brand;

    /**
     * 规格型号
     */
    @TableField("specification")
    private String specification;

    /**
     * 单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 销售数量
     */
    @TableField("sales_quantity")
    private Integer salesQuantity;

    /**
     * 销售金额
     */
    @TableField("sales_amount")
    private BigDecimal salesAmount;

    /**
     * 销售成本
     */
    @TableField("sales_cost")
    private BigDecimal salesCost;

    /**
     * 销售毛利
     */
    @TableField("gross_profit")
    private BigDecimal grossProfit;

    /**
     * 毛利率
     */
    @TableField("gross_profit_rate")
    private BigDecimal grossProfitRate;

    /**
     * 当前排名
     */
    @TableField("current_ranking")
    private Integer currentRanking;

    /**
     * 上期排名
     */
    @TableField("previous_ranking")
    private Integer previousRanking;

    /**
     * 排名变化：up-上升/down-下降/same-持平/new-新入榜
     */
    @TableField("ranking_change")
    private String rankingChange;

    /**
     * 排名变化值
     */
    @TableField("ranking_change_value")
    private Integer rankingChangeValue;

    /**
     * 最高排名
     */
    @TableField("highest_ranking")
    private Integer highestRanking;

    /**
     * 在榜天数
     */
    @TableField("days_on_list")
    private Integer daysOnList;

    /**
     * 客户数量
     */
    @TableField("customer_count")
    private Integer customerCount;

    /**
     * 新增客户数量
     */
    @TableField("new_customer_count")
    private Integer newCustomerCount;

    /**
     * 回购客户数量
     */
    @TableField("repeat_customer_count")
    private Integer repeatCustomerCount;

    /**
     * 好评数
     */
    @TableField("positive_review_count")
    private Integer positiveReviewCount;

    /**
     * 中评数
     */
    @TableField("neutral_review_count")
    private Integer neutralReviewCount;

    /**
     * 差评数
     */
    @TableField("negative_review_count")
    private Integer negativeReviewCount;

    /**
     * 好评率
     */
    @TableField("positive_rate")
    private BigDecimal positiveRate;

    /**
     * 平均评分
     */
    @TableField("avg_rating")
    private BigDecimal avgRating;

    /**
     * 收藏数量
     */
    @TableField("favorite_count")
    private Integer favoriteCount;

    /**
     * 浏览数量
     */
    @TableField("view_count")
    private Integer viewCount;

    /**
     * 加购数量
     */
    @TableField("cart_count")
    private Integer cartCount;

    /**
     * 转化率（购买/浏览）
     */
    @TableField("conversion_rate")
    private BigDecimal conversionRate;

    /**
     * 退货数量
     */
    @TableField("return_quantity")
    private Integer returnQuantity;

    /**
     * 退货率
     */
    @TableField("return_rate")
    private BigDecimal returnRate;

    /**
     * 库存数量
     */
    @TableField("stock_quantity")
    private Integer stockQuantity;

    /**
     * 库存周转率
     */
    @TableField("inventory_turnover_rate")
    private BigDecimal inventoryTurnoverRate;

    /**
     * 是否缺货
     */
    @TableField("is_out_of_stock")
    private Boolean isOutOfStock;

    /**
     * 是否热销
     */
    @TableField("is_hot_sale")
    private Boolean isHotSale;

    /**
     * 是否新品
     */
    @TableField("is_new_product")
    private Boolean isNewProduct;

    /**
     * 综合得分
     */
    @TableField("total_score")
    private BigDecimal totalScore;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
