package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.pms.QualityMonitorDTO;
import com.petshop.entity.pms.PmsServiceQualityMonitor;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceQualityMonitorMapper;
import com.petshop.service.pms.PmsServiceQualityMonitorService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 服务质量监控服务实现类
 */
@Slf4j
@Service
public class PmsServiceQualityMonitorServiceImpl extends ServiceImpl<PmsServiceQualityMonitorMapper, PmsServiceQualityMonitor> implements PmsServiceQualityMonitorService {

    @Resource
    private PmsServiceQualityMonitorMapper qualityMonitorMapper;

    @Override
    public Page<PmsServiceQualityMonitor> listMonitors(Integer merchantId, Integer serviceId, LocalDate startDate, LocalDate endDate, Pageable pageable) {
        Page<PmsServiceQualityMonitor> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());

        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId);
        }
        if (serviceId != null) {
            wrapper.eq(PmsServiceQualityMonitor::getServiceId, serviceId);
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
    public PmsServiceQualityMonitor createOrUpdate(Integer merchantId, Integer serviceId, LocalDate monitorDate) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId)
               .eq(PmsServiceQualityMonitor::getServiceId, serviceId)
               .eq(PmsServiceQualityMonitor::getMonitorDate, monitorDate);

        PmsServiceQualityMonitor existMonitor = qualityMonitorMapper.selectOne(wrapper);

        if (existMonitor != null) {
            existMonitor.setUpdatedAt(LocalDateTime.now());
            qualityMonitorMapper.updateById(existMonitor);
            log.info("更新质量监控记录，merchantId: {}, serviceId: {}, monitorDate: {}", merchantId, serviceId, monitorDate);
            return existMonitor;
        } else {
            PmsServiceQualityMonitor newMonitor = new PmsServiceQualityMonitor();
            newMonitor.setMerchantId(merchantId);
            newMonitor.setServiceId(serviceId);
            newMonitor.setMonitorDate(monitorDate);
            newMonitor.setTotalOrders(0);
            newMonitor.setComplaintCount(0);
            newMonitor.setCreatedAt(LocalDateTime.now());
            qualityMonitorMapper.insert(newMonitor);
            log.info("创建质量监控记录，merchantId: {}, serviceId: {}, monitorDate: {}", merchantId, serviceId, monitorDate);
            return newMonitor;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchCreate(List<PmsServiceQualityMonitor> monitors) {
        for (PmsServiceQualityMonitor monitor : monitors) {
            monitor.setCreatedAt(LocalDateTime.now());
            qualityMonitorMapper.insert(monitor);
        }
        log.info("批量创建质量监控记录，count: {}", monitors.size());
    }

    @Override
    public QualityMonitorDTO getQualityOverview(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId);
        if (startDate != null) {
            wrapper.ge(PmsServiceQualityMonitor::getMonitorDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsServiceQualityMonitor::getMonitorDate, endDate);
        }

        List<PmsServiceQualityMonitor> monitors = qualityMonitorMapper.selectList(wrapper);

        QualityMonitorDTO dto = new QualityMonitorDTO();
        dto.setMerchantId(merchantId);
        dto.setTotalRecords(monitors.size());

        if (!monitors.isEmpty()) {
            double avgRating = monitors.stream()
                .mapToDouble(m -> m.getAvgRating() != null ? m.getAvgRating().doubleValue() : 0)
                .average().orElse(0.0);
            dto.setAvgRating(BigDecimal.valueOf(avgRating).setScale(2, java.math.RoundingMode.HALF_UP));

            double avgCompletion = monitors.stream()
                .mapToDouble(m -> m.getCompletionRate() != null ? m.getCompletionRate().doubleValue() : 0)
                .average().orElse(0.0);
            dto.setAvgCompletionRate(BigDecimal.valueOf(avgCompletion).setScale(2, java.math.RoundingMode.HALF_UP));

            int totalComplaints = monitors.stream()
                .mapToInt(m -> m.getComplaintCount() != null ? m.getComplaintCount() : 0)
                .sum();
            dto.setTotalComplaints(totalComplaints);

            int totalOrders = monitors.stream()
                .mapToInt(m -> m.getTotalOrders() != null ? m.getTotalOrders() : 0)
                .sum();
            dto.setTotalOrders(totalOrders);
        }

        return dto;
    }

    @Override
    public Map<LocalDate, Double> getQualityTrend(Integer merchantId, LocalDate startDate, LocalDate endDate) {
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

        Map<LocalDate, Double> trendMap = new LinkedHashMap<>();
        for (PmsServiceQualityMonitor monitor : monitors) {
            double rating = monitor.getAvgRating() != null ? monitor.getAvgRating().doubleValue() : 0.0;
            trendMap.put(monitor.getMonitorDate(), rating);
        }
        return trendMap;
    }

    @Override
    public Map<Integer, Double> getMerchantRanking(LocalDate startDate, LocalDate endDate, int limit) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(PmsServiceQualityMonitor::getMonitorDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsServiceQualityMonitor::getMonitorDate, endDate);
        }

        List<PmsServiceQualityMonitor> monitors = qualityMonitorMapper.selectList(wrapper);

        Map<Integer, List<PmsServiceQualityMonitor>> grouped = monitors.stream()
            .collect(java.util.stream.Collectors.groupingBy(PmsServiceQualityMonitor::getMerchantId));

        Map<Integer, Double> ranking = new HashMap<>();
        for (Map.Entry<Integer, List<PmsServiceQualityMonitor>> entry : grouped.entrySet()) {
            double avgRating = entry.getValue().stream()
                .mapToDouble(m -> m.getAvgRating() != null ? m.getAvgRating().doubleValue() : 0)
                .average().orElse(0.0);
            ranking.put(entry.getKey(), BigDecimal.valueOf(avgRating).setScale(2, java.math.RoundingMode.HALF_UP).doubleValue());
        }

        return ranking.entrySet().stream()
            .sorted(Map.Entry.<Integer, Double>comparingByValue().reversed())
            .limit(limit)
            .collect(java.util.stream.Collectors.toMap(
                Map.Entry::getKey, Map.Entry::getValue, (e1, e2) -> e1, LinkedHashMap::new));
    }

    @Override
    public Double calculateAverageRating(Integer merchantId, LocalDate startDate, LocalDate endDate) {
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
            return 0.0;
        }

        return monitors.stream()
            .mapToDouble(m -> m.getAvgRating() != null ? m.getAvgRating().doubleValue() : 0)
            .average().orElse(0.0);
    }

    @Override
    public Double calculateCompletionRate(Integer merchantId, LocalDate startDate, LocalDate endDate) {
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
            return 0.0;
        }

        return monitors.stream()
            .mapToDouble(m -> m.getCompletionRate() != null ? m.getCompletionRate().doubleValue() : 0)
            .average().orElse(0.0);
    }

    @Override
    public Integer countComplaints(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId);
        if (startDate != null) {
            wrapper.ge(PmsServiceQualityMonitor::getMonitorDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(PmsServiceQualityMonitor::getMonitorDate, endDate);
        }

        List<PmsServiceQualityMonitor> monitors = qualityMonitorMapper.selectList(wrapper);

        return monitors.stream()
            .mapToInt(m -> m.getComplaintCount() != null ? m.getComplaintCount() : 0)
            .sum();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateDailyMonitor(Integer merchantId, LocalDate date) {
        LambdaQueryWrapper<PmsServiceQualityMonitor> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityMonitor::getMerchantId, merchantId)
               .eq(PmsServiceQualityMonitor::getMonitorDate, date);

        PmsServiceQualityMonitor exist = qualityMonitorMapper.selectOne(wrapper);
        if (exist == null) {
            PmsServiceQualityMonitor monitor = new PmsServiceQualityMonitor();
            monitor.setMerchantId(merchantId);
            monitor.setMonitorDate(date);
            monitor.setTotalOrders(0);
            monitor.setComplaintCount(0);
            monitor.setCreatedAt(LocalDateTime.now());
            qualityMonitorMapper.insert(monitor);
            log.info("生成每日监控数据，merchantId: {}, date: {}", merchantId, date);
        }
    }
}
