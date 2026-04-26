package com.petshop.service.erp.inventory;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.Inventory;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 库存管理 Service 接口
 */
public interface InventoryService extends IService<Inventory> {

    /**
     * 分页查询库存列表
     *
     * @param merchantId   商家 ID
     * @param inventoryType 库存类型
     * @param keyword      关键字
     * @param status       库存状态
     * @param pageNum      页码
     * @param pageSize     每页大小
     * @return 库存分页数据
     */
    ApiResponse<Map<String, Object>> getInventoryPage(Integer merchantId, String inventoryType, 
                                                       String keyword, String status, 
                                                       Integer pageNum, Integer pageSize);

    /**
     * 查询库存详情
     *
     * @param id 库存 ID
     * @return 库存详情
     */
    ApiResponse<Inventory> getInventoryDetail(Integer id);

    /**
     * 更新库存数量
     *
     * @param id       库存 ID
     * @param quantity 数量（正数增加，负数减少）
     * @param reason   变动原因
     * @return 操作结果
     */
    ApiResponse<String> updateQuantity(Integer id, Integer quantity, String reason);

    /**
     * 批量更新库存
     *
     * @param merchantId 商家 ID
     * @param inventories 库存列表
     * @return 操作结果
     */
    ApiResponse<String> batchUpdate(Integer merchantId, List<Inventory> inventories);

    /**
     * 查询低库存商品
     *
     * @param merchantId 商家 ID
     * @param threshold  库存阈值
     * @return 低库存列表
     */
    ApiResponse<List<Inventory>> getLowStockInventory(Integer merchantId, Integer threshold);

    /**
     * 查询近效期库存
     *
     * @param merchantId 商家 ID
     * @param days       天数
     * @return 近效期库存列表
     */
    ApiResponse<List<Inventory>> getNearExpiryInventory(Integer merchantId, Integer days);

    /**
     * 查询过期库存
     *
     * @param merchantId 商家 ID
     * @return 过期库存列表
     */
    ApiResponse<List<Inventory>> getExpiredInventory(Integer merchantId);

    /**
     * 查询库存台账（流水记录）
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param type       变动类型
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 台账分页数据
     */
    ApiResponse<Map<String, Object>> getInventoryLedger(Integer merchantId, LocalDateTime startDate,
                                                         LocalDateTime endDate, String type,
                                                         Integer pageNum, Integer pageSize);

    /**
     * 生成库存报表
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 库存报表数据
     */
    ApiResponse<Map<String, Object>> generateInventoryReport(Integer merchantId, 
                                                              LocalDateTime startDate, 
                                                              LocalDateTime endDate);

    /**
     * 查询库存周转率
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 周转率数据
     */
    ApiResponse<Map<String, Object>> getInventoryTurnoverRate(Integer merchantId,
                                                               LocalDateTime startDate,
                                                               LocalDateTime endDate);

    /**
     * 查询库存结构分析
     *
     * @param merchantId 商家 ID
     * @return 库存结构数据
     */
    ApiResponse<Map<String, Object>> getInventoryStructureAnalysis(Integer merchantId);

    /**
     * 查询库龄分析
     *
     * @param merchantId 商家 ID
     * @return 库龄分析数据
     */
    ApiResponse<Map<String, Object>> getInventoryAgeAnalysis(Integer merchantId);

    /**
     * 查询滞销品
     *
     * @param merchantId 商家 ID
     * @param days       天数（超过多少天未销售）
     * @return 滞销品列表
     */
    ApiResponse<List<Inventory>> getSlowMovingInventory(Integer merchantId, Integer days);

    /**
     * 导出库存数据
     *
     * @param merchantId    商家 ID
     * @param inventoryType 库存类型
     * @return 导出的文件路径
     */
    ApiResponse<String> exportInventory(Integer merchantId, String inventoryType);
}
