package com.petshop.service.erp.shop;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopClosure;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 店铺关闭管理 Service 接口
 */
public interface ShopClosureService extends IService<ShopClosure> {

    /**
     * 分页查询店铺关闭记录
     *
     * @param shopId     店铺 ID
     * @param status     关闭状态
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 店铺关闭记录分页数据
     */
    ApiResponse<Map<String, Object>> getShopClosurePage(Long shopId, Integer status, Integer pageNum, Integer pageSize);

    /**
     * 查询店铺关闭详情
     *
     * @param id 关闭记录 ID
     * @return 店铺关闭详情
     */
    ApiResponse<ShopClosure> getShopClosureDetail(Long id);

    /**
     * 创建店铺关闭记录
     *
     * @param shopClosure 店铺关闭信息
     * @return 创建的店铺关闭记录
     */
    ApiResponse<ShopClosure> createShopClosure(ShopClosure shopClosure);

    /**
     * 申请关店
     *
     * @param shopId   店铺 ID
     * @param reason   关闭原因
     * @param type     关闭类型：1-主动关店，2-违规关店，3-申请关店
     * @param days     预计关闭天数
     * @return 申请结果
     */
    ApiResponse<String> applyClosure(Long shopId, String reason, Integer type, Integer days);

    /**
     * 审批关店申请
     *
     * @param id       关闭记录 ID
     * @param approved 是否批准
     * @param opinion  审批意见
     * @return 审批结果
     */
    ApiResponse<String> approveClosure(Long id, Boolean approved, String opinion);

    /**
     * 重新开店
     *
     * @param shopId 店铺 ID
     * @param reason 开店原因
     * @return 操作结果
     */
    ApiResponse<String> reopenShop(Long shopId, String reason);

    /**
     * 查询店铺关闭历史
     *
     * @param shopId 店铺 ID
     * @return 关闭历史记录
     */
    ApiResponse<List<ShopClosure>> getShopClosureHistory(Long shopId);

    /**
     * 查询正在关闭中的店铺
     *
     * @return 正在关闭中的店铺列表
     */
    ApiResponse<List<ShopClosure>> getClosingShops();
}
