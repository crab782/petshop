package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.exception.ExceptionAuditLog;
import com.petshop.mapper.ExceptionAuditLogMapper;
import com.petshop.service.ExceptionAuditLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

@Slf4j
@Service
public class ExceptionAuditLogServiceImpl extends ServiceImpl<ExceptionAuditLogMapper, ExceptionAuditLog>
        implements ExceptionAuditLogService {

    private static final DateTimeFormatter NO_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final AtomicInteger SEQ = new AtomicInteger(0);

    public ExceptionAuditLogServiceImpl() {
        super();
    }

    @Override
    public ExceptionAuditLog recordLog(ExceptionAuditLog log) {
        if (log == null) {
            return null;
        }
        LocalDateTime now = LocalDateTime.now();
        if (!StringUtils.hasText(log.getLogNo())) {
            log.setLogNo("LOG" + now.format(NO_FORMATTER) + String.format("%04d", SEQ.incrementAndGet() % 10000));
        }
        if (log.getOperationTime() == null) {
            log.setOperationTime(now);
        }
        if (!StringUtils.hasText(log.getOperationResult())) {
            log.setOperationResult("SUCCESS");
        }
        if (log.getIsSensitive() == null) {
            log.setIsSensitive(false);
        }
        log.setDeleted(0);
        log.setCreateTime(now);
        baseMapper.insert(log);
        return log;
    }

    @Override
    public List<ExceptionAuditLog> getAuditLogs(Long exceptionId) {
        LambdaQueryWrapper<ExceptionAuditLog> wrapper = new LambdaQueryWrapper<>();
        if (exceptionId != null) {
            wrapper.eq(ExceptionAuditLog::getExceptionId, exceptionId);
        }
        wrapper.orderByDesc(ExceptionAuditLog::getOperationTime).orderByDesc(ExceptionAuditLog::getId);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<ExceptionAuditLog> getSensitiveLogs(LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<ExceptionAuditLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionAuditLog::getIsSensitive, true)
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime)
                .orderByDesc(ExceptionAuditLog::getOperationTime);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<ExceptionAuditLog> getHighRiskLogs(LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<ExceptionAuditLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(ExceptionAuditLog::getRiskLevel, "HIGH", "CRITICAL")
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime)
                .orderByDesc(ExceptionAuditLog::getOperationTime);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getOperationStatistics(String operation,
                                                      LocalDateTime startTime,
                                                      LocalDateTime endTime) {
        Map<String, Object> stats = new LinkedHashMap<>();

        LambdaQueryWrapper<ExceptionAuditLog> base = new LambdaQueryWrapper<>();
        base.eq(StringUtils.hasText(operation), ExceptionAuditLog::getAuditOperation, operation)
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime);
        long total = baseMapper.selectCount(base);
        stats.put("totalCount", total);

        LambdaQueryWrapper<ExceptionAuditLog> successWrapper = new LambdaQueryWrapper<>();
        successWrapper.eq(ExceptionAuditLog::getOperationResult, "SUCCESS")
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime);
        stats.put("successCount", baseMapper.selectCount(successWrapper));

        LambdaQueryWrapper<ExceptionAuditLog> failureWrapper = new LambdaQueryWrapper<>();
        failureWrapper.eq(ExceptionAuditLog::getOperationResult, "FAILURE")
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime);
        stats.put("failureCount", baseMapper.selectCount(failureWrapper));

        LambdaQueryWrapper<ExceptionAuditLog> sensitiveWrapper = new LambdaQueryWrapper<>();
        sensitiveWrapper.eq(ExceptionAuditLog::getIsSensitive, true)
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime);
        stats.put("sensitiveCount", baseMapper.selectCount(sensitiveWrapper));

        LambdaQueryWrapper<ExceptionAuditLog> highRiskWrapper = new LambdaQueryWrapper<>();
        highRiskWrapper.in(ExceptionAuditLog::getRiskLevel, "HIGH", "CRITICAL")
                .ge(startTime != null, ExceptionAuditLog::getOperationTime, startTime)
                .le(endTime != null, ExceptionAuditLog::getOperationTime, endTime);
        stats.put("highRiskCount", baseMapper.selectCount(highRiskWrapper));

        stats.put("byOperation", countByColumn("audit_operation", "operation", startTime, endTime));
        stats.put("byModule", countByColumn("operation_module", "module", startTime, endTime));
        return stats;
    }

    @Override
    public byte[] exportAuditLogs(List<Long> logIds, String format) {
        List<ExceptionAuditLog> logs;
        if (logIds != null && !logIds.isEmpty()) {
            logs = baseMapper.selectBatchIds(logIds);
        } else {
            logs = baseMapper.selectList(new LambdaQueryWrapper<ExceptionAuditLog>()
                    .orderByDesc(ExceptionAuditLog::getOperationTime));
        }
        if (logs == null) {
            logs = Collections.emptyList();
        }
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("日志编号,异常ID,异常编号,操作类型,操作人,操作角色,操作模块,操作结果,备注,IP,操作时间\n");
        for (ExceptionAuditLog item : logs) {
            sb.append(csv(item.getLogNo())).append(',')
                    .append(csv(item.getExceptionId())).append(',')
                    .append(csv(item.getExceptionNo())).append(',')
                    .append(csv(item.getAuditOperation())).append(',')
                    .append(csv(item.getOperatorName())).append(',')
                    .append(csv(item.getOperatorRole())).append(',')
                    .append(csv(item.getOperationModule())).append(',')
                    .append(csv(item.getOperationResult())).append(',')
                    .append(csv(item.getOperationRemark())).append(',')
                    .append(csv(item.getOperatorIp())).append(',')
                    .append(csv(item.getOperationTime() == null ? "" : item.getOperationTime().toString()))
                    .append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private List<Map<String, Object>> countByColumn(String column, String key, LocalDateTime startTime, LocalDateTime endTime) {
        QueryWrapper<ExceptionAuditLog> wrapper = new QueryWrapper<>();
        wrapper.select(column + " AS group_key", "COUNT(*) AS cnt");
        if (startTime != null) {
            wrapper.ge("operation_time", startTime);
        }
        if (endTime != null) {
            wrapper.le("operation_time", endTime);
        }
        wrapper.groupBy(column);
        List<Map<String, Object>> rows = baseMapper.selectMaps(wrapper);
        List<Map<String, Object>> result = new ArrayList<>();
        if (rows == null) {
            return result;
        }
        for (Map<String, Object> row : rows) {
            Object group = getIgnoreCase(row, "group_key");
            Object cnt = getIgnoreCase(row, "cnt");
            Map<String, Object> item = new LinkedHashMap<>();
            item.put(key, group == null ? "unknown" : String.valueOf(group));
            item.put("count", cnt instanceof Number ? ((Number) cnt).longValue() : 0L);
            result.add(item);
        }
        return result;
    }

    private static Object getIgnoreCase(Map<String, Object> row, String key) {
        if (row == null) {
            return null;
        }
        if (row.containsKey(key)) {
            return row.get(key);
        }
        for (Map.Entry<String, Object> entry : row.entrySet()) {
            if (entry.getKey() != null && entry.getKey().equalsIgnoreCase(key)) {
                return entry.getValue();
            }
        }
        return null;
    }

    private static String csv(Object value) {
        String text = value == null ? "" : String.valueOf(value);
        return "\"" + text.replace("\"", "\"\"") + "\"";
    }
}
