package com.petshop.service.erp.product;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductAudit;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 商品审核管理 Service 接口
 */
public interface ProductAuditService extends IService<ProductAudit> {

    /**
     * 分页查询商品审核列表
     *
     * @param keyword      关键字
     * @param auditStatus  审核状态
     * @param merchantId   商家 ID
     * @param pageNum      页码
     * @param pageSize     每页大小
     * @return 商品审核分页数据
     */
    ApiResponse<Map<String, Object>> getProductAuditPage(String keyword, Integer auditStatus, Long merchantId, Integer pageNum, Integer pageSize);

    /**
     * 查询商品审核详情
     *
     * @param id 审核 ID
     * @return 商品审核详情
     */
    ApiResponse<ProductAudit> getProductAuditDetail(Long id);

    /**
     * 创建商品审核记录
     *
     * @param productAudit 商品审核信息
     * @return 创建的商品审核
     */
    ApiResponse<ProductAudit> createProductAudit(ProductAudit productAudit);

    /**
     * 审核商品
     *
     * @param id       审核 ID
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditProduct(Long id, Boolean approved, String opinion);

    /**
     * 查询待审核商品列表
     *
     * @return 待审核商品列表
     */
    ApiResponse<List<ProductAudit>> getPendingProductAudits();

    /**
     * 查询商品历史审核记录
     *
     * @param productId 商品 ID
     * @return 历史审核记录
     */
    ApiResponse<List<ProductAudit>> getProductAuditHistory(Long productId);

    /**
     * 批量审核商品
     *
     * @param ids      审核 ID 列表
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> batchAuditProduct(List<Long> ids, Boolean approved, String opinion);
}
