package com.petshop.service.category;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.category.*;
import com.petshop.entity.category.ProductCategory;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 商品类目管理 Service 接口
 */
public interface ProductCategoryService extends IService<ProductCategory> {

    /**
     * 获取商品类目树
     *
     * @return 类目树形结构
     */
    ApiResponse<List<ProductCategoryResponse>> getCategoryTree();

    /**
     * 获取子类目列表
     *
     * @param parentId 父分类 ID
     * @return 子类目列表
     */
    ApiResponse<List<ProductCategoryResponse>> getChildCategories(Long parentId);

    /**
     * 创建商品类目
     *
     * @param request 创建请求
     * @return 创建的类目信息
     */
    ApiResponse<ProductCategoryResponse> createCategory(ProductCategoryCreateRequest request);

    /**
     * 更新商品类目
     *
     * @param request 更新请求
     * @return 更新结果
     */
    ApiResponse<String> updateCategory(ProductCategoryUpdateRequest request);

    /**
     * 删除商品类目
     *
     * @param id 分类 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteCategory(Long id);

    /**
     * 调整类目排序
     *
     * @param id 分类 ID
     * @param sortOrder 排序值
     * @return 更新结果
     */
    ApiResponse<String> updateCategorySort(Long id, Integer sortOrder);

    /**
     * 获取类目属性
     *
     * @param id 分类 ID
     * @return 类目属性配置
     */
    ApiResponse<Map<String, Object>> getCategoryAttributes(Long id);

    /**
     * 配置类目属性
     *
     * @param request 属性配置请求
     * @return 配置结果
     */
    ApiResponse<String> updateCategoryAttributes(ProductCategoryAttributeRequest request);

    /**
     * 批量导入商品类目
     *
     * @param request 导入请求
     * @return 导入结果
     */
    ApiResponse<Map<String, Object>> importCategories(ProductCategoryImportRequest request);

    /**
     * 导出商品类目
     *
     * @return 导出的数据（Excel 文件字节）
     */
    ApiResponse<byte[]> exportCategories();

    /**
     * 分页查询商品类目列表
     *
     * @param keyword 关键字
     * @param parentId 父分类 ID
     * @param status 状态
     * @param pageNum 页码
     * @param pageSize 每页大小
     * @return 商品类目分页数据
     */
    ApiResponse<Map<String, Object>> getCategoryPage(String keyword, Long parentId, String status, Integer pageNum, Integer pageSize);

    /**
     * 查询商品类目详情
     *
     * @param id 分类 ID
     * @return 商品类目详情
     */
    ApiResponse<ProductCategoryResponse> getCategoryDetail(Long id);

    /**
     * 批量删除类目
     *
     * @param ids 分类 ID 列表
     * @return 删除结果
     */
    ApiResponse<String> batchDeleteCategories(List<Long> ids);
}
