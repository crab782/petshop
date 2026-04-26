package com.petshop.service.erp.sales;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.sales.SalesRanking;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 销量排行 Service 接口
 */
public interface SalesRankingService extends IService<SalesRanking> {

    /**
     * 商品销量排行
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param limit      返回数量
     * @return 商品销量排行
     */
    ApiResponse<List<SalesRanking>> getProductSalesRanking(Integer merchantId,
                                                            LocalDateTime startDate,
                                                            LocalDateTime endDate,
                                                            Integer limit);

    /**
     * 品类销量排行
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param limit      返回数量
     * @return 品类销量排行
     */
    ApiResponse<List<SalesRanking>> getCategorySalesRanking(Integer merchantId,
                                                             LocalDateTime startDate,
                                                             LocalDateTime endDate,
                                                             Integer limit);

    /**
     * 商家销量排行 (平台端使用)
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param limit     返回数量
     * @return 商家销量排行
     */
    ApiResponse<List<SalesRanking>> getMerchantSalesRanking(LocalDateTime startDate,
                                                             LocalDateTime endDate,
                                                             Integer limit);

    /**
     * 销售金额排行
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param limit      返回数量
     * @return 销售金额排行
     */
    ApiResponse<List<SalesRanking>> getRevenueRanking(Integer merchantId,
                                                       LocalDateTime startDate,
                                                       LocalDateTime endDate,
                                                       Integer limit);
}
