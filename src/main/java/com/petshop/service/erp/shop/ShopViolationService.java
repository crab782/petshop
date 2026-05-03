package com.petshop.service.erp.shop;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopViolation;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 店铺违规管理 Service 接口
 */
public interface ShopViolationService extends IService<ShopViolation> {

    /**
     * 分页查询店铺违规列表
     *
     * @param shopId     店铺 ID
     * @param violationType 违规类型
     * @param status     处理状态
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 店铺违规分页数据
     */
    ApiResponse<Map<String, Object>> getShopViolationPage(Long shopId, Integer violationType, Integer status, Integer pageNum, Integer pageSize);

    /**
     * 查询店铺违规详情
     *
     * @param id 违规 ID
     * @return 店铺违规详情
     */
    ApiResponse<ShopViolation> getShopViolationDetail(Long id);

    /**
     * 创建店铺违规记录
     *
     * @param shopViolation 店铺违规信息
     * @return 创建的店铺违规
     */
    ApiResponse<ShopViolation> createShopViolation(ShopViolation shopViolation);

    /**
     * 更新店铺违规记录
     *
     * @param shopViolation 店铺违规信息
     * @return 更新后的店铺违规
     */
    ApiResponse<ShopViolation> updateShopViolation(ShopViolation shopViolation);

    /**
     * 删除店铺违规记录
     *
     * @param id 违规 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteShopViolation(Long id);

    /**
     * 处理违规
     *
     * @param id         违规 ID
     * @param penaltyType 处罚类型
     * @param penaltyAmount 处罚金额
     * @param description 处理说明
     * @return 处理结果
     */
    ApiResponse<String> processViolation(Long id, Integer penaltyType, Double penaltyAmount, String description);

    /**
     * 处理申诉
     *
     * @param id     违规 ID
     * @param approved 是否通过申诉
     * @param opinion 申诉处理意见
     * @return 处理结果
     */
    ApiResponse<String> processAppeal(Long id, Boolean approved, String opinion);

    /**
     * 查询店铺违规历史
     *
     * @param shopId 店铺 ID
     * @return 违规列表
     */
    ApiResponse<List<ShopViolation>> getShopViolationHistory(Long shopId);

    /**
     * 统计违规数据
     *
     * @param shopId 店铺 ID
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getViolationStatistics(Long shopId);

    /**
     * 撤销违规
     *
     * @param id     违规 ID
     * @param reason 撤销原因
     * @return 撤销结果
     */
    ApiResponse<String> cancelViolation(Long id, String reason);
}
