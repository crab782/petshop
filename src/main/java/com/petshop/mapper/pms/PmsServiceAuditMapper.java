package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsServiceAudit;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 服务审核 Mapper 接口
 * 用于平台管理员对商家提交的服务进行审核管理
 */
@Mapper
public interface PmsServiceAuditMapper extends BaseMapper<PmsServiceAudit> {

    /**
     * 根据服务 ID 查询审核记录
     * @param serviceId 服务 ID
     * @return 审核记录列表
     */
    @Select("SELECT * FROM pms_service_audit WHERE service_id = #{serviceId} ORDER BY created_at DESC")
    List<PmsServiceAudit> selectByServiceId(@Param("serviceId") Integer serviceId);

    /**
     * 根据商家 ID 查询审核记录
     * @param merchantId 商家 ID
     * @return 审核记录列表
     */
    @Select("SELECT * FROM pms_service_audit WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<PmsServiceAudit> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 查询待审核记录
     * @param status 审核状态
     * @return 待审核记录列表
     */
    @Select("SELECT * FROM pms_service_audit WHERE status = #{status} ORDER BY created_at ASC")
    List<PmsServiceAudit> selectPendingAudits(@Param("status") String status);

    /**
     * 统计审核数量
     * @param status 审核状态
     * @return 审核数量
     */
    @Select("SELECT COUNT(*) FROM pms_service_audit WHERE status = #{status}")
    Integer countByStatus(@Param("status") String status);

    /**
     * 统计商家审核数量
     * @param merchantId 商家 ID
     * @param status 审核状态
     * @return 审核数量
     */
    @Select("SELECT COUNT(*) FROM pms_service_audit WHERE merchant_id = #{merchantId} AND status = #{status}")
    Integer countByMerchantAndStatus(@Param("merchantId") Integer merchantId, @Param("status") String status);
}
