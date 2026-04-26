package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsServiceQualityMonitor;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceQualityMonitorMapper;
import com.petshop.service.pms.PmsServiceQualityMonitorService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 服务质量监控服务实现类
 */
@Slf4j
@Service
public class PmsServiceQualityMonitorServiceImpl implements PmsServiceQualityMonitorService {

    @Resource
    private PmsServiceQualityMonitorMapper qualityMonitorMapper;

    @Override
    public Page<PmsServiceQualityMonitor> listQualityData(Integer merchantId, LocalDateTime startDate, 
                                                           LocalDateTime endDate, Pageable pageable) {
        Page<PmsServiceQualityMonitor> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId);
        }
        if (startDate != null) {
            wrapper.ge(PmsServiceQualityMonitor::getMonitorDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsServiceQualityMonitor::getMonitorDate, endDate);
        }
        wrapper.orderByDesc(PmsServiceQualityMonitor::getMonitorDate);
        
        return qualityMonitorMapper.selectPage(page, wrapper);
    }

    @Override
    public PmsServiceQualityMonitor getById(Integer id) {
        PmsServiceQualityMonitor monitor = qualityMonitorMapper.selectById(id);
        if (monitor == null) {
            throw new ResourceNotFoundException("质量监控数据不存在");
        }
        return monitor;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceQualityMonitor create(PmsServiceQualityMonitor qualityMonitor) {
        qualityMonitor.setCreatedAt(LocalDateTime.now());
        qualityMonitorMapper.insert(qualityMonitor);
        log.info("创建质量监控记录，merchantId: {}, qualityScore: {}", 
                qualityMonitor.getMerchantId(), qualityMonitor.getQualityScore());
        return qualityMonitor;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceQualityMonitor update(PmsServiceQualityMonitor qualityMonitor) {
        PmsServiceQualityMonitor existMonitor = getById(qualityMonitor.getId());
        
        if (qualityMonitor.getQualityScore() != null) {
            existMonitor.setQualityScore(qualityMonitor.getQualityScore());
        }
        if (qualityMonitor.getServiceAttitude() != null) {
            existMonitor.setServiceAttitude(qualityMonitor.getServiceAttitude());
        }
        if (qualityMonitor.getEnvironmentScore() != null) {
            existMonitor.setEnvironmentScore(qualityMonitor.getEnvironmentScore());
        }
        if (qualityMonitor.getTechnicalLevel() != null) {
            existMonitor.setTechnicalLevel(qualityMonitor.getTechnicalLevel());
        }
        if (qualityMonitor.getProblemCount() != null) {
            existMonitor.setProblemCount(qualityMonitor.getProblemCount());
        }
        if (qualityMonitor.getComplaintCount() != null) {
            existMonitor.setComplaintCount(qualityMonitor.getComplaintCount());
        }
        
        existMonitor.setUpdatedAt(LocalDateTime.now());
        qualityMonitorMapper.updateById(existMonitor);
        log.info("更新质量监控记录，monitorId: {}", qualityMonitor.getId());
        return existMonitor;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        PmsServiceQualityMonitor monitor = getById(id);
        qualityMonitorMapper.deleteById(id);
        log.info("删除质量监控记录，monitorId: {}", id);
    }

    @Override
    public List<Map<String, Object>> getQualityTrend(Integer merchantId, LocalDateTime startDate, 
                                                      LocalDateTime endDate, String dimension) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId);
        
        if (startDate != null) {
            wrapper.ge(PmsServiceQualityMonitor::getMonitorDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsServiceQualityMonitor::getMonitorDate, endDate);
        }
        wrapper.orderByAsc(PmsServiceQualityMonitor::getMonitorDate);
        
        List<PmsServiceQualityMonitor> monitors = qualityMonitorMapper.selectList(wrapper);
        
        Map<String, List<PmsServiceQualityMonitor>> grouped = monitors.stream()
            .collect(Collectors.groupingBy(m -> {
                LocalDate date = m.getMonitorDate().toLocalDate();
                if ("week".equals(dimension)) {
                    return date.getYear() + "-W" + date.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR);
                } else if ("month".equals(dimension)) {
                    return date.getYear() + "-" + String.format("%02d", date.getMonthValue());
                } else {
                    return date.toString();
                }
            }));
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, List<PmsServiceQualityMonitor>> entry : grouped.entrySet()) {
            Map<String, Object> item = new HashMap<>();
            item.put("period", entry.getKey());
            
            List<PmsServiceQualityMonitor> list = entry.getValue();
            item.put("avgQualityScore", list.stream()
                .mapToDouble(m -> m.getQualityScore() != null ? m.getQualityScore().doubleValue() : 0)
                .average()
                .orElse(0));
            item.put("avgServiceAttitude", list.stream()
                .mapToDouble(m -> m.getServiceAttitude() != null ? m.getServiceAttitude().doubleValue() : 0)
                .average()
                .orElse(0));
            item.put("avgTechnicalLevel", list.stream()
                .mapToDouble(m -> m.getTechnicalLevel() != null ? m.getTechnicalLevel().doubleValue() : 0)
                .average()
                .orElse(0));
            item.put("totalProblemCount", list.stream()
                .mapToInt(m -> m.getProblemCount() != null ? m.getProblemCount() : 0)
                .sum());
            item.put("totalComplaintCount", list.stream()
                .mapToInt(m -> m.getComplaintCount() != null ? m.getComplaintCount() : 0)
                .sum());
            item.put("recordCount", list.size());
            
            result.add(item);
        }
        
        return result;
    }

    @Override
    public List<PmsServiceQualityMonitor> getQualityWarnings(Integer merchantId, Double threshold) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId)
               .lt(PmsServiceQualityMonitor::getQualityScore, threshold)
               .orderByDesc(PmsServiceQualityMonitor::getMonitorDate);
        return qualityMonitorMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getQualityStats(Integer merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId);
        
        if (startDate != null) {
            wrapper.ge(PmsServiceQualityMonitor::getMonitorDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsServiceQualityMonitor::getMonitorDate, endDate);
        }
        
        List<PmsServiceQualityMonitor> monitors = qualityMonitorMapper.selectList(wrapper);
        
        if (monitors.isEmpty()) {
            Map<String, Object> result = new HashMap<>();
            result.put("avgQualityScore", 0);
            result.put("avgServiceAttitude", 0);
            result.put("avgEnvironmentScore", 0);
            result.put("avgTechnicalLevel", 0);
            result.put("totalProblemCount", 0);
            result.put("totalComplaintCount", 0);
            result.put("recordCount", 0);
            return result;
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("avgQualityScore", monitors.stream()
            .mapToDouble(m -> m.getQualityScore() != null ? m.getQualityScore().doubleValue() : 0)
            .average()
            .orElse(0));
        result.put("avgServiceAttitude", monitors.stream()
            .mapToDouble(m -> m.getServiceAttitude() != null ? m.getServiceAttitude().doubleValue() : 0)
            .average()
            .orElse(0));
        result.put("avgEnvironmentScore", monitors.stream()
            .mapToDouble(m -> m.getEnvironmentScore() != null ? m.getEnvironmentScore().doubleValue() : 0)
            .average()
            .orElse(0));
        result.put("avgTechnicalLevel", monitors.stream()
            .mapToDouble(m -> m.getTechnicalLevel() != null ? m.getTechnicalLevel().doubleValue() : 0)
            .average()
            .orElse(0));
        result.put("totalProblemCount", monitors.stream()
            .mapToInt(m -> m.getProblemCount() != null ? m.getProblemCount() : 0)
            .sum());
        result.put("totalComplaintCount", monitors.stream()
            .mapToInt(m -> m.getComplaintCount() != null ? m.getComplaintCount() : 0)
            .sum());
        result.put("recordCount", monitors.size());
        
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchCreate(List<PmsServiceQualityMonitor> qualityMonitors) {
        for (PmsServiceQualityMonitor monitor : qualityMonitors) {
            monitor.setCreatedAt(LocalDateTime.now());
            qualityMonitorMapper.insert(monitor);
        }
        log.info("批量创建质量监控记录，count: {}", qualityMonitors.size());
    }
}
