package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.constants.ExceptionConstants;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.mapper.ExceptionRecordMapper;
import com.petshop.service.ExceptionRecordService;
import com.petshop.utils.ExceptionUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

/**
 * 异常记录服务实现类
 */
@Slf4j
@Service
public class ExceptionRecordServiceImpl extends ServiceImpl<ExceptionRecordMapper, ExceptionRecord> 
        implements ExceptionRecordService {
    
    @Autowired
    private ExceptionRecordMapper exceptionRecordMapper;
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public ExceptionRecord createException(ExceptionRecord record) {
        log.info("创建异常记录：{}", record.getTitle());
        
        // 生成异常编号
        record.setExceptionNo(ExceptionUtils.generateExceptionNo());
        record.setOccurTime(LocalDateTime.now());
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.PENDING);
        record.setDeleted(0);
        
        save(record);
        log.info("异常记录创建成功：{}", record.getExceptionNo());
        
        return record;
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateStatus(Long exceptionId, String status) {
        log.info("更新异常状态：{}, 新状态：{}", exceptionId, status);
        
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            log.error("异常记录不存在：{}", exceptionId);
            return false;
        }
        
        record.setExceptionStatus(status);
        return updateById(record);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean assignException(Long exceptionId, Long handlerId, String handlerName, String remark) {
        log.info("分配异常：{}, 处理人：{}", exceptionId, handlerName);
        
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        
        record.setHandlerId(handlerId);
        record.setHandlerName(handlerName);
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        record.setHandleStartTime(LocalDateTime.now());
        
        return updateById(record);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean resolveException(Long exceptionId, String solution, Long handlerId, String handlerName) {
        log.info("解决异常：{}, 处理人：{}", exceptionId, handlerName);
        
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        
        LocalDateTime now = LocalDateTime.now();
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.RESOLVED);
        record.setHandlerId(handlerId);
        record.setHandlerName(handlerName);
        record.setHandleRemark(solution);
        record.setHandleResult("RESOLVED");
        record.setHandleEndTime(now);
        record.setActualResolveTime(now);
        
        // 计算解决时长
        if (record.getOccurTime() != null) {
            Integer minutes = ExceptionUtils.calculateResponseTime(record.getOccurTime(), now);
            record.setResolveTimeMinutes(minutes);
        }
        
        return updateById(record);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean closeException(Long exceptionId, String remark, Long handlerId) {
        log.info("关闭异常：{}, 处理人：{}", exceptionId, handlerId);
        
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.CLOSED);
        record.setHandlerId(handlerId);
        record.setHandleRemark(remark);
        
        return updateById(record);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean escalateException(Long exceptionId, String reason) {
        log.info("升级异常：{}, 原因：{}", exceptionId, reason);
        
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        
        // 升级等级
        Integer currentLevel = record.getExceptionLevel();
        Integer newLevel = Math.min(currentLevel + 1, 4); // 4 = CRITICAL
        record.setExceptionLevel(newLevel);
        
        // 增加升级次数
        Integer escalationCount = record.getEscalationCount() == null ? 0 : record.getEscalationCount();
        record.setEscalationCount(escalationCount + 1);
        record.setLastEscalationTime(LocalDateTime.now());
        
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.ESCALATED);
        
        return updateById(record);
    }
    
    @Override
    public List<ExceptionRecord> getPendingExceptions(String businessType, Integer limit) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRecord::getExceptionStatus, ExceptionConstants.ExceptionStatus.PENDING);
        
        if (businessType != null) {
            wrapper.eq(ExceptionRecord::getBusinessType, businessType);
        }
        
        wrapper.orderByAsc(ExceptionRecord::getOccurTime);
        
        if (limit != null) {
            wrapper.last("LIMIT " + limit);
        }
        
        return list(wrapper);
    }
    
    @Override
    public List<ExceptionRecord> getNearTimeoutExceptions(Integer minutes) {
        return exceptionRecordMapper.selectNearTimeoutExceptions(minutes);
    }
    
    @Override
    public List<ExceptionRecord> getOverdueExceptions() {
        return exceptionRecordMapper.selectOverdueExceptions();
    }
    
    @Override
    public Map<String, Object> getExceptionStatistics(Integer exceptionType,
                                                       String status,
                                                       LocalDateTime startTime,
                                                       LocalDateTime endTime) {
        Map<String, Object> stats = new HashMap<>();
        
        Integer count = exceptionRecordMapper.countExceptions(exceptionType, status, startTime, endTime);
        stats.put("totalCount", count);
        
        return stats;
    }
    
    @Override
    public List<Map<String, Object>> countByLevel(LocalDateTime startTime, LocalDateTime endTime) {
        return exceptionRecordMapper.countByLevel(startTime, endTime);
    }
    
    @Override
    public List<Map<String, Object>> countByType(LocalDateTime startTime, LocalDateTime endTime) {
        return exceptionRecordMapper.countByType(startTime, endTime);
    }
    
    @Override
    public List<ExceptionRecord> getUserExceptions(Long userId, Integer limit) {
        return exceptionRecordMapper.selectByUserId(userId, limit);
    }
    
    @Override
    public List<ExceptionRecord> getMerchantExceptions(Long merchantId, Integer limit) {
        return exceptionRecordMapper.selectByMerchantId(merchantId, limit);
    }
    
    @Override
    public byte[] exportExceptions(List<Long> exceptionIds, String format) {
        // TODO: 实现导出逻辑
        log.info("导出异常记录：{}, 格式：{}", exceptionIds, format);
        return new byte[0];
    }
}
