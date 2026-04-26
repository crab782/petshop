package com.petshop.dto.platform;

import lombok.Data;

import java.io.Serializable;
import java.util.List;
import java.util.Map;

/**
 * 商品统计 DTO
 */
@Data
public class ProductStatsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 总商品数
     */
    private Long totalProducts;

    /**
     * 上架商品数
     */
    private Integer onSaleProducts;

    /**
     * 下架商品数
     */
    private Integer offSaleProducts;

    /**
     * 库存预警商品数
     */
    private Integer lowStockProducts;

    /**
     * 今日新增商品
     */
    private Integer todayNewProducts;

    /**
     * 本周新增商品
     */
    private Integer weekNewProducts;

    /**
     * 本月新增商品
     */
    private Integer monthNewProducts;

    /**
     * 类目分布
     */
    private Map<String, Integer> categoryDistribution;

    /**
     * 价格区间分布
     */
    private Map<String, Integer> priceRangeDistribution;

    /**
     * 销量排行 TOP10
     */
    private List<ProductRanking> topSalesProducts;

    /**
     * 收入排行 TOP10
     */
    private List<ProductRanking> topRevenueProducts;

    /**
     * 商品增长趋势
     */
    private List<ProductGrowthStats> growthStats;

    @Data
    public static class ProductRanking implements Serializable {
        private static final long serialVersionUID = 1L;
        private Integer productId;
        private String productName;
        private Integer merchantId;
        private String merchantName;
        private Integer sales;
        private java.math.BigDecimal revenue;
    }

    @Data
    public static class ProductGrowthStats implements Serializable {
        private static final long serialVersionUID = 1L;
        private String date;
        private Integer newProducts;
        private Integer onSaleProducts;
    }
}
