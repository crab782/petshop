package com.petshop.service.pms;

import com.petshop.entity.pms.PmsServiceCategory;

import java.util.List;

/**
 * 服务分类服务接口
 */
public interface PmsServiceCategoryService {

    /**
     * 查询所有分类（树形结构）
     *
     * @return 分类树形列表
     */
    List<PmsServiceCategory> getTreeList();

    /**
     * 查询一级分类
     *
     * @return 一级分类列表
     */
    List<PmsServiceCategory> getFirstLevelCategories();

    /**
     * 根据父分类 ID 查询子分类
     *
     * @param parentId 父分类 ID
     * @return 子分类列表
     */
    List<PmsServiceCategory> getChildren(Integer parentId);

    /**
     * 根据 ID 查询分类
     *
     * @param id 分类 ID
     * @return 分类信息
     */
    PmsServiceCategory getById(Integer id);

    /**
     * 创建分类
     *
     * @param category 分类信息
     * @return 创建的分类
     */
    PmsServiceCategory create(PmsServiceCategory category);

    /**
     * 更新分类
     *
     * @param category 分类信息
     * @return 更新后的分类
     */
    PmsServiceCategory update(PmsServiceCategory category);

    /**
     * 删除分类
     *
     * @param id 分类 ID
     */
    void delete(Integer id);

    /**
     * 批量更新分类状态
     *
     * @param ids 分类 ID 列表
     * @param status 状态
     */
    void batchUpdateStatus(List<Integer> ids, Integer status);

    /**
     * 更新分类排序
     *
     * @param id 分类 ID
     * @param sort 排序值
     */
    void updateSort(Integer id, Integer sort);
}
