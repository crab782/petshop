package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsServiceStandard;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 服务标准 Mapper 接口
 * 用于管理服务标准体系
 */
@Mapper
public interface PmsServiceStandardMapper extends BaseMapper<PmsServiceStandard> {

    /**
     * 根据服务项 ID 查询服务标准
     * @param serviceItemId 服务项 ID
     * @return 服务标准列表
     */
    @Select("SELECT * FROM pms_service_standard WHERE service_item_id = #{serviceItemId} ORDER BY created_at DESC")
    List<PmsServiceStandard> selectByServiceItemId(@Param("serviceItemId") Integer serviceItemId);

    /**
     * 根据商家 ID 查询服务标准
     * @param merchantId 商家 ID
     * @return 服务标准列表
     */
    @Select("SELECT * FROM pms_service_standard WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<PmsServiceStandard> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据标准类型查询
     * @param standardType 标准类型
     * @return 服务标准列表
     */
    @Select("SELECT * FROM pms_service_standard WHERE standard_type = #{standardType} ORDER BY created_at DESC")
    List<PmsServiceStandard> selectByStandardType(@Param("standardType") String standardType);

    /**
     * 查询启用的服务标准
     * @param status 状态
     * @return 服务标准列表
     */
    @Select("SELECT * FROM pms_service_standard WHERE status = #{status} ORDER BY created_at DESC")
    List<PmsServiceStandard> selectByStatus(@Param("status") Integer status);

    /**
     * 根据编码查询服务标准
     * @param code 标准编码
     * @return 服务标准信息
     */
    @Select("SELECT * FROM pms_service_standard WHERE code = #{code}")
    PmsServiceStandard selectByCode(@Param("code") String code);

    /**
     * 统计服务标准数量
     * @param merchantId 商家 ID
     * @return 数量
     */
    @Select("SELECT COUNT(*) FROM pms_service_standard WHERE merchant_id = #{merchantId}")
    Integer countByMerchant(@Param("merchantId") Integer merchantId);

    /**
     * 查询强制性服务标准
     * @param isMandatory 是否强制
     * @return 服务标准列表
     */
    @Select("SELECT * FROM pms_service_standard WHERE is_mandatory = #{isMandatory}")
    List<PmsServiceStandard> selectByMandatory(@Param("isMandatory") Integer isMandatory);
}
