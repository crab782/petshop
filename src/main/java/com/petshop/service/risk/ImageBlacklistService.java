package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.ImageBlacklistRequest;
import com.petshop.entity.risk.RiskImageBlacklist;

import java.util.List;
import java.util.Map;

/**
 * 图片审核黑名单服务接口
 * 负责图片审核黑名单管理、黑名单检查等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
public interface ImageBlacklistService {

    /**
     * 创建黑名单记录
     *
     * @param request 创建请求
     * @return 黑名单记录实体
     */
    RiskImageBlacklist create(ImageBlacklistRequest.CreateRequest request);

    /**
     * 更新黑名单记录
     *
     * @param request 更新请求
     * @return 黑名单记录实体
     */
    RiskImageBlacklist update(ImageBlacklistRequest.UpdateRequest request);

    /**
     * 删除黑名单记录
     *
     * @param id 黑名单记录 ID
     */
    void delete(Long id);

    /**
     * 批量操作黑名单记录
     *
     * @param request 批量操作请求
     */
    void batchOperation(ImageBlacklistRequest.BatchOperationRequest request);

    /**
     * 根据 ID 查询黑名单记录
     *
     * @param id 黑名单记录 ID
     * @return 黑名单记录实体
     */
    RiskImageBlacklist getById(Long id);

    /**
     * 分页查询黑名单记录
     *
     * @param request 查询请求
     * @return 分页结果
     */
    Page<RiskImageBlacklist> getPage(ImageBlacklistRequest request);

    /**
     * 获取所有黑名单记录
     *
     * @return 黑名单记录列表
     */
    List<RiskImageBlacklist> getAll();

    /**
     * 按黑名单类型查询
     *
     * @param blacklistType 黑名单类型
     * @return 黑名单记录列表
     */
    List<RiskImageBlacklist> getByBlacklistType(String blacklistType);

    /**
     * 按状态查询
     *
     * @param status 状态
     * @return 黑名单记录列表
     */
    List<RiskImageBlacklist> getByStatus(String status);

    /**
     * 按实体 ID 和类型查询
     *
     * @param entityType 实体类型
     * @param entityId 实体 ID
     * @return 黑名单记录列表
     */
    List<RiskImageBlacklist> getByEntity(String entityType, Integer entityId);

    /**
     * 根据图片哈希查询
     *
     * @param imageHash 图片哈希
     * @return 黑名单记录
     */
    RiskImageBlacklist getByImageHash(String imageHash);

    /**
     * 获取活跃的黑名单
     *
     * @return 活跃的黑名单列表
     */
    List<RiskImageBlacklist> getActive();

    /**
     * 检查图片是否在黑名单中
     *
     * @param imageHash 图片哈希
     * @return true-在黑名单中，false-不在黑名单中
     */
    boolean isInBlacklist(String imageHash);

    /**
     * 统计各黑名单类型的数量
     *
     * @return 黑名单类型和数量映射
     */
    List<Map<String, Object>> countByBlacklistType();

    /**
     * 统计各状态的黑名单数量
     *
     * @return 状态和数量映射
     */
    List<Map<String, Object>> countByStatus();

    /**
     * 统计各实体类型的数量
     *
     * @return 实体类型和数量映射
     */
    List<Map<String, Object>> countByEntityType();

    /**
     * 统计活跃的黑名单数量
     *
     * @return 活跃的黑名单数量
     */
    Long countActive();

    /**
     * 统计总数
     *
     * @return 总数量
     */
    Long countTotal();

    /**
     * 过期黑名单处理
     */
    void expireOverdueBlacklist();
}
