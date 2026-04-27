package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.oa.KnowledgeCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * 知识库分类 Mapper 接口
 */
@Mapper
public interface KnowledgeCategoryMapper extends BaseMapper<KnowledgeCategory> {

    /**
     * 根据状态查询分类列表
     */
    @Select("SELECT * FROM knowledge_category WHERE status = #{status} ORDER BY sort ASC")
    List<KnowledgeCategory> findByStatus(@Param("status") String status);

    /**
     * 根据父分类 ID 查询子分类列表
     */
    @Select("SELECT * FROM knowledge_category WHERE parent_id = #{parentId} ORDER BY sort ASC")
    List<KnowledgeCategory> findByParentId(@Param("parentId") Integer parentId);

    /**
     * 根据分类编码查询分类
     */
    @Select("SELECT * FROM knowledge_category WHERE category_code = #{categoryCode}")
    KnowledgeCategory findByCategoryCode(@Param("categoryCode") String categoryCode);

    /**
     * 查询所有启用的分类
     */
    @Select("SELECT * FROM knowledge_category WHERE status = 'enabled' ORDER BY sort ASC")
    List<KnowledgeCategory> findAllEnabled();

    /**
     * 查询顶级分类列表（无父分类）
     */
    @Select("SELECT * FROM knowledge_category WHERE parent_id IS NULL OR parent_id = 0 AND status = 'enabled' ORDER BY sort ASC")
    List<KnowledgeCategory> findTopCategories();

    /**
     * 更新分类下的知识数量
     */
    @Update("UPDATE knowledge_category SET knowledge_count = #{count} WHERE id = #{id}")
    int updateKnowledgeCount(@Param("id") Integer id, @Param("count") Integer count);

    /**
     * 增加分类下的知识数量
     */
    @Update("UPDATE knowledge_category SET knowledge_count = knowledge_count + 1 WHERE id = #{id}")
    int incrementKnowledgeCount(@Param("id") Integer id);

    /**
     * 减少分类下的知识数量
     */
    @Update("UPDATE knowledge_category SET knowledge_count = GREATEST(0, knowledge_count - 1) WHERE id = #{id}")
    int decrementKnowledgeCount(@Param("id") Integer id);
}
