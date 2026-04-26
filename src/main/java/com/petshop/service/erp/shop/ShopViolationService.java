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
     * @param status     处理状态
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 店铺违规分页数据
     */
    ApiResponse<Map<String, Object>> getShopViolationPage(Long shopId, Integer status, Integer pageNum, Integer pageSize);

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
     * 处理违规
     *
     * @param id         违规 ID
     * @param status     处理状态
     * @param penalty    处罚措施
     * @param remark     备注
     * @return 处理结果
     */
    ApiResponse<String> handleViolation(Long id, Integer status, String penalty, String remark);

    /**
     * 撤销违规
     *
     * @param id     违规 ID
     * @param reason 撤销原因
     * @return 撤销结果
     */
    ApiResponse<String> cancelViolation(Long id, String reason);

    /**
     * 查询店铺所有违规记录
     *
     * @param shopId 店铺 ID
     * @return 违规列表
     */
    ApiResponse<List<ShopViolation>> getShopViolations(Long shopId);

    /**
     * 统计店铺违规次数
     *
     * @param shopId 店铺 ID
     * @return 违规次数
     */
    ApiResponse<Integer> countShopViolations(Long shopId);

    /**
     * 查询待处理的违规记录
     *
     * @return 待处理违规列表
     */
    ApiResponse<List<ShopViolation>> getPendingViolations();
}
