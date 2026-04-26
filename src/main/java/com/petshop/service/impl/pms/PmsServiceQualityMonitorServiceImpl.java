package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsServiceQualityMonitor;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceQualityMonitorMapper;
import com.petshop.service.pms.PmsServiceQualityMonitorService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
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
        if (qualityMonitor.getProfessionalLevel() != null) {
            existMonitor.setProfessionalLevel(qualityMonitor.getProfessionalLevel());
        }
        if (qualityMonitor.getEnvironmentRating() != null) {
            existMonitor.setEnvironmentRating(qualityMonitor.getEnvironmentRating());
        }
        if (qualityMonitor.getCompletionRate() != null) {
            existMonitor.setCompletionRate(qualityMonitor.getCompletionRate());
        }
        if (qualityMonitor.getCustomerSatisfaction() != null) {
            existMonitor.setCustomerSatisfaction(qualityMonitor.getCustomerSatisfaction());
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
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId)
               .ge(PmsServiceQualityMonitor::getMonitorDate, startDate)
               .le(PmsServiceQualityMonitor::getMonitorDate, endDate)
               .orderByAsc(PmsServiceQualityMonitor::getMonitorDate);
        
        List<PmsServiceQualityMonitor> monitors = qualityMonitorMapper.selectList(wrapper);
        
        Map<String, List<PmsServiceQualityMonitor>> grouped;
        if ("day".equals(dimension)) {
            grouped = monitors.stream()
                .collect(Collectors.groupingBy(m -> m.getMonitorDate().toLocalDate().toString()));
        } else if ("week".equals(dimension)) {
            grouped = monitors.stream()
                .collect(Collectors.groupingBy(m -> getWeekOfYear(m.getMonitorDate())));
        } else {
            grouped = monitors.stream()
                .collect(Collectors.groupingBy(m -> m.getMonitorDate().getMonthValue() + "月"));
        }
        
        List<Map<String, Object>> trend = new ArrayList<>();
        for (Map.Entry<String, List<PmsServiceQualityMonitor>> entry : grouped.entrySet()) {
            Map<String, Object> data = new HashMap<>();
            data.put("period", entry.getKey());
            
            List<PmsServiceQualityMonitor> list = entry.getValue();
            data.put("avgQualityScore", list.stream()
                .mapToDouble(m -> m.getQualityScore() != null ? m.getQualityScore() : 0)
                .average()
                .orElse(0.0));
            data.put("avgSatisfaction", list.stream()
                .mapToDouble(m -> m.getCustomerSatisfaction() != null ? m.getCustomerSatisfaction() : 0)
                .average()
                .orElse(0.0));
            data.put("count", list.size());
            
            trend.add(data);
        }
        
        return trend;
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
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId)
               .ge(PmsServiceQualityMonitor::getMonitorDate, startDate)
               .le(PmsServiceQualityMonitor::getMonitorDate, endDate);
        
        List<PmsServiceQualityMonitor> monitors = qualityMonitorMapper.selectList(wrapper);
        
        if (monitors.isEmpty()) {
            return new HashMap<>();
        }
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCount", monitors.size());
        stats.put("avgQualityScore", monitors.stream()
            .mapToDouble(m -> m.getQualityScore() != null ? m.getQualityScore() : 0)
            .average()
            .orElse(0.0));
        stats.put("avgSatisfaction", monitors.stream()
            .mapToDouble(m -> m.getCustomerSatisfaction() != null ? m.getCustomerSatisfaction() : 0)
            .average()
            .orElse(0.0));
        stats.put("avgCompletionRate", monitors.stream()
            .mapToDouble(m -> m.getCompletionRate() != null ? m.getCompletionRate() : 0)
            .average()
            .orElse(0.0));
        
        return stats;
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

    private String getWeekOfYear(LocalDateTime date) {
        int year = date.getYear();
        int week = date.get(java.time.temporal.WeekFields.of(java.util.Locale.CHINA).getWeekOfWeekBasedYear());
        return year + "年W" + week;
    }
}
