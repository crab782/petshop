package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaMaterial;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaMaterialMapper extends BaseMapper<OaMaterial> {
    
    @Select("SELECT COUNT(*) FROM oa_material WHERE merchant_id = #{merchantId}")
    int countByMerchant(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_material WHERE merchant_id = #{merchantId} AND uploader_id = #{userId}")
    int countByUploader(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_material WHERE merchant_id = #{merchantId} AND uploader_id = #{userId} ORDER BY uploaded_at DESC")
    List<OaMaterial> findByUploader(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_material WHERE merchant_id = #{merchantId} AND permission = 'public' ORDER BY downloaded_count DESC")
    List<OaMaterial> findPublicMaterials(@Param("merchantId") Long merchantId);
    
    @Select("""
        SELECT * FROM oa_material 
        WHERE merchant_id = #{merchantId} 
        AND (permission = 'public' OR uploader_id = #{userId})
        ORDER BY uploaded_at DESC
        """)
    List<OaMaterial> findAccessibleMaterials(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("""
        SELECT * FROM oa_material 
        WHERE merchant_id = #{merchantId} 
        AND title LIKE CONCAT('%', #{keyword}, '%')
        AND (permission = 'public' OR uploader_id = #{userId})
        ORDER BY uploaded_at DESC
        """)
    List<OaMaterial> searchMaterials(@Param("merchantId") Long merchantId, @Param("userId") Long userId, @Param("keyword") String keyword);
    
    @Select("SELECT COUNT(*) FROM oa_material WHERE category_id = #{categoryId}")
    int countByCategory(@Param("categoryId") Integer categoryId);
    
    @Select("SELECT COUNT(*) FROM oa_material")
    int countMaterials();
    
    default int countMaterials(Integer categoryId) {
        return countByCategory(categoryId);
    }
}
