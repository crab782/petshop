package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.constants.ExceptionConstants;
import com.petshop.entity.exception.ExceptionAuditLog;
import com.petshop.entity.exception.ExceptionLevel;
import com.petshop.entity.exception.ExceptionProcessRecord;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionType;
import com.petshop.mapper.ExceptionAuditLogMapper;
import com.petshop.mapper.ExceptionProcessRecordMapper;
import com.petshop.mapper.ExceptionRecordMapper;
import com.petshop.service.ExceptionRecordService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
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
public class ExceptionRecordServiceImpl extends ServiceImpl<ExceptionRecordMapper, ExceptionRecord>
        implements ExceptionRecordService {

    private static final DateTimeFormatter NO_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    private static final AtomicInteger SEQ = new AtomicInteger(0);

    @Autowired
    private ExceptionAuditLogMapper auditLogMapper;

    @Autowired
    private ExceptionProcessRecordMapper processRecordMapper;

    public ExceptionRecordServiceImpl() {
        super();
    }

    @Override
    public ExceptionRecord createException(ExceptionRecord record) {
        if (record == null) {
            throw new IllegalArgumentException("异常记录不能为空");
        }
        LocalDateTime now = LocalDateTime.now();
        if (!StringUtils.hasText(record.getExceptionNo())) {
            record.setExceptionNo(generateNo("EXC"));
        }
        if (!StringUtils.hasText(record.getExceptionStatus())) {
            record.setExceptionStatus(ExceptionConstants.ExceptionStatus.PENDING);
        }
        if (record.getExceptionLevel() == null) {
            record.setExceptionLevel(ExceptionLevel.ERROR.getCode());
        }
        if (record.getOccurTime() == null) {
            record.setOccurTime(now);
        }
        if (record.getEscalationCount() == null) {
            record.setEscalationCount(0);
        }
        if (record.getIsOverdue() == null) {
            record.setIsOverdue(false);
        }
        record.setDeleted(0);
        record.setCreateTime(now);
        record.setUpdateTime(now);
        baseMapper.insert(record);
        recordProcess(record, ExceptionConstants.OperationType.CREATE, "创建异常记录", null, null);
        recordAudit(record, ExceptionConstants.AuditOperation.CREATE, null, "创建异常记录");
        return record;
    }

    @Override
    public boolean updateStatus(Long exceptionId, String status) {
        ExceptionRecord existing = baseMapper.selectById(exceptionId);
        if (existing == null || !StringUtils.hasText(status)) {
            return false;
        }
        String before = existing.getExceptionStatus();
        existing.setExceptionStatus(status);
        existing.setUpdateTime(LocalDateTime.now());
        boolean updated = baseMapper.updateById(existing) > 0;
        if (updated) {
            recordProcess(existing, ExceptionConstants.OperationType.UPDATE, "状态变更为 " + status, before, status);
            recordAudit(existing, ExceptionConstants.AuditOperation.UPDATE, null, "状态变更为 " + status);
        }
        return updated;
    }

    @Override
    public boolean assignException(Long exceptionId, Long handlerId, String handlerName, String remark) {
        ExceptionRecord record = baseMapper.selectById(exceptionId);
        if (record == null) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        String before = record.getExceptionStatus();
        record.setHandlerId(handlerId);
        record.setHandlerName(handlerName);
        if (StringUtils.hasText(remark)) {
            record.setHandleRemark(remark);
        }
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.PROCESSING);
        if (record.getHandleStartTime() == null) {
            record.setHandleStartTime(now);
        }
        record.setUpdateTime(now);
        boolean updated = baseMapper.updateById(record) > 0;
        if (updated) {
            ExceptionProcessRecord process = recordProcess(record, ExceptionConstants.OperationType.ASSIGN,
                    remark, before, record.getExceptionStatus());
            if (process != null) {
                process.setAssignedTo(handlerId);
                process.setAssignedToName(handlerName);
                processRecordMapper.updateById(process);
            }
            ExceptionAuditLog audit = recordAudit(record, ExceptionConstants.AuditOperation.ASSIGN,
                    handlerId, remark);
            if (audit != null) {
                audit.setOperatorName(handlerName);
                audit.setOperatorRole(ExceptionConstants.OperatorRole.ADMIN);
                auditLogMapper.updateById(audit);
            }
        }
        return updated;
    }

    @Override
    public boolean resolveException(Long exceptionId, String solution, Long handlerId, String handlerName) {
        ExceptionRecord record = baseMapper.selectById(exceptionId);
        if (record == null) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        String before = record.getExceptionStatus();
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.RESOLVED);
        record.setHandleResult(solution);
        if (StringUtils.hasText(solution)) {
            record.setHandleRemark(solution);
        }
        if (handlerId != null) {
            record.setHandlerId(handlerId);
        }
        if (StringUtils.hasText(handlerName)) {
            record.setHandlerName(handlerName);
        }
        record.setHandleEndTime(now);
        record.setActualResolveTime(now);
        if (record.getOccurTime() != null) {
            record.setResolveTimeMinutes((int) Duration.between(record.getOccurTime(), now).toMinutes());
        }
        record.setUpdateTime(now);
        boolean updated = baseMapper.updateById(record) > 0;
        if (updated) {
            ExceptionProcessRecord process = recordProcess(record, ExceptionConstants.OperationType.RESOLVE,
                    solution, before, record.getExceptionStatus());
            if (process != null) {
                process.setSolution(solution);
                processRecordMapper.updateById(process);
            }
            recordAudit(record, ExceptionConstants.AuditOperation.RESOLVE, handlerId, solution);
        }
        return updated;
    }

    @Override
    public boolean closeException(Long exceptionId, String remark, Long handlerId) {
        ExceptionRecord record = baseMapper.selectById(exceptionId);
        if (record == null) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        String before = record.getExceptionStatus();
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.CLOSED);
        if (StringUtils.hasText(remark)) {
            record.setHandleRemark(remark);
        }
        if (handlerId != null) {
            record.setHandlerId(handlerId);
        }
        record.setHandleEndTime(now);
        record.setUpdateTime(now);
        boolean updated = baseMapper.updateById(record) > 0;
        if (updated) {
            recordProcess(record, ExceptionConstants.OperationType.CLOSE, remark, before, record.getExceptionStatus());
            recordAudit(record, ExceptionConstants.AuditOperation.CLOSE, handlerId, remark);
        }
        return updated;
    }

    @Override
    public boolean escalateException(Long exceptionId, String reason) {
        ExceptionRecord record = baseMapper.selectById(exceptionId);
        if (record == null) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        String before = record.getExceptionStatus();
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.ESCALATED);
        record.setEscalationCount(record.getEscalationCount() == null ? 1 : record.getEscalationCount() + 1);
        record.setLastEscalationTime(now);
        if (StringUtils.hasText(reason)) {
            String existing = record.getHandleRemark();
            record.setHandleRemark(StringUtils.hasText(existing) ? existing + "；【升级】" + reason : "【升级】" + reason);
        }
        record.setUpdateTime(now);
        boolean updated = baseMapper.updateById(record) > 0;
        if (updated) {
            ExceptionProcessRecord process = recordProcess(record, ExceptionConstants.OperationType.ESCALATE,
                    reason, before, record.getExceptionStatus());
            if (process != null) {
                process.setEscalationReason(reason);
                process.setEscalatedLevel(record.getEscalationCount());
                processRecordMapper.updateById(process);
            }
            recordAudit(record, ExceptionConstants.AuditOperation.ESCALATE, null, reason);
        }
        return updated;
    }

    @Override
    public List<ExceptionRecord> getPendingExceptions(String businessType, Integer limit) {
        int size = normalizeLimit(limit);
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRecord::getExceptionStatus, ExceptionConstants.ExceptionStatus.PENDING);
        if (StringUtils.hasText(businessType)) {
            wrapper.eq(ExceptionRecord::getBusinessType, businessType);
        }
        wrapper.orderByDesc(ExceptionRecord::getOccurTime);
        Page<ExceptionRecord> page = baseMapper.selectPage(new Page<>(1, size), wrapper);
        return page.getRecords();
    }

    @Override
    public List<ExceptionRecord> getNearTimeoutExceptions(Integer minutes) {
        int window = minutes == null || minutes <= 0 ? ExceptionConstants.DEFAULT_TIMEOUT_MINUTES : minutes;
        LocalDateTime now = LocalDateTime.now();
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(ExceptionRecord::getExceptionStatus,
                        ExceptionConstants.ExceptionStatus.PENDING,
                        ExceptionConstants.ExceptionStatus.PROCESSING)
                .ge(ExceptionRecord::getExpectedResolveTime, now)
                .le(ExceptionRecord::getExpectedResolveTime, now.plusMinutes(window))
                .orderByAsc(ExceptionRecord::getExpectedResolveTime);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<ExceptionRecord> getOverdueExceptions() {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.lt(ExceptionRecord::getExpectedResolveTime, LocalDateTime.now())
                .notIn(ExceptionRecord::getExceptionStatus,
                        ExceptionConstants.ExceptionStatus.RESOLVED,
                        ExceptionConstants.ExceptionStatus.CLOSED)
                .orderByAsc(ExceptionRecord::getExpectedResolveTime);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getExceptionStatistics(Integer exceptionType,
                                                      String status,
                                                      LocalDateTime startTime,
                                                      LocalDateTime endTime) {
        Map<String, Object> stats = new LinkedHashMap<>();
        long total = baseCount(exceptionType, status, startTime, endTime);
        stats.put("totalCount", total);
        stats.put("pendingCount", baseCount(exceptionType, ExceptionConstants.ExceptionStatus.PENDING, startTime, endTime));
        stats.put("processingCount", baseCount(exceptionType, ExceptionConstants.ExceptionStatus.PROCESSING, startTime, endTime));
        stats.put("resolvedCount", baseCount(exceptionType, ExceptionConstants.ExceptionStatus.RESOLVED, startTime, endTime));
        stats.put("closedCount", baseCount(exceptionType, ExceptionConstants.ExceptionStatus.CLOSED, startTime, endTime));
        stats.put("escalatedCount", baseCount(exceptionType, ExceptionConstants.ExceptionStatus.ESCALATED, startTime, endTime));

        long resolved = ((Number) stats.get("resolvedCount")).longValue()
                + ((Number) stats.get("closedCount")).longValue();
        double resolutionRate = total > 0 ? BigDecimal.valueOf(resolved * 100.0 / total)
                .setScale(1, RoundingMode.HALF_UP).doubleValue() : 0.0;
        stats.put("resolutionRate", resolutionRate);

        double avgHours = 0.0;
        QueryWrapper<ExceptionRecord> avgWrapper = new QueryWrapper<>();
        avgWrapper.select("AVG(resolve_time_minutes)");
        applyAverageFilters(avgWrapper, startTime, endTime);
        List<Object> avgObjs = baseMapper.selectObjs(avgWrapper);
        if (!avgObjs.isEmpty() && avgObjs.get(0) instanceof Number) {
            avgHours = BigDecimal.valueOf(((Number) avgObjs.get(0)).doubleValue() / 60.0)
                    .setScale(1, RoundingMode.HALF_UP).doubleValue();
        }
        stats.put("avgResolutionTime", avgHours);

        QueryWrapper<ExceptionRecord> overdueWrapper = new QueryWrapper<>();
        overdueWrapper.lt("expected_resolve_time", LocalDateTime.now())
                .notIn("exception_status",
                        ExceptionConstants.ExceptionStatus.RESOLVED,
                        ExceptionConstants.ExceptionStatus.CLOSED);
        if (startTime != null) {
            overdueWrapper.ge("occur_time", startTime);
        }
        if (endTime != null) {
            overdueWrapper.le("occur_time", endTime);
        }
        stats.put("overdueCount", baseMapper.selectCount(overdueWrapper));

        stats.put("byLevel", countByLevel(startTime, endTime));
        stats.put("byType", countByType(startTime, endTime));
        stats.put("byBusinessType", countByBusinessType(startTime, endTime));
        return stats;
    }

    @Override
    public List<Map<String, Object>> countByLevel(LocalDateTime startTime, LocalDateTime endTime) {
        QueryWrapper<ExceptionRecord> wrapper = new QueryWrapper<>();
        wrapper.select("exception_level AS exception_level", "COUNT(*) AS cnt");
        applyTimeRange(wrapper, startTime, endTime);
        wrapper.groupBy("exception_level");
        return toCountRows(baseMapper.selectMaps(wrapper), "exception_level", "level", "levelName",
                value -> ExceptionLevel.valueOfCode(toInt(value)).getName());
    }

    @Override
    public List<Map<String, Object>> countByType(LocalDateTime startTime, LocalDateTime endTime) {
        QueryWrapper<ExceptionRecord> wrapper = new QueryWrapper<>();
        wrapper.select("exception_type AS exception_type", "COUNT(*) AS cnt");
        applyTimeRange(wrapper, startTime, endTime);
        wrapper.groupBy("exception_type");
        return toCountRows(baseMapper.selectMaps(wrapper), "exception_type", "type", "typeName",
                value -> ExceptionType.valueOfCode(toInt(value)).getName());
    }

    private List<Map<String, Object>> countByBusinessType(LocalDateTime startTime, LocalDateTime endTime) {
        QueryWrapper<ExceptionRecord> wrapper = new QueryWrapper<>();
        wrapper.select("business_type AS business_type", "COUNT(*) AS cnt");
        applyTimeRange(wrapper, startTime, endTime);
        wrapper.groupBy("business_type");
        List<Map<String, Object>> rows = baseMapper.selectMaps(wrapper);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> row : rows) {
            Map<String, Object> item = new LinkedHashMap<>();
            Object type = getIgnoreCase(row, "business_type");
            item.put("businessType", type == null ? "unknown" : String.valueOf(type));
            item.put("count", toLong(getIgnoreCase(row, "cnt")));
            result.add(item);
        }
        return result;
    }

    @Override
    public List<ExceptionRecord> getUserExceptions(Long userId, Integer limit) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRecord::getUserId, userId)
                .orderByDesc(ExceptionRecord::getOccurTime);
        Page<ExceptionRecord> page = baseMapper.selectPage(new Page<>(1, normalizeLimit(limit)), wrapper);
        return page.getRecords();
    }

    @Override
    public List<ExceptionRecord> getMerchantExceptions(Long merchantId, Integer limit) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ExceptionRecord::getMerchantId, merchantId)
                .orderByDesc(ExceptionRecord::getOccurTime);
        Page<ExceptionRecord> page = baseMapper.selectPage(new Page<>(1, normalizeLimit(limit)), wrapper);
        return page.getRecords();
    }

    @Override
    public byte[] exportExceptions(List<Long> exceptionIds, String format) {
        List<ExceptionRecord> records;
        if (exceptionIds != null && !exceptionIds.isEmpty()) {
            records = baseMapper.selectBatchIds(exceptionIds);
        } else {
            records = baseMapper.selectList(new LambdaQueryWrapper<ExceptionRecord>()
                    .orderByDesc(ExceptionRecord::getOccurTime));
        }
        if (records == null) {
            records = Collections.emptyList();
        }
        StringBuilder sb = new StringBuilder("\uFEFF");
        sb.append("异常编号,异常类型,异常等级,异常状态,标题,描述,业务类型,业务ID,处理人,发生时间,解决时间\n");
        for (ExceptionRecord record : records) {
            ExceptionType type = ExceptionType.valueOfCode(record.getExceptionType());
            ExceptionLevel level = ExceptionLevel.valueOfCode(record.getExceptionLevel());
            sb.append(csv(record.getExceptionNo())).append(',')
                    .append(csv(type == null ? "" : type.getName())).append(',')
                    .append(csv(level == null ? "" : level.getName())).append(',')
                    .append(csv(record.getExceptionStatus())).append(',')
                    .append(csv(record.getTitle())).append(',')
                    .append(csv(record.getDescription())).append(',')
                    .append(csv(record.getBusinessType())).append(',')
                    .append(csv(record.getBusinessId())).append(',')
                    .append(csv(record.getHandlerName())).append(',')
                    .append(csv(record.getOccurTime() == null ? "" : record.getOccurTime().toString())).append(',')
                    .append(csv(record.getActualResolveTime() == null ? "" : record.getActualResolveTime().toString()))
                    .append('\n');
        }
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private long baseCount(Integer exceptionType, String status, LocalDateTime startTime, LocalDateTime endTime) {
        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        if (exceptionType != null) {
            wrapper.eq(ExceptionRecord::getExceptionType, exceptionType);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(ExceptionRecord::getExceptionStatus, status);
        }
        if (startTime != null) {
            wrapper.ge(ExceptionRecord::getOccurTime, startTime);
        }
        if (endTime != null) {
            wrapper.le(ExceptionRecord::getOccurTime, endTime);
        }
        return baseMapper.selectCount(wrapper);
    }

    private void applyAverageFilters(QueryWrapper<ExceptionRecord> wrapper, LocalDateTime startTime, LocalDateTime endTime) {
        wrapper.isNotNull("resolve_time_minutes");
        if (startTime != null) {
            wrapper.ge("occur_time", startTime);
        }
        if (endTime != null) {
            wrapper.le("occur_time", endTime);
        }
    }

    private void applyTimeRange(QueryWrapper<ExceptionRecord> wrapper, LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime != null) {
            wrapper.ge("occur_time", startTime);
        }
        if (endTime != null) {
            wrapper.le("occur_time", endTime);
        }
    }

    private List<Map<String, Object>> toCountRows(List<Map<String, Object>> rows,
                                                  String codeKey,
                                                  String outputCodeKey,
                                                  String outputNameKey,
                                                  java.util.function.Function<Object, String> nameResolver) {
        List<Map<String, Object>> result = new ArrayList<>();
        if (rows == null) {
            return result;
        }
        for (Map<String, Object> row : rows) {
            Object code = getIgnoreCase(row, codeKey);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put(outputCodeKey, toInt(code));
            item.put(outputNameKey, nameResolver.apply(code));
            item.put("count", toLong(getIgnoreCase(row, "cnt")));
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

    private static int toInt(Object value) {
        return value instanceof Number ? ((Number) value).intValue() : 0;
    }

    private static long toLong(Object value) {
        return value instanceof Number ? ((Number) value).longValue() : 0L;
    }

    private static String csv(Object value) {
        String text = value == null ? "" : String.valueOf(value);
        return "\"" + text.replace("\"", "\"\"") + "\"";
    }

    private static int normalizeLimit(Integer limit) {
        if (limit == null || limit <= 0) {
            return ExceptionConstants.DEFAULT_PAGE_SIZE;
        }
        return Math.min(limit, ExceptionConstants.MAX_PAGE_SIZE);
    }

    private static String generateNo(String prefix) {
        int seq = SEQ.incrementAndGet() % 10000;
        return prefix + LocalDateTime.now().format(NO_FORMATTER) + String.format("%04d", seq);
    }

    private ExceptionProcessRecord recordProcess(ExceptionRecord record, String operationType, String remark,
                                                 String beforeStatus, String afterStatus) {
        try {
            LocalDateTime now = LocalDateTime.now();
            ExceptionProcessRecord process = new ExceptionProcessRecord();
            process.setExceptionId(record.getId());
            process.setOperationType(operationType);
            process.setOperatorId(record.getHandlerId());
            process.setOperatorName(record.getHandlerName());
            process.setOperatorRole(ExceptionConstants.OperatorRole.ADMIN);
            process.setOperationRemark(remark);
            process.setBeforeStatus(beforeStatus);
            process.setAfterStatus(afterStatus);
            process.setOperationTime(now);
            process.setCreateTime(now);
            process.setUpdateTime(now);
            process.setDeleted(0);
            processRecordMapper.insert(process);
            return process;
        } catch (Exception e) {
            log.warn("记录异常处理过程失败: exceptionId={}, operationType={}", record.getId(), operationType, e);
            return null;
        }
    }

    private ExceptionAuditLog recordAudit(ExceptionRecord record, String operation, Long operatorId, String remark) {
        try {
            LocalDateTime now = LocalDateTime.now();
            ExceptionAuditLog audit = new ExceptionAuditLog();
            audit.setLogNo(generateNo("LOG"));
            audit.setExceptionId(record.getId());
            audit.setExceptionNo(record.getExceptionNo());
            audit.setAuditOperation(operation);
            audit.setOperatorId(operatorId != null ? operatorId : record.getHandlerId());
            audit.setOperatorName(record.getHandlerName());
            audit.setOperatorRole(ExceptionConstants.OperatorRole.ADMIN);
            audit.setOperationModule("EXCEPTION");
            audit.setTableName("exception_record");
            audit.setRecordId(record.getId());
            audit.setOperationRemark(remark);
            audit.setOperationResult("SUCCESS");
            audit.setIsSensitive(false);
            audit.setRiskLevel(ExceptionConstants.RiskLevel.LOW);
            audit.setBusinessId(record.getBusinessId());
            audit.setBusinessType(record.getBusinessType());
            audit.setOperationTime(now);
            audit.setCreateTime(now);
            audit.setDeleted(0);
            auditLogMapper.insert(audit);
            return audit;
        } catch (Exception e) {
            log.warn("记录异常审计日志失败: exceptionId={}, operation={}", record.getId(), operation, e);
            return null;
        }
    }
}
