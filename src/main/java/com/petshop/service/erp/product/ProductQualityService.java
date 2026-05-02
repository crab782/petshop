package com.petshop.service.erp.product;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductQuality;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 商品质量管理 Service 接口
 */
public interface ProductQualityService extends IService<ProductQuality> {

    /**
     * 分页查询商品质检记录
     *
     * @param productId    商品 ID
     * @param qualityType  质检类型
     * @param status       质检状态
     * @param pageNum      页码
     * @param pageSize     每页大小
     * @return 商品质检记录分页数据
     */
    ApiResponse<Map<String, Object>> getProductQualityPage(Long productId, Integer qualityType, Integer status, Integer pageNum, Integer pageSize);

    /**
     * 查询商品质检详情
     *
     * @param id 质检记录 ID
     * @return 商品质检详情
     */
    ApiResponse<ProductQuality> getProductQualityDetail(Long id);

    /**
     * 创建商品质检记录
     *
     * @param productQuality 商品质检信息
     * @return 创建的商品质检记录
     */
    ApiResponse<ProductQuality> createProductQuality(ProductQuality productQuality);

    /**
     * 更新质检结果
     *
     * @param id           质检记录 ID
     * @param result       质检结果：1-合格，2-不合格
     * @param remark       备注
     * @param inspectorId  质检员 ID
     * @return 更新结果
     */
    ApiResponse<String> updateQualityResult(Long id, Integer result, String remark, Long inspectorId);

    /**
     * 查询商品质检历史
     *
     * @param productId 商品 ID
     * @return 质检历史记录
     */
    ApiResponse<List<ProductQuality>> getProductQualityHistory(Long productId);

    /**
     * 查询待质检商品列表
     *
     * @return 待质检商品列表
     */
    ApiResponse<List<ProductQuality>> getPendingQualityChecks();

    /**
     * 统计商品合格率
     *
     * @param productId 商品 ID
     * @return 合格率
     */
    ApiResponse<Double> getQualityPassRate(Long productId);

    /**
     * 批量创建质检记录
     *
     * @param productIds 商品 ID 列表
     * @return 创建结果
     */
    ApiResponse<String> batchCreateQualityRecords(List<Long> productIds);

    /**
     * 更新商品质检记录
     *
     * @param productQuality 商品质检信息
     * @return 更新结果
     */
    ApiResponse<ProductQuality> updateProductQuality(ProductQuality productQuality);

    /**
     * 删除商品质检记录
     *
     * @param id 质检记录 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteProductQuality(Long id);

    /**
     * 提交质检结果
     *
     * @param id          质检记录 ID
     * @param passed      是否合格
     * @param score       质检分数
     * @param description 质检说明
     * @param reportUrl   质检报告 URL
     * @return 提交结果
     */
    ApiResponse<String> submitQualityResult(Long id, Boolean passed, Double score, String description, String reportUrl);

    /**
     * 查询质量统计
     *
     * @param productId 商品 ID
     * @return 质量统计信息
     */
    ApiResponse<Map<String, Object>> getQualityStatistics(Long productId);

    /**
     * 获取不合格商品列表
     *
     * @return 不合格商品列表
     */
    ApiResponse<List<ProductQuality>> getUnqualifiedProducts();
}
