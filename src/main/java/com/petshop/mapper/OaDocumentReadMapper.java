package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaDocumentRead;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaDocumentReadMapper extends BaseMapper<OaDocumentRead> {
    
    @Select("SELECT * FROM oa_document_read WHERE document_id = #{documentId}")
    List<OaDocumentRead> findByDocumentId(@Param("documentId") Integer documentId);
    
    @Select("SELECT * FROM oa_document_read WHERE document_id = #{documentId} AND user_id = #{userId}")
    OaDocumentRead findByDocumentAndUser(@Param("documentId") Integer documentId, @Param("userId") Integer userId);
    
    @Select("SELECT COUNT(*) FROM oa_document_read WHERE document_id = #{documentId}")
    int countReaders(@Param("documentId") Integer documentId);
    
    @Select("SELECT COUNT(DISTINCT user_id) FROM oa_document_read WHERE document_id = #{documentId}")
    int countUniqueReaders(@Param("documentId") Integer documentId);
    
    @Select("SELECT * FROM oa_document_read WHERE user_id = #{userId} ORDER BY read_at DESC")
    List<OaDocumentRead> findByUser(@Param("userId") Long userId);
    
    /**
     * 统计已确认人数
     *
     * @param documentId 公文 ID
     * @return 已确认人数
     */
    @Select("SELECT COUNT(*) FROM oa_document_read WHERE document_id = #{documentId} AND is_confirmed = 1")
    int countConfirmed(@Param("documentId") Integer documentId);
}
