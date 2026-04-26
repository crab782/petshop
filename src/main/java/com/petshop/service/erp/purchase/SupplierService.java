package com.petshop.service.erp.purchase;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.Supplier;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 供应商管理 Service 接口
 */
public interface SupplierService extends IService<Supplier> {

    /**
     * 分页查询供应商列表
     *
     * @param merchantId 商家 ID
     * @param keyword    关键字
     * @param type       供应商类型
     * @param status     合作状态
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 供应商分页数据
     */
    ApiResponse<Map<String, Object>> getSupplierPage(Integer merchantId, String keyword,
                                                      String type, String status,
                                                      Integer pageNum, Integer pageSize);

    /**
     * 查询供应商详情
     *
     * @param id 供应商 ID
     * @return 供应商详情
     */
    ApiResponse<Supplier> getSupplierDetail(Integer id);

    /**
     * 创建供应商
     *
     * @param supplier 供应商信息
     * @return 创建的供应商
     */
    ApiResponse<Supplier> createSupplier(Supplier supplier);

    /**
     * 更新供应商
     *
     * @param supplier 供应商信息
     * @return 更新结果
     */
    ApiResponse<Supplier> updateSupplier(Supplier supplier);

    /**
     * 删除供应商
     *
     * @param id 供应商 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteSupplier(Integer id);

    /**
     * 审核供应商
     *
     * @param id       供应商 ID
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditSupplier(Integer id, Boolean approved, String opinion);

    /**
     * 查询待审核供应商列表
     *
     * @param merchantId 商家 ID
     * @return 待审核供应商列表
     */
    ApiResponse<List<Supplier>> getPendingSuppliers(Integer merchantId);

    /**
     * 查询优先供应商列表
     *
     * @param merchantId 商家 ID
     * @return 优先供应商列表
     */
    ApiResponse<List<Supplier>> getPrioritySuppliers(Integer merchantId);

    /**
     * 搜索供应商
     *
     * @param merchantId 商家 ID
     * @param keyword    关键字
     * @return 供应商列表
     */
    ApiResponse<List<Supplier>> searchSuppliers(Integer merchantId, String keyword);
}
