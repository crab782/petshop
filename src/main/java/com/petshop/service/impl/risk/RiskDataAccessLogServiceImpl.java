package com.petshop.service.impl.risk;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.risk.DataAnomalyDTO;
import com.petshop.dto.risk.DataComplianceCheckDTO;
import com.petshop.dto.risk.DataStatisticsDTO;
import com.petshop.entity.risk.RiskDataAccessLog;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskDataAccessLogMapper;
import com.petshop.service.risk.RiskDataService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 数据风控 Service 实现类
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Slf4j
@Service
public class RiskDataAccessLogServiceImpl extends ServiceImpl<RiskDataAccessLogMapper, RiskDataAccessLog>
        implements RiskDataService {

    @Autowired
    private RiskDataAccessLogMapper riskDataAccessLogMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean logDataAccess(Integer userId, String entityType, Integer entityId, String action, String dataType, String ipAddress) {
        try {
            log.debug("记录数据访问日志，userId: {}, entityType: {}, action: {}", userId, entityType, action);
            
            RiskDataAccessLog logEntry = new RiskDataAccessLog();
            logEntry.setUserId(userId);
            logEntry.setEntityType(entityType);
            logEntry.setEntityId(entityId);
            logEntry.setAction(action);
            logEntry.setDataType(dataType);
            logEntry.setIpAddress(ipAddress);
            logEntry.setAccessTime(LocalDateTime.now());
            logEntry.setIsAnomaly(false);
            logEntry.setRiskLevel("low");
            
            boolean success = save(logEntry);
            if (success) {
                log.debug("数据访问日志记录成功，id: {}", logEntry.getId());
            }
            return success;
            
        } catch (Exception e) {
            log.error("记录数据访问日志失败", e);
            throw new BusinessException("记录数据访问日志失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchLogDataAccess(List<RiskDataAccessLog> logs) {
        try {
            log.info("批量记录数据访问日志，count: {}", logs.size());
            
            int count = 0;
            for (RiskDataAccessLog logEntry : logs) {
                try {
                    logEntry.setAccessTime(LocalDateTime.now());
                    save(logEntry);
                    count++;
                } catch (Exception e) {
                    log.warn("记录单条日志失败", e);
                }
            }
            
            log.info("批量记录数据访问日志完成，成功：{} 条", count);
            return count;
            
        } catch (Exception e) {
            log.error("批量记录数据访问日志失败", e);
            throw new BusinessException("批量记录数据访问日志失败：" + e.getMessage());
        }
    }

    @Override
    public Page<RiskDataAccessLog> getDataAccessLogs(Page<RiskDataAccessLog> page, Integer userId, String action, LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("查询数据访问日志");
        
        LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
        
        if (userId != null) {
            wrapper.eq(RiskDataAccessLog::getUserId, userId);
        }
        
        if (StrUtil.isNotBlank(action)) {
            wrapper.eq(RiskDataAccessLog::getAction, action);
        }
        
        if (startTime != null && endTime != null) {
            wrapper.between(RiskDataAccessLog::getAccessTime, startTime, endTime);
        }
        
        wrapper.orderByDesc(RiskDataAccessLog::getAccessTime);
        
        return page(page, wrapper);
    }

    @Override
    public DataAnomalyDTO detectDataAnomaly(Integer userId) {
        log.info("检测数据异常，userId: {}", userId);
        
        LocalDateTime oneHourAgo = LocalDateTime.now().minusHours(1);
        
        // 1. 统计用户最近 1 小时的访问次数
        LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskDataAccessLog::getUserId, userId)
                .between(RiskDataAccessLog::getAccessTime, oneHourAgo, LocalDateTime.now());
        
        long accessCount = count(wrapper);
        
        // 2. 判断是否异常（阈值：100 次/小时）
        boolean isAnomaly = accessCount > 100;
        
        if (isAnomaly) {
            log.warn("检测到数据访问异常，userId: {}, accessCount: {}", userId, accessCount);
            
            return DataAnomalyDTO.builder()
                    .isAnomaly(true)
                    .anomalyType("frequency")
                    .description("用户 1 小时内访问" + accessCount + "次，超过阈值")
                    .riskLevel("high")
                    .build();
        }
        
        return DataAnomalyDTO.builder()
                .isAnomaly(false)
                .riskLevel("low")
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer recordDataAnomaly(String anomalyType, String dataType, Integer entityId, String description, BigDecimal baselineValue, BigDecimal actualValue) {
        try {
            log.info("记录数据异常，anomalyType: {}, dataType: {}", anomalyType, dataType);
            
            // TODO: 创建 RiskDataAnomaly 记录
            
            return null;
        } catch (Exception e) {
            log.error("记录数据异常失败", e);
            throw new BusinessException("记录数据异常失败：" + e.getMessage());
        }
    }

    @Override
    public Page<?> getDataAnomalies(Page<?> page, String anomalyType, String status) {
        log.debug("查询数据异常列表");
        
        // TODO: 查询 RiskDataAnomaly
        
        return page;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean handleDataAnomaly(Integer id, Integer handlerId, String status) {
        try {
            log.info("处理数据异常，id: {}, handlerId: {}, status: {}", id, handlerId, status);
            
            // TODO: 更新 RiskDataAnomaly 状态
            
            return true;
        } catch (Exception e) {
            log.error("处理数据异常失败", e);
            throw new BusinessException("处理数据异常失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean auditDataExport(Integer userId, String dataType, int recordCount, String ipAddress) {
        try {
            log.info("审计数据导出，userId: {}, dataType: {}, recordCount: {}", userId, dataType, recordCount);
            
            // 记录导出日志
            RiskDataAccessLog logEntry = new RiskDataAccessLog();
            logEntry.setUserId(userId);
            logEntry.setEntityType("export");
            logEntry.setAction("export");
            logEntry.setDataType(dataType);
            logEntry.setDataCount(recordCount);
            logEntry.setIpAddress(ipAddress);
            logEntry.setAccessTime(LocalDateTime.now());
            
            // 大批量导出标记为高风险
            if (recordCount > 1000) {
                logEntry.setRiskLevel("high");
                logEntry.setIsAnomaly(true);
            } else {
                logEntry.setRiskLevel("medium");
                logEntry.setIsAnomaly(false);
            }
            
            boolean success = save(logEntry);
            if (success) {
                log.info("数据导出审计记录成功，id: {}", logEntry.getId());
            }
            return success;
            
        } catch (Exception e) {
            log.error("审计数据导出失败", e);
            throw new BusinessException("审计数据导出失败：" + e.getMessage());
        }
    }

    @Override
    public Page<?> getDataExportAudits(Page<?> page, Integer userId, LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("查询数据导出审计记录");
        
        LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskDataAccessLog::getAction, "export");
        
        if (userId != null) {
            wrapper.eq(RiskDataAccessLog::getUserId, userId);
        }
        
        if (startTime != null && endTime != null) {
            wrapper.between(RiskDataAccessLog::getAccessTime, startTime, endTime);
        }
        
        wrapper.orderByDesc(RiskDataAccessLog::getAccessTime);
        
        Page<RiskDataAccessLog> typedPage = new Page<>(page.getCurrent(), page.getSize());
        Page<RiskDataAccessLog> result = page(typedPage, wrapper);
        return result;
    }

    @Override
    public DataComplianceCheckDTO checkDataCompliance(String dataType) {
        log.info("检查数据合规性，dataType: {}", dataType);
        
        // TODO: 实现数据合规检查逻辑
        
        return DataComplianceCheckDTO.builder()
                .isCompliant(true)
                .dataType(dataType)
                .build();
    }

    @Override
    public List<DataComplianceCheckDTO> batchCheckDataCompliance(List<String> dataTypes) {
        log.info("批量检查数据合规性，count: {}", dataTypes.size());
        
        return dataTypes.stream()
                .map(this::checkDataCompliance)
                .collect(Collectors.toList());
    }

    @Override
    public DataStatisticsDTO getDataAccessStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计数据访问数据，timeRange: {} - {}", startTime, endTime);
        
        try {
            LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
            wrapper.between(RiskDataAccessLog::getAccessTime, startTime, endTime);
            
            List<RiskDataAccessLog> logs = list(wrapper);
            
            long viewCount = logs.stream().filter(l -> "view".equals(l.getAction())).count();
            long exportCount = logs.stream().filter(l -> "export".equals(l.getAction())).count();
            long downloadCount = logs.stream().filter(l -> "download".equals(l.getAction())).count();
            long modifyCount = logs.stream().filter(l -> "modify".equals(l.getAction())).count();
            long deleteCount = logs.stream().filter(l -> "delete".equals(l.getAction())).count();
            long batchCount = logs.stream().filter(l -> "batch".equals(l.getAction())).count();
            long anomalyCount = logs.stream().filter(RiskDataAccessLog::getIsAnomaly).count();
            long highRiskCount = logs.stream().filter(l -> "high".equals(l.getRiskLevel()) || "critical".equals(l.getRiskLevel())).count();
            
            long uniqueUsers = logs.stream().map(RiskDataAccessLog::getUserId).distinct().count();
            
            long days = Math.max(ChronoUnit.DAYS.between(startTime, endTime), 1);
            BigDecimal averageDailyAccess = new BigDecimal(logs.size()).divide(new BigDecimal(days), 2, BigDecimal.ROUND_HALF_UP);
            
            return DataStatisticsDTO.builder()
                    .totalAccessCount((long) logs.size())
                    .totalUserCount(uniqueUsers)
                    .viewCount(viewCount)
                    .exportCount(exportCount)
                    .downloadCount(downloadCount)
                    .modifyCount(modifyCount)
                    .deleteCount(deleteCount)
                    .batchCount(batchCount)
                    .anomalyCount(anomalyCount)
                    .highRiskCount(highRiskCount)
                    .averageDailyAccess(averageDailyAccess)
                    .build();
                    
        } catch (Exception e) {
            log.error("统计数据访问数据失败", e);
            throw new BusinessException("统计数据访问数据失败：" + e.getMessage());
        }
    }

    @Override
    public List<Map<String, Object>> countAccessByUser(LocalDateTime startTime, LocalDateTime endTime, int limit) {
        log.debug("按用户统计访问次数");
        
        // TODO: 实现复杂 SQL 查询
        
        return List.of();
    }

    @Override
    public Map<String, Long> countByDataType(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按数据类型统计");
        
        LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskDataAccessLog::getAccessTime, startTime, endTime);
        
        List<RiskDataAccessLog> logs = list(wrapper);
        
        return logs.stream()
                .collect(Collectors.groupingBy(
                        RiskDataAccessLog::getDataType,
                        Collectors.counting()
                ));
    }

    @Override
    public Map<String, Long> countByAction(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按操作类型统计");
        
        LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskDataAccessLog::getAccessTime, startTime, endTime);
        
        List<RiskDataAccessLog> logs = list(wrapper);
        
        return logs.stream()
                .collect(Collectors.groupingBy(
                        RiskDataAccessLog::getAction,
                        Collectors.counting()
                ));
    }

    @Override
    public boolean detectBatchOperation(Integer userId, int threshold, int minutes) {
        log.debug("检测批量数据操作，userId: {}, threshold: {}, minutes: {}", userId, threshold, minutes);
        
        LocalDateTime startTime = LocalDateTime.now().minusMinutes(minutes);
        
        LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskDataAccessLog::getUserId, userId)
                .between(RiskDataAccessLog::getAccessTime, startTime, LocalDateTime.now());
        
        long count = count(wrapper);
        
        if (count > threshold) {
            log.warn("检测到批量数据操作，userId: {}, count: {}", userId, count);
            return true;
        }
        
        return false;
    }

    @Override
    public boolean detectOffHourAccess(Integer userId) {
        log.debug("检测非工作时间访问，userId: {}", userId);
        
        LocalTime now = LocalTime.now();
        LocalTime startTime = LocalTime.of(9, 0);
        LocalTime endTime = LocalTime.of(18, 0);
        
        boolean isOffHour = now.isBefore(startTime) || now.isAfter(endTime);
        
        if (isOffHour) {
            log.warn("检测到非工作时间访问，userId: {}, time: {}", userId, now);
        }
        
        return isOffHour;
    }

    @Override
    public String exportDataAccessLogs(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("导出数据访问日志");
        
        LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskDataAccessLog::getAccessTime, startTime, endTime);
        
        List<RiskDataAccessLog> logs = list(wrapper);
        StringBuilder csv = new StringBuilder();
        
        csv.append("ID，用户 ID，实体类型，实体 ID，操作类型，数据类型，数据条数，IP 地址，访问时间，风险等级，是否异常\n");
        
        for (RiskDataAccessLog log : logs) {
            csv.append(log.getId()).append(",")
                    .append(log.getUserId()).append(",")
                    .append(log.getEntityType()).append(",")
                    .append(log.getEntityId()).append(",")
                    .append(log.getAction()).append(",")
                    .append(log.getDataType()).append(",")
                    .append(log.getDataCount()).append(",")
                    .append(log.getIpAddress()).append(",")
                    .append(log.getAccessTime()).append(",")
                    .append(log.getRiskLevel()).append(",")
                    .append(log.getIsAnomaly()).append("\n");
        }
        
        return csv.toString();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int cleanupExpiredLogs(int retainDays) {
        try {
            log.info("清理过期日志，retainDays: {}", retainDays);
            
            LocalDateTime cutoffDate = LocalDateTime.now().minusDays(retainDays);
            
            LambdaQueryWrapper<RiskDataAccessLog> wrapper = new LambdaQueryWrapper<>();
            wrapper.lt(RiskDataAccessLog::getAccessTime, cutoffDate);
            
            long count = count(wrapper);
            boolean success = remove(wrapper);
            
            if (success) {
                log.info("清理过期日志完成，清理：{} 条", count);
                return (int) count;
            } else {
                return 0;
            }
            
        } catch (Exception e) {
            log.error("清理过期日志失败", e);
            throw new BusinessException("清理过期日志失败：" + e.getMessage());
        }
    }
}
