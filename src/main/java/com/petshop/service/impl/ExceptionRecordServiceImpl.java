package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.mapper.ExceptionRecordMapper;
import com.petshop.service.ExceptionRecordService;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ExceptionRecordServiceImpl extends ServiceImpl<ExceptionRecordMapper, ExceptionRecord> implements ExceptionRecordService {

    @Override
    public ExceptionRecord createException(ExceptionRecord record) {
        record.setOccurTime(LocalDateTime.now());
        record.setCreateTime(LocalDateTime.now());
        record.setExceptionStatus("PENDING");
        save(record);
        return record;
    }

    @Override
    public boolean updateStatus(Long exceptionId, String status) {
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        record.setExceptionStatus(status);
        record.setUpdateTime(LocalDateTime.now());
        return updateById(record);
    }

    @Override
    public boolean assignException(Long exceptionId, Long handlerId, String handlerName, String remark) {
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        record.setHandlerId(handlerId);
        record.setHandlerName(handlerName);
        record.setHandleRemark(remark);
        record.setExceptionStatus("PROCESSING");
        record.setHandleStartTime(LocalDateTime.now());
        record.setUpdateTime(LocalDateTime.now());
        return updateById(record);
    }

    @Override
    public boolean resolveException(Long exceptionId, String solution, Long handlerId, String handlerName) {
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        record.setHandleResult(solution);
        record.setHandlerId(handlerId);
        record.setHandlerName(handlerName);
        record.setExceptionStatus("RESOLVED");
        record.setActualResolveTime(LocalDateTime.now());
        record.setUpdateTime(LocalDateTime.now());
        if (record.getHandleStartTime() != null) {
            long minutes = java.time.Duration.between(record.getHandleStartTime(), LocalDateTime.now()).toMinutes();
            record.setResolveTimeMinutes((int) minutes);
        }
        return updateById(record);
    }

    @Override
    public boolean closeException(Long exceptionId, String remark, Long handlerId) {
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        record.setExceptionStatus("CLOSED");
        record.setHandleRemark(remark);
        record.setHandlerId(handlerId);
        record.setHandleEndTime(LocalDateTime.now());
        record.setUpdateTime(LocalDateTime.now());
        return updateById(record);
    }

    @Override
    public boolean escalateException(Long exceptionId, String reason) {
        ExceptionRecord record = getById(exceptionId);
        if (record == null) {
            return false;
        }
        record.setExceptionStatus("ESCALATED");
        record.setEscalationCount((record.getEscalationCount() == null ? 0 : record.getEscalationCount()) + 1);
        record.setLastEscalationTime(LocalDateTime.now());
        record.setHandleRemark(reason);
        record.setUpdateTime(LocalDateTime.now());
        return updateById(record);
    }

    @Override
    public List<ExceptionRecord> getPendingExceptions(String businessType, Integer limit) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRecord::getExceptionStatus, "PENDING");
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
        LocalDateTime threshold = LocalDateTime.now().plusMinutes(minutes);
        return list(new LambdaQueryWrapper<ExceptionRecord>()
                .in(ExceptionRecord::getExceptionStatus, "PENDING", "PROCESSING")
                .isNotNull(ExceptionRecord::getExpectedResolveTime)
                .le(ExceptionRecord::getExpectedResolveTime, threshold)
                .gt(ExceptionRecord::getExpectedResolveTime, LocalDateTime.now())
                .orderByAsc(ExceptionRecord::getExpectedResolveTime));
    }

    @Override
    public List<ExceptionRecord> getOverdueExceptions() {
        return list(new LambdaQueryWrapper<ExceptionRecord>()
                .in(ExceptionRecord::getExceptionStatus, "PENDING", "PROCESSING")
                .isNotNull(ExceptionRecord::getExpectedResolveTime)
                .lt(ExceptionRecord::getExpectedResolveTime, LocalDateTime.now())
                .orderByAsc(ExceptionRecord::getExpectedResolveTime));
    }

    @Override
    public Map<String, Object> getExceptionStatistics(Integer exceptionType,
                                                       String status,
                                                       LocalDateTime startTime,
                                                       LocalDateTime endTime) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(startTime != null, ExceptionRecord::getOccurTime, startTime)
                .le(endTime != null, ExceptionRecord::getOccurTime, endTime);
        if (exceptionType != null) {
            wrapper.eq(ExceptionRecord::getExceptionType, exceptionType);
        }
        if (status != null) {
            wrapper.eq(ExceptionRecord::getExceptionStatus, status);
        }

        List<ExceptionRecord> records = list(wrapper);

        Map<String, Long> countByStatus = records.stream()
                .collect(Collectors.groupingBy(ExceptionRecord::getExceptionStatus, Collectors.counting()));

        Map<String, Long> countByType = records.stream()
                .collect(Collectors.groupingBy(r -> r.getBusinessType() == null ? "UNKNOWN" : r.getBusinessType(), Collectors.counting()));

        return Map.of(
                "totalCount", records.size(),
                "countByStatus", countByStatus,
                "countByType", countByType,
                "avgResolveTime", records.stream()
                        .filter(r -> r.getResolveTimeMinutes() != null)
                        .mapToDouble(ExceptionRecord::getResolveTimeMinutes)
                        .average()
                        .orElse(0.0)
        );
    }

    @Override
    public List<Map<String, Object>> countByLevel(LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(startTime != null, ExceptionRecord::getOccurTime, startTime)
                .le(endTime != null, ExceptionRecord::getOccurTime, endTime);
        
        List<ExceptionRecord> records = list(wrapper);
        Map<Integer, Long> countByLevel = records.stream()
                .collect(Collectors.groupingBy(ExceptionRecord::getExceptionLevel, Collectors.counting()));
        
        return countByLevel.entrySet().stream()
                .map(entry -> Map.<String, Object>of("level", entry.getKey(), "count", entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public List<Map<String, Object>> countByType(LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(startTime != null, ExceptionRecord::getOccurTime, startTime)
                .le(endTime != null, ExceptionRecord::getOccurTime, endTime);
        
        List<ExceptionRecord> records = list(wrapper);
        Map<Integer, Long> countByType = records.stream()
                .filter(r -> r.getExceptionType() != null)
                .collect(Collectors.groupingBy(ExceptionRecord::getExceptionType, Collectors.counting()));
        
        return countByType.entrySet().stream()
                .map(entry -> Map.<String, Object>of("type", entry.getKey(), "count", entry.getValue()))
                .collect(Collectors.toList());
    }

    @Override
    public List<ExceptionRecord> getUserExceptions(Long userId, Integer limit) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRecord::getUserId, userId)
                .orderByDesc(ExceptionRecord::getOccurTime);
        if (limit != null) {
            wrapper.last("LIMIT " + limit);
        }
        return list(wrapper);
    }

    @Override
    public List<ExceptionRecord> getMerchantExceptions(Long merchantId, Integer limit) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRecord::getMerchantId, merchantId)
                .orderByDesc(ExceptionRecord::getOccurTime);
        if (limit != null) {
            wrapper.last("LIMIT " + limit);
        }
        return list(wrapper);
    }

    @Override
    public byte[] exportExceptions(List<Long> exceptionIds, String format) {
        List<ExceptionRecord> records = listByIds(exceptionIds);
        StringBuilder content = new StringBuilder();
        content.append("exceptionNo,type,status,title,businessType,occurTime\n");
        for (ExceptionRecord record : records) {
            content.append(String.format("%s,%s,%s,%s,%s,%s\n",
                    record.getExceptionNo(),
                    record.getExceptionType(),
                    record.getExceptionStatus(),
                    record.getTitle(),
                    record.getBusinessType(),
                    record.getOccurTime()));
        }
        return content.toString().getBytes(StandardCharsets.UTF_8);
    }
}
