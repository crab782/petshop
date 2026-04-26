package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaOperationLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * OA 操作日志 Mapper 接口
 */
@Mapper
public interface OaOperationLogMapper extends BaseMapper<OaOperationLog> {

    /**
     * 根据操作人 ID 查询日志
     */
    List<OaOperationLog> findByOperatorId(@Param("operatorId") Integer operatorId);

    /**
     * 根据对象类型和 ID 查询日志
     */
    List<OaOperationLog> findByObject(@Param("objectType") String objectType, 
                                       @Param("objectId") Integer objectId);

    /**
     * 根据商家 ID 和时间范围查询日志
     */
    List<OaOperationLog> findByMerchantAndTimeRange(@Param("merchantId") Integer merchantId,
                                                      @Param("startTime") LocalDateTime startTime,
                                                      @Param("endTime") LocalDateTime endTime);

    /**
     * 根据操作类型查询日志
     */
    List<OaOperationLog> findByOperationType(@Param("merchantId") Integer merchantId,
                                               @Param("operationType") String operationType);
}
