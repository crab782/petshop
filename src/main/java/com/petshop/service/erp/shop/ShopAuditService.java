package com.petshop.service.erp.shop;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopAudit;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 店铺审核管理 Service 接口
 */
public interface ShopAuditService extends IService<ShopAudit> {

    /**
     * 分页查询店铺审核列表
     *
     * @param keyword      关键字
     * @param auditType    审核类型
     * @param auditStatus  审核状态
     * @param pageNum      页码
     * @param pageSize     每页大小
     * @return 店铺审核分页数据
     */
    ApiResponse<Map<String, Object>> getShopAuditPage(String keyword, Integer auditType,
                                                       Integer auditStatus, Integer pageNum, Integer pageSize);

    /**
     * 查询店铺审核详情
     *
     * @param id 审核 ID
     * @return 店铺审核详情
     */
    ApiResponse<ShopAudit> getShopAuditDetail(Long id);

    /**
     * 创建店铺审核记录
     *
     * @param shopAudit 店铺审核信息
     * @return 创建的店铺审核
     */
    ApiResponse<ShopAudit> createShopAudit(ShopAudit shopAudit);

    /**
     * 审核店铺
     *
     * @param id       审核 ID
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditShop(Long id, Boolean approved, String opinion);

    /**
     * 查询待审核店铺列表
     *
     * @return 待审核店铺列表
     */
    ApiResponse<List<ShopAudit>> getPendingShopAudits();

    /**
     * 查询店铺历史审核记录
     *
     * @param shopId 店铺 ID
     * @return 历史审核记录
     */
    ApiResponse<List<ShopAudit>> getShopAuditHistory(Long shopId);
}
