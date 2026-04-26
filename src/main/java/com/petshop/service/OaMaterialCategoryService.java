package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.OaMaterialCategory;

import java.util.List;

/**
 * 资料分类服务接口
 */
public interface OaMaterialCategoryService extends IService<OaMaterialCategory> {
    
    /**
     * 创建分类
     *
     * @param name 分类名称
     * @param parentId 父级分类 ID（可选）
     * @param icon 分类图标（可选）
     * @param description 分类描述（可选）
     * @param sortOrder 排序顺序
     * @return 分类 ID
     */
    Long createCategory(String name, Integer parentId, String icon, String description, Integer sortOrder);
    
    /**
     * 更新分类信息
     *
     * @param categoryId 分类 ID
     * @param name 分类名称
     * @param icon 分类图标
     * @param description 分类描述
     * @param sortOrder 排序顺序
     * @param status 状态（0-禁用，1-启用）
     * @return 是否成功
     */
    boolean updateCategory(Integer categoryId, String name, String icon, String description, Integer sortOrder, Integer status);
    
    /**
     * 删除分类（级联删除子分类）
     *
     * @param categoryId 分类 ID
     * @return 是否成功
     */
    boolean deleteCategory(Integer categoryId);
    
    /**
     * 获取所有启用的分类树
     *
     * @return 分类树列表
     */
    List<OaMaterialCategory> getActiveCategoryTree();
    
    /**
     * 获取所有分类（包括禁用）
     *
     * @return 分类列表
     */
    List<OaMaterialCategory> getAllCategories();
    
    /**
     * 根据 ID 获取分类详情
     *
     * @param categoryId 分类 ID
     * @return 分类信息
     */
    OaMaterialCategory getCategoryById(Integer categoryId);
    
    /**
     * 获取子分类列表
     *
     * @param parentId 父级分类 ID
     * @return 子分类列表
     */
    List<OaMaterialCategory> getChildCategories(Integer parentId);
    
    /**
     * 启用/禁用分类
     *
     * @param categoryId 分类 ID
     * @param status 状态（0-禁用，1-启用）
     * @return 是否成功
     */
    boolean toggleCategoryStatus(Integer categoryId, Integer status);
    
    /**
     * 统计分类下的资料数量
     *
     * @param categoryId 分类 ID
     * @return 资料数量
     */
    int countMaterials(Integer categoryId);
}
