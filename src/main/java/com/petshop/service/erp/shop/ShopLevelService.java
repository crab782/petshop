package com.petshop.service.erp.shop;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopLevel;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 店铺等级管理 Service 接口
 */
public interface ShopLevelService extends IService<ShopLevel> {

    /**
     * 分页查询店铺等级列表
     *
     * @param shopId   店铺 ID
     * @param level    等级
     * @param pageNum  页码
     * @param pageSize 每页大小
     * @return 店铺等级分页数据
     */
    ApiResponse<Map<String, Object>> getShopLevelPage(Long shopId, Integer level, Integer pageNum, Integer pageSize);

    /**
     * 查询店铺等级详情
     *
     * @param id 等级 ID
     * @return 店铺等级详情
     */
    ApiResponse<ShopLevel> getShopLevelDetail(Long id);

    /**
     * 创建店铺等级
     *
     * @param shopLevel 店铺等级信息
     * @return 创建的店铺等级
     */
    ApiResponse<ShopLevel> createShopLevel(ShopLevel shopLevel);

    /**
     * 更新店铺等级
     *
     * @param shopLevel 店铺等级信息
     * @return 更新结果
     */
    ApiResponse<String> updateShopLevel(ShopLevel shopLevel);

    /**
     * 删除店铺等级
     *
     * @param id 等级 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteShopLevel(Long id);

    /**
     * 获取所有启用的店铺等级
     *
     * @return 等级列表
     */
    ApiResponse<List<ShopLevel>> getEnabledShopLevels();

    /**
     * 根据等级名称查询
     *
     * @param levelName 等级名称
     * @return 店铺等级
     */
    ApiResponse<ShopLevel> getShopLevelByName(String levelName);

    /**
     * 根据积分查询等级
     *
     * @param points 积分
     * @return 对应的店铺等级
     */
    ApiResponse<ShopLevel> getShopLevelByPoints(Integer points);

    /**
     * 更新店铺等级
     *
     * @param shopId 店铺 ID
     * @param points 当前积分
     * @return 更新结果
     */
    ApiResponse<String> updateShopLevelByPoints(Long shopId, Integer points);

    /**
     * 调整店铺等级
     *
     * @param id         等级 ID
     * @param adjustType 调整类型：1-升级，2-降级
     * @param reason     调整原因
     * @return 调整结果
     */
    ApiResponse<String> adjustShopLevel(Long id, Integer adjustType, String reason);

    /**
     * 批量评定店铺等级
     *
     * @return 评定结果
     */
    ApiResponse<String> batchEvaluateShopLevels();

    /**
     * 获取所有等级配置
     *
     * @return 等级配置列表
     */
    ApiResponse<List<ShopLevel>> getAllLevelConfigs();
}
