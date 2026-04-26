package com.petshop.service.his;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;

import java.util.List;
import java.util.Map;

/**
 * HIS 药品管理 Service 接口
 * 提供药品、药品分类、库存、出入库等业务处理
 */
public interface HisDrugService {

    /**
     * 获取药品分类列表
     *
     * @param merchantId 商家 ID
     * @param parentId   父分类 ID（可选）
     * @param status     状态筛选
     * @return 药品分类列表
     */
    ApiResponse<List<HisDrugCategory>> getDrugCategories(Long merchantId, Long parentId, String status);

    /**
     * 创建药品分类
     *
     * @param category 药品分类信息
     * @return 操作结果
     */
    ApiResponse<Void> createDrugCategory(HisDrugCategory category);

    /**
     * 更新药品分类
     *
     * @param category 药品分类信息
     * @return 操作结果
     */
    ApiResponse<Void> updateDrugCategory(HisDrugCategory category);

    /**
     * 删除药品分类
     *
     * @param id 药品分类 ID
     * @return 操作结果
     */
    ApiResponse<Void> deleteDrugCategory(Long id);

    /**
     * 创建药品
     *
     * @param drug 药品信息
     * @return 操作结果
     */
    ApiResponse<HisDrug> createDrug(HisDrug drug);

    /**
     * 更新药品信息
     *
     * @param drug 药品信息
     * @return 操作结果
     */
    ApiResponse<HisDrug> updateDrug(HisDrug drug);

    /**
     * 获取药品列表
     *
     * @param merchantId 商家 ID
     * @param categoryId 分类 ID（可选）
     * @param keyword    搜索关键字
     * @param status     状态筛选
     * @param page       页码
     * @param size       每页大小
     * @return 药品分页列表
     */
    ApiResponse<Page<HisDrug>> getDrugs(Long merchantId, Long categoryId, String keyword, String status, Integer page, Integer size);

    /**
     * 获取药品详情
     *
     * @param id 药品 ID
     * @return 药品详情
     */
    ApiResponse<HisDrug> getDrugById(Long id);

    /**
     * 删除药品
     *
     * @param id 药品 ID
     * @return 操作结果
     */
    ApiResponse<Void> deleteDrug(Long id);

    /**
     * 获取药品库存列表
     *
     * @param merchantId 商家 ID
     * @param drugId     药品 ID（可选）
     * @param page       页码
     * @param size       每页大小
     * @return 药品库存分页列表
     */
    ApiResponse<Page<HisDrugInventory>> getDrugInventory(Long merchantId, Long drugId, Integer page, Integer size);

    /**
     * 获取药品库存详情
     *
     * @param id 库存 ID
     * @return 库存详情
     */
    ApiResponse<HisDrugInventory> getDrugInventoryById(Long id);

    /**
     * 创建药品入库
     *
     * @param inbound 药品入库信息
     * @return 操作结果
     */
    ApiResponse<HisDrugInbound> createDrugInbound(HisDrugInbound inbound);

    /**
     * 获取药品入库列表
     *
     * @param merchantId 商家 ID
     * @param drugId     药品 ID（可选）
     * @param status     状态筛选
     * @param page       页码
     * @param size       每页大小
     * @return 药品入库分页列表
     */
    ApiResponse<Page<HisDrugInbound>> getDrugInbounds(Long merchantId, Long drugId, String status, Integer page, Integer size);

    /**
     * 确认药品入库
     *
     * @param id         入库单 ID
     * @param inspectorId 验收人 ID
     * @return 操作结果
     */
    ApiResponse<Void> confirmDrugInbound(Long id, Long inspectorId);

    /**
     * 创建药品出库
     *
     * @param outbound 药品出库信息
     * @return 操作结果
     */
    ApiResponse<HisDrugOutbound> createDrugOutbound(HisDrugOutbound outbound);

    /**
     * 获取药品出库列表
     *
     * @param merchantId 商家 ID
     * @param drugId     药品 ID（可选）
     * @param status     状态筛选
     * @param page       页码
     * @param size       每页大小
     * @return 药品出库分页列表
     */
    ApiResponse<Page<HisDrugOutbound>> getDrugOutbounds(Long merchantId, Long drugId, String status, Integer page, Integer size);

    /**
     * 确认药品出库
     *
     * @param id      出库单 ID
     * @param senderId 发货人 ID
     * @return 操作结果
     */
    ApiResponse<Void> confirmDrugOutbound(Long id, Long senderId);

    /**
     * 获取库存预警列表
     *
     * @param merchantId  商家 ID
     * @param warningType 预警类型
     * @param handleStatus 处理状态
     * @param page        页码
     * @param size        每页大小
     * @return 库存预警分页列表
     */
    ApiResponse<Page<HisDrugStockWarning>> getDrugStockWarnings(Long merchantId, String warningType, String handleStatus, Integer page, Integer size);

    /**
     * 获取有效期预警列表
     *
     * @param merchantId 商家 ID
     * @param days       预警天数（如 30 天内过期）
     * @param page       页码
     * @param size       每页大小
     * @return 有效期预警分页列表
     */
    ApiResponse<Page<HisDrugInventory>> getDrugExpiryWarnings(Long merchantId, Integer days, Integer page, Integer size);

    /**
     * 处理库存预警
     *
     * @param id          预警 ID
     * @param handleStatus 处理状态
     * @param description  处理说明
     * @param handlerId    处理人 ID
     * @return 操作结果
     */
    ApiResponse<Void> handleStockWarning(Long id, String handleStatus, String description, Long handlerId);

    /**
     * 处方审核
     *
     * @param prescriptionId 处方 ID
     * @param status         审核状态（approved/rejected）
     * @param reason         审核意见
     * @param auditorId      审核人 ID
     * @return 操作结果
     */
    ApiResponse<Void> auditPrescription(Long prescriptionId, String status, String reason, Long auditorId);

    /**
     * 获取药品统计信息
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 统计信息
     */
    ApiResponse<Map<String, Object>> getDrugStats(Long merchantId, String startDate, String endDate);
}
