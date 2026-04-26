package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.exception.ExceptionProcessRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 异常处理记录 Mapper 接口
 */
@Mapper
public interface ExceptionProcessRecordMapper extends BaseMapper<ExceptionProcessRecord> {
    
    /**
     * 查询异常的处理历史记录
     */
    List<ExceptionProcessRecord> selectByExceptionId(@Param("exceptionId") Long exceptionId);
    
    /**
     * 查询处理人的处理记录数量
     */
    Integer countByHandlerId(@Param("handlerId") Long handlerId);
    
    /**
     * 查询处理人的平均处理时长
     */
    Double getAvgProcessTimeByHandlerId(@Param("handlerId") Long handlerId);
}
