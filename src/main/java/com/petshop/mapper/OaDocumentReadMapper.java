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
    List<OaDocumentRead> findByDocumentId(@Param("documentId") Long documentId);
    
    @Select("SELECT * FROM oa_document_read WHERE document_id = #{documentId} AND user_id = #{userId}")
    OaDocumentRead findByDocumentAndUser(@Param("documentId") Long documentId, @Param("userId") Long userId);
    
    @Select("SELECT COUNT(*) FROM oa_document_read WHERE document_id = #{documentId}")
    int countReaders(@Param("documentId") Long documentId);
    
    @Select("SELECT COUNT(DISTINCT user_id) FROM oa_document_read WHERE document_id = #{documentId}")
    int countUniqueReaders(@Param("documentId") Long documentId);
    
    @Select("SELECT * FROM oa_document_read WHERE user_id = #{userId} ORDER BY read_at DESC")
    List<OaDocumentRead> findByUser(@Param("userId") Long userId);
    
    @Select("SELECT COUNT(*) FROM oa_document_read WHERE document_id = #{documentId} AND is_confirmed = 1")
    int countConfirmed(@Param("documentId") Long documentId);
    
    default int countUniqueReaders(Integer documentId) {
        return countUniqueReaders(documentId != null ? documentId.longValue() : null);
    }
    
    default int countConfirmed(Integer documentId) {
        return countConfirmed(documentId != null ? documentId.longValue() : null);
    }
    
    default List<OaDocumentRead> findByDocumentId(Integer documentId) {
        return findByDocumentId(documentId != null ? documentId.longValue() : null);
    }
}
