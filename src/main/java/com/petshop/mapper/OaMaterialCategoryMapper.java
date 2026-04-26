package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaMaterialCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 办公用品分类 Mapper 接口
 */
@Mapper
public interface OaMaterialCategoryMapper extends BaseMapper<OaMaterialCategory> {
    
    /**
     * 查询所有启用的分类
     *
     * @return 分类列表
     */
    @Select("SELECT * FROM oa_material_category WHERE status = 1 ORDER BY sort_order ASC")
    List<OaMaterialCategory> findAllActive();
    
    /**
     * 根据 ID 查询分类
     *
     * @param id 分类 ID
     * @return 分类信息
     */
    @Select("SELECT * FROM oa_material_category WHERE id = #{id}")
    OaMaterialCategory getById(@Param("id") Integer id);
    
    /**
     * 根据父级 ID 查询子分类
     *
     * @param parentId 父级 ID
     * @return 子分类列表
     */
    @Select("SELECT * FROM oa_material_category WHERE parent_id = #{parentId} ORDER BY sort_order ASC")
    List<OaMaterialCategory> findByParentId(@Param("parentId") Integer parentId);
    
    /**
     * 统计分类下的办公用品数量
     *
     * @param categoryId 分类 ID
     * @return 办公用品数量
     */
    @Select("SELECT COUNT(*) FROM oa_material WHERE category_id = #{categoryId} AND status = 1")
    int countMaterials(@Param("categoryId") Integer categoryId);
}
