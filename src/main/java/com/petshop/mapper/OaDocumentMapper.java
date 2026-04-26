package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaDocument;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaDocumentMapper extends BaseMapper<OaDocument> {
    
    @Select("SELECT COUNT(*) FROM oa_document WHERE merchant_id = #{merchantId} AND status = 'draft'")
    int countDraftDocuments(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_document WHERE merchant_id = #{merchantId} AND status = 'published'")
    int countPublishedDocuments(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_document WHERE merchant_id = #{merchantId} AND creator_id = #{userId}")
    int countByCreator(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_document WHERE merchant_id = #{merchantId} AND creator_id = #{userId} ORDER BY created_at DESC")
    List<OaDocument> findByCreator(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_document WHERE merchant_id = #{merchantId} AND status = 'published' ORDER BY published_at DESC")
    List<OaDocument> findPublished(@Param("merchantId") Long merchantId);
    
    @Select("""
        SELECT d.* FROM oa_document d
        LEFT JOIN oa_document_read r ON d.id = r.document_id AND r.user_id = #{userId}
        WHERE d.merchant_id = #{merchantId} AND d.status = 'published' AND r.id IS NULL
        ORDER BY d.published_at DESC
        """)
    List<OaDocument> findUnreadDocuments(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
}
