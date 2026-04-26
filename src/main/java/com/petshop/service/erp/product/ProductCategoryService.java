package com.petshop.service.erp.product;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductCategory;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 商品分类管理 Service 接口
 */
public interface ProductCategoryService extends IService<ProductCategory> {

    /**
     * 分页查询商品分类列表
     *
     * @param keyword    关键字
     * @param parentId   父分类 ID
     * @param status     状态
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 商品分类分页数据
     */
    ApiResponse<Map<String, Object>> getProductCategoryPage(String keyword, Long parentId, Integer status, Integer pageNum, Integer pageSize);

    /**
     * 查询商品分类详情
     *
     * @param id 分类 ID
     * @return 商品分类详情
     */
    ApiResponse<ProductCategory> getProductCategoryDetail(Long id);

    /**
     * 创建商品分类
     *
     * @param productCategory 商品分类信息
     * @return 创建的商品分类
     */
    ApiResponse<ProductCategory> createProductCategory(ProductCategory productCategory);

    /**
     * 更新商品分类
     *
     * @param productCategory 商品分类信息
     * @return 更新结果
     */
    ApiResponse<String> updateProductCategory(ProductCategory productCategory);

    /**
     * 删除商品分类
     *
     * @param id 分类 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteProductCategory(Long id);

    /**
     * 获取所有启用的分类
     *
     * @return 分类列表
     */
    ApiResponse<List<ProductCategory>> getEnabledCategories();

    /**
     * 获取分类树形结构
     *
     * @return 分类树
     */
    ApiResponse<List<ProductCategory>> getCategoryTree();

    /**
     * 根据父分类 ID 查询子分类
     *
     * @param parentId 父分类 ID
     * @return 子分类列表
     */
    ApiResponse<List<ProductCategory>> getChildCategories(Long parentId);

    /**
     * 更新分类排序
     *
     * @param id     分类 ID
     * @param sort   排序值
     * @return 更新结果
     */
    ApiResponse<String> updateCategorySort(Long id, Integer sort);

    /**
     * 批量删除分类
     *
     * @param ids 分类 ID 列表
     * @return 删除结果
     */
    ApiResponse<String> batchDeleteCategories(List<Long> ids);
}
