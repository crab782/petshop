package com.petshop.mapper.content;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.content.KnowledgeCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 知识库分类 Mapper 接口
 * 用于管理知识库分类
 */
@Mapper
public interface KnowledgeCategoryMapper extends BaseMapper<KnowledgeCategory> {

    /**
     * 根据父分类 ID 查询子分类
     * @param parentId 父分类 ID
     * @return 子分类列表
     */
    @Select("SELECT * FROM knowledge_category WHERE parent_id = #{parentId} AND status = 'enabled' ORDER BY sort_order ASC")
    List<KnowledgeCategory> selectByParentId(@Param("parentId") Integer parentId);

    /**
     * 查询顶级分类
     * @return 顶级分类列表
     */
    @Select("SELECT * FROM knowledge_category WHERE parent_id = 0 AND status = 'enabled' ORDER BY sort_order ASC")
    List<KnowledgeCategory> selectTopCategories();

    /**
     * 根据层级查询分类
     * @param level 层级
     * @return 分类列表
     */
    @Select("SELECT * FROM knowledge_category WHERE level = #{level} AND status = 'enabled' ORDER BY sort_order ASC")
    List<KnowledgeCategory> selectByLevel(@Param("level") Integer level);

    /**
     * 根据状态查询分类
     * @param status 状态
     * @return 分类列表
     */
    @Select("SELECT * FROM knowledge_category WHERE status = #{status} ORDER BY sort_order ASC")
    List<KnowledgeCategory> selectByStatus(@Param("status") String status);

    /**
     * 查询所有启用的分类
     * @return 分类列表
     */
    @Select("SELECT * FROM knowledge_category WHERE status = 'enabled' ORDER BY sort_order ASC")
    List<KnowledgeCategory> selectAllEnabled();

    /**
     * 更新文章数量
     * @param id 分类 ID
     * @param count 增量（可为负数）
     * @return 影响行数
     */
    @Select("UPDATE knowledge_category SET article_count = GREATEST(article_count + #{count}, 0) WHERE id = #{id}")
    int updateArticleCount(@Param("id") Integer id, @Param("count") Integer count);
}
