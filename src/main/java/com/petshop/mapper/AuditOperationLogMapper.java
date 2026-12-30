package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.audit.AuditOperationLogDTO;
import com.petshop.dto.audit.AuditOperationLogQuery;
import com.petshop.entity.audit.AuditOperationLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 操作日志 Mapper 接口
 */
@Mapper
public interface AuditOperationLogMapper extends BaseMapper<AuditOperationLog> {

    /**
     * 分页查询（自定义）
     */
    IPage<AuditOperationLogDTO> selectPageList(IPage<AuditOperationLogDTO> page, @Param("query") AuditOperationLogQuery query);
    
    /**
     * 分页查询总数（自定义）
     */
    Long selectPageCount(@Param("query") AuditOperationLogQuery query);
    
    /**
     * 按模块统计
     */
    List<Map<String, Object>> selectModuleStats(@Param("startTime") LocalDateTime startTime,
                                                 @Param("endTime") LocalDateTime endTime);

    /**
     * 按类型统计
     */
    List<Map<String, Object>> selectTypeStats(@Param("startTime") LocalDateTime startTime,
                                               @Param("endTime") LocalDateTime endTime);
}
