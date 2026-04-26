package com.petshop.service.erp.product;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductPriceMonitor;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 商品价格监控 Service 接口
 */
public interface ProductPriceMonitorService extends IService<ProductPriceMonitor> {

    /**
     * 分页查询商品价格监控记录
     *
     * @param productId  商品 ID
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 商品价格监控记录分页数据
     */
    ApiResponse<Map<String, Object>> getProductPriceMonitorPage(Long productId, Integer pageNum, Integer pageSize);

    /**
     * 查询商品价格监控详情
     *
     * @param id 监控记录 ID
     * @return 商品价格监控详情
     */
    ApiResponse<ProductPriceMonitor> getProductPriceMonitorDetail(Long id);

    /**
     * 创建商品价格监控记录
     *
     * @param productPriceMonitor 商品价格监控信息
     * @return 创建的商品价格监控记录
     */
    ApiResponse<ProductPriceMonitor> createProductPriceMonitor(ProductPriceMonitor productPriceMonitor);

    /**
     * 记录价格变更
     *
     * @param productId  商品 ID
     * @param oldPrice   原价
     * @param newPrice   新价
     * @param reason     变更原因
     * @return 记录结果
     */
    ApiResponse<String> recordPriceChange(Long productId, Double oldPrice, Double newPrice, String reason);

    /**
     * 查询商品价格趋势
     *
     * @param productId 商品 ID
     * @param days      天数
     * @return 价格趋势列表
     */
    ApiResponse<List<ProductPriceMonitor>> getPriceTrend(Long productId, Integer days);

    /**
     * 查询价格异常商品
     *
     * @param threshold 价格波动阈值（百分比）
     * @return 价格异常商品列表
     */
    ApiResponse<List<ProductPriceMonitor>> getPriceAbnormalProducts(Double threshold);

    /**
     * 统计商品平均价格
     *
     * @param productId 商品 ID
     * @param days      天数
     * @return 平均价格
     */
    ApiResponse<Double> getAveragePrice(Long productId, Integer days);

    /**
     * 查询最新价格
     *
     * @param productId 商品 ID
     * @return 最新价格
     */
    ApiResponse<Double> getCurrentPrice(Long productId);

    /**
     * 批量记录价格
     *
     * @param priceRecords 价格记录列表
     * @return 记录结果
     */
    ApiResponse<String> batchRecordPrices(List<ProductPriceMonitor> priceRecords);
}
