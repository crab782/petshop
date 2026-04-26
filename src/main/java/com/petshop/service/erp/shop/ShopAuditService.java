package com.petshop.service.erp.shop;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopAudit;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 店铺审核 Service 接口
 */
public interface ShopAuditService extends IService<ShopAudit> {

    /**
     * 分页查询店铺审核列表
     *
     * @param auditStatus 审核状态
     * @param auditType   审核类型
     * @param merchantId  商家 ID
     * @param pageNum     页码
     * @param pageSize    每页大小
     * @return 店铺审核分页数据
     */
    ApiResponse<Map<String, Object>> getShopAuditPage(Integer auditStatus, Integer auditType,
                                                       Long merchantId, Integer pageNum, Integer pageSize);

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
     * @param status   审核状态
     * @param reason   审核原因
     * @param auditorId 审核人 ID
     * @return 审核结果
     */
    ApiResponse<String> auditShop(Long id, Integer status, String reason, Long auditorId);

    /**
     * 查询待审核店铺列表
     *
     * @return 待审核店铺列表
     */
    ApiResponse<List<ShopAudit>> getPendingShopAudits();
}
