package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.exception.ExceptionProcessRecord;

import java.util.List;

/**
 * 异常处理记录服务接口
 */
public interface ExceptionProcessRecordService extends IService<ExceptionProcessRecord> {
    
    /**
     * 记录处理过程
     */
    ExceptionProcessRecord recordProcess(Long exceptionId, 
                                          String operationType, 
                                          String remark,
                                          Long operatorId);
    
    /**
     * 查询处理历史
     */
    List<ExceptionProcessRecord> getProcessHistory(Long exceptionId);
}
