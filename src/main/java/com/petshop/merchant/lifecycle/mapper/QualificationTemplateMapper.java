package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.QualificationTemplate;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 资质模板 Mapper 接口
 * 
 * 提供资质模板数据的数据库访问操作，支持按商户类型、资质类型等条件查询。
 */
@Mapper
public interface QualificationTemplateMapper extends BaseMapper<QualificationTemplate> {

    /**
     * 根据商户类型查询资质模板列表
     *
     * @param merchantType 商户类型
     * @return 资质模板列表（按排序权重升序）
     */
    @Select("SELECT * FROM qualification_template WHERE merchant_type = #{merchantType} ORDER BY sort_order ASC, created_time DESC")
    List<QualificationTemplate> selectByMerchantType(@Param("merchantType") String merchantType);

    /**
     * 根据商户类型和资质类型查询模板
     *
     * @param merchantType 商户类型
     * @param qualificationType 资质类型
     * @return 资质模板
     */
    @Select("SELECT * FROM qualification_template WHERE merchant_type = #{merchantType} AND qualification_type = #{qualificationType} LIMIT 1")
    QualificationTemplate selectByMerchantTypeAndQualificationType(
            @Param("merchantType") String merchantType,
            @Param("qualificationType") String qualificationType);

    /**
     * 查询指定商户类型的必填资质模板
     *
     * @param merchantType 商户类型
     * @return 必填资质模板列表
     */
    @Select("SELECT * FROM qualification_template WHERE merchant_type = #{merchantType} AND is_required = 1 ORDER BY sort_order ASC")
    List<QualificationTemplate> selectRequiredTemplates(@Param("merchantType") String merchantType);
}
