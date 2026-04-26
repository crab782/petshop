package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceCategoryRequest;
import com.petshop.entity.pms.PmsServiceCategory;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * 服务分类服务接口
 * 用于管理服务分类体系
 */
public interface PmsServiceCategoryService extends IService<PmsServiceCategory> {

    /**
     * 分页查询服务分类列表
     *
     * @param parentId 父分类 ID
     * @param status 状态
     * @param keyword 搜索关键字
     * @param pageable 分页参数
     * @return 分类列表分页数据
     */
    Page<PmsServiceCategory> listCategories(Integer parentId, Integer status, String keyword, Pageable pageable);

    /**
     * 获取分类树形结构
     *
     * @param parentId 父分类 ID，null 表示获取根分类
     * @return 分类树形列表
     */
    List<PmsServiceCategory> getTreeStructure(Integer parentId);

    /**
     * 根据 ID 查询分类详情
     *
     * @param id 分类 ID
     * @return 分类详情
     */
    PmsServiceCategory getById(Integer id);

    /**
     * 创建服务分类
     *
     * @param request 分类请求
     * @return 创建的分类
     */
    PmsServiceCategory create(ServiceCategoryRequest request);

    /**
     * 更新服务分类
     *
     * @param id 分类 ID
     * @param request 分类请求
     * @return 更新后的分类
     */
    PmsServiceCategory update(Integer id, ServiceCategoryRequest request);

    /**
     * 删除服务分类
     *
     * @param id 分类 ID
     */
    void delete(Integer id);

    /**
     * 批量删除分类
     *
     * @param ids 分类 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 更新分类状态
     *
     * @param id 分类 ID
     * @param status 状态
     */
    void updateStatus(Integer id, Integer status);

    /**
     * 更新分类排序
     *
     * @param id 分类 ID
     * @param sort 排序值
     */
    void updateSort(Integer id, Integer sort);

    /**
     * 查询所有启用的分类
     *
     * @return 启用的分类列表
     */
    List<PmsServiceCategory> listEnabledCategories();
}
