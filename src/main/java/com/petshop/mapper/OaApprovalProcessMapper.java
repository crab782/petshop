package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaApprovalProcess;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 审批流程定义 Mapper 接口
 */
@Mapper
public interface OaApprovalProcessMapper extends BaseMapper<OaApprovalProcess> {
    
    /**
     * 根据审批类型查询流程定义
     *
     * @param type 审批类型
     * @return 审批流程定义列表
     */
    @Select("SELECT * FROM oa_approval_process WHERE type = #{type} AND is_active = 1 ORDER BY created_at DESC")
    List<OaApprovalProcess> findByType(@Param("type") String type);
    
    /**
     * 查询所有启用的流程定义
     *
     * @return 启用的流程定义列表
     */
    @Select("SELECT * FROM oa_approval_process WHERE is_active = 1 ORDER BY sort_order ASC")
    List<OaApprovalProcess> findAllActive();
    
    /**
     * 根据 ID 查询流程定义及节点信息
     *
     * @param id 流程定义 ID
     * @return 审批流程定义
     */
    @Select("SELECT * FROM oa_approval_process WHERE id = #{id}")
    OaApprovalProcess getById(@Param("id") Integer id);
}
