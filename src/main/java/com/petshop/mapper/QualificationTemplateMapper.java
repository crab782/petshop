package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.QualificationTemplate;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 资质模板 Mapper 接口
 */
@Mapper
public interface QualificationTemplateMapper extends BaseMapper<QualificationTemplate> {

    /**
     * 根据商户类型查询资质模板列表
     *
     * @param merchantType 商户类型
     * @return 资质模板列表
     */
    @Select("SELECT * FROM `qualification_template` WHERE merchant_type = #{merchantType} AND is_enabled = 1 ORDER BY sort_order ASC")
    List<QualificationTemplate> selectByMerchantType(@Param("merchantType") String merchantType);

    /**
     * 根据商户类型和业务类型查询资质模板列表
     *
     * @param merchantType 商户类型
     * @param businessType 业务类型
     * @return 资质模板列表
     */
    @Select("SELECT * FROM `qualification_template` WHERE merchant_type = #{merchantType} AND business_type = #{businessType} AND is_enabled = 1 ORDER BY sort_order ASC")
    List<QualificationTemplate> selectByMerchantTypeAndBusinessType(@Param("merchantType") String merchantType, @Param("businessType") String businessType);

    /**
     * 查询必需的资质模板
     *
     * @param merchantType 商户类型
     * @return 必需的资质模板列表
     */
    @Select("SELECT * FROM `qualification_template` WHERE merchant_type = #{merchantType} AND required = 1 AND is_enabled = 1 ORDER BY sort_order ASC")
    List<QualificationTemplate> selectRequiredTemplates(@Param("merchantType") String merchantType);

    /**
     * 根据资质类型查询
     *
     * @param qualificationType 资质类型
     * @return 资质模板
     */
    @Select("SELECT * FROM `qualification_template` WHERE qualification_type = #{qualificationType} AND is_enabled = 1 LIMIT 1")
    QualificationTemplate selectByQualificationType(@Param("qualificationType") String qualificationType);
}
