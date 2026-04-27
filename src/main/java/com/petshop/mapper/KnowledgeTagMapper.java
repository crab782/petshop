package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.oa.KnowledgeTag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

/**
 * 知识库标签 Mapper 接口
 */
@Mapper
public interface KnowledgeTagMapper extends BaseMapper<KnowledgeTag> {

    /**
     * 根据状态查询标签列表
     */
    @Select("SELECT * FROM knowledge_tag WHERE status = #{status} ORDER BY sort ASC")
    List<KnowledgeTag> findByStatus(@Param("status") String status);

    /**
     * 根据标签编码查询标签
     */
    @Select("SELECT * FROM knowledge_tag WHERE tag_code = #{tagCode}")
    KnowledgeTag findByTagCode(@Param("tagCode") String tagCode);

    /**
     * 查询所有启用的标签
     */
    @Select("SELECT * FROM knowledge_tag WHERE status = 'enabled' ORDER BY sort ASC")
    List<KnowledgeTag> findAllEnabled();

    /**
     * 查询热门标签（按使用次数排序）
     */
    @Select("SELECT * FROM knowledge_tag WHERE status = 'enabled' ORDER BY use_count DESC LIMIT #{limit}")
    List<KnowledgeTag> findHotTags(@Param("limit") int limit);

    /**
     * 根据标签名称模糊查询
     */
    @Select("SELECT * FROM knowledge_tag WHERE tag_name LIKE CONCAT('%', #{tagName}, '%') AND status = 'enabled' ORDER BY use_count DESC")
    List<KnowledgeTag> searchByTagName(@Param("tagName") String tagName);

    /**
     * 增加标签使用次数
     */
    @Update("UPDATE knowledge_tag SET use_count = use_count + 1 WHERE id = #{id}")
    int incrementUseCount(@Param("id") Integer id);

    /**
     * 减少标签使用次数
     */
    @Update("UPDATE knowledge_tag SET use_count = GREATEST(0, use_count - 1) WHERE id = #{id}")
    int decrementUseCount(@Param("id") Integer id);

    /**
     * 根据标签 ID 列表查询标签
     */
    @Select("<script>" +
            "SELECT * FROM knowledge_tag WHERE id IN " +
            "<foreach item='id' collection='ids' open='(' separator=',' close=')'>" +
            "#{id}" +
            "</foreach>" +
            " AND status = 'enabled' ORDER BY sort ASC" +
            "</script>")
    List<KnowledgeTag> findByIds(@Param("ids") List<Integer> ids);
}
