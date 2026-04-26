package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Category;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface AdminCategoryMapper extends BaseMapper<Category> {
    
    @Update("UPDATE category SET sort_order = #{sortOrder} WHERE id = #{id}")
    void updateSortOrder(@Param("id") Integer id, @Param("sortOrder") Integer sortOrder);
    
    @Update("UPDATE category SET enabled = #{enabled} WHERE id = #{id}")
    void updateEnabled(@Param("id") Integer id, @Param("enabled") Boolean enabled);
    
    List<Category> selectTreeByLevel(@Param("level") Integer level, @Param("enabled") Boolean enabled);
    
    List<Category> selectByParentId(@Param("parentId") Integer parentId);
}
