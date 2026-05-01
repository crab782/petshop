package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.PetIdentity;
import com.petshop.entity.PetImmunity;
import com.petshop.mapper.PetImmunityMapper;
import com.petshop.service.PetIdentityService;
import com.petshop.service.PetImmunityService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

/**
 * 宠物免疫服务实现类
 * 实现宠物免疫记录的管理、到期计算等业务逻辑
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Service
public class PetImmunityServiceImpl extends ServiceImpl<PetImmunityMapper, PetImmunity> implements PetImmunityService {

    @Autowired
    private PetIdentityService petIdentityService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PetImmunity addImmunityRecord(PetImmunity petImmunity) {
        // 验证必填字段
        if (petImmunity.getPetId() == null) {
            throw new IllegalArgumentException("宠物 ID 不能为空");
        }
        if (!StringUtils.hasText(petImmunity.getVaccineName())) {
            throw new IllegalArgumentException("疫苗名称不能为空");
        }
        if (petImmunity.getImmunityDate() == null) {
            throw new IllegalArgumentException("接种日期不能为空");
        }

        // 验证宠物是否存在
        PetIdentity petIdentity = petIdentityService.getById(petImmunity.getPetId());
        if (petIdentity == null) {
            throw new IllegalArgumentException("宠物不存在");
        }

        // 计算下次接种日期
        if (petImmunity.getValidityPeriod() != null && petImmunity.getValidityPeriod() > 0) {
            LocalDateTime nextDate = petImmunity.getImmunityDate().plusMonths(petImmunity.getValidityPeriod());
            petImmunity.setNextImmunityDate(nextDate);
        }

        // 设置默认值
        if (petImmunity.getIsValid() == null) {
            petImmunity.setIsValid(true);
        }
        if (petImmunity.getCreatedAt() == null) {
            petImmunity.setCreatedAt(LocalDateTime.now());
        }

        // 保存免疫记录
        baseMapper.insert(petImmunity);
        return petImmunity;
    }

    @Override
    public List<PetImmunity> getImmunityByPetId(Integer petId) {
        if (petId == null) {
            return List.of();
        }
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .orderByDesc(PetImmunity::getImmunityDate);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<PetImmunity> getNextImmunityDue(Integer petId) {
        if (petId == null) {
            return List.of();
        }
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .eq(PetImmunity::getIsValid, true)
                .isNotNull(PetImmunity::getNextImmunityDate)
                .ge(PetImmunity::getNextImmunityDate, LocalDateTime.now())
                .orderByAsc(PetImmunity::getNextImmunityDate);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<PetImmunity> getExpiredImmunity(Integer petId) {
        if (petId == null) {
            return List.of();
        }
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .eq(PetImmunity::getIsValid, true)
                .isNotNull(PetImmunity::getNextImmunityDate)
                .lt(PetImmunity::getNextImmunityDate, LocalDateTime.now())
                .orderByDesc(PetImmunity::getNextImmunityDate);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public PetImmunity findById(Integer id) {
        if (id == null) {
            return null;
        }
        return baseMapper.selectById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markInvalid(Integer id) {
        if (id == null) {
            throw new IllegalArgumentException("免疫记录 ID 不能为空");
        }

        PetImmunity petImmunity = baseMapper.selectById(id);
        if (petImmunity == null) {
            throw new RuntimeException("免疫记录不存在");
        }

        petImmunity.setIsValid(false);
        return baseMapper.updateById(petImmunity) > 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        if (id == null) {
            throw new IllegalArgumentException("免疫记录 ID 不能为空");
        }
        baseMapper.deleteById(id);
    }

    @Override
    public Map<String, Object> getImmunityStats(Integer petId) {
        if (petId == null) {
            throw new IllegalArgumentException("宠物 ID 不能为空");
        }

        List<PetImmunity> allImmunity = getImmunityByPetId(petId);
        
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("petId", petId);
        stats.put("totalCount", allImmunity.size());
        
        long validCount = allImmunity.stream()
                .filter(immunity -> Boolean.TRUE.equals(immunity.getIsValid()))
                .count();
        stats.put("validCount", validCount);
        stats.put("invalidCount", allImmunity.size() - validCount);
        
        long expiredCount = allImmunity.stream()
                .filter(immunity -> Boolean.TRUE.equals(immunity.getIsValid()))
                .filter(immunity -> immunity.getNextImmunityDate() != null 
                        && immunity.getNextImmunityDate().isBefore(LocalDateTime.now()))
                .count();
        stats.put("expiredCount", expiredCount);
        
        return stats;
    }

    public LocalDateTime getNextImmunityDueDate(Integer petId) {
        if (petId == null) {
            return null;
        }
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .eq(PetImmunity::getIsValid, true)
                .isNotNull(PetImmunity::getNextImmunityDate)
                .ge(PetImmunity::getNextImmunityDate, LocalDateTime.now())
                .orderByAsc(PetImmunity::getNextImmunityDate)
                .last("LIMIT 1");
        PetImmunity immunity = baseMapper.selectOne(wrapper);
        return immunity != null ? immunity.getNextImmunityDate() : null;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PetImmunity updateImmunityRecord(PetImmunity petImmunity) {
        if (petImmunity.getId() == null) {
            throw new IllegalArgumentException("免疫记录 ID 不能为空");
        }

        // 检查免疫记录是否存在
        PetImmunity existing = baseMapper.selectById(petImmunity.getId());
        if (existing == null) {
            throw new RuntimeException("免疫记录不存在");
        }

        // 更新字段
        if (StringUtils.hasText(petImmunity.getVaccineName())) {
            existing.setVaccineName(petImmunity.getVaccineName());
        }
        if (StringUtils.hasText(petImmunity.getVaccineBatch())) {
            existing.setVaccineBatch(petImmunity.getVaccineBatch());
        }
        if (petImmunity.getImmunityDate() != null) {
            existing.setImmunityDate(petImmunity.getImmunityDate());
            // 重新计算下次接种日期
            if (existing.getValidityPeriod() != null && existing.getValidityPeriod() > 0) {
                LocalDateTime nextDate = petImmunity.getImmunityDate().plusMonths(existing.getValidityPeriod());
                existing.setNextImmunityDate(nextDate);
            }
        }
        if (petImmunity.getValidityPeriod() != null) {
            existing.setValidityPeriod(petImmunity.getValidityPeriod());
            // 重新计算下次接种日期
            if (existing.getImmunityDate() != null) {
                LocalDateTime nextDate = existing.getImmunityDate().plusMonths(petImmunity.getValidityPeriod());
                existing.setNextImmunityDate(nextDate);
            }
        }
        if (petImmunity.getVeterinaryId() != null) {
            existing.setVeterinaryId(petImmunity.getVeterinaryId());
        }
        if (StringUtils.hasText(petImmunity.getImmunityCertificate())) {
            existing.setImmunityCertificate(petImmunity.getImmunityCertificate());
        }
        if (petImmunity.getIsValid() != null) {
            existing.setIsValid(petImmunity.getIsValid());
        }

        baseMapper.updateById(existing);
        return existing;
    }

    public List<PetImmunity> getExpiringImmunity(int days) {
        if (days <= 0) {
            throw new IllegalArgumentException("天数必须大于 0");
        }
        LocalDateTime deadline = LocalDateTime.now().plusDays(days);
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getIsValid, true)
                .isNotNull(PetImmunity::getNextImmunityDate)
                .between(PetImmunity::getNextImmunityDate, LocalDateTime.now(), deadline)
                .orderByAsc(PetImmunity::getNextImmunityDate);
        return baseMapper.selectList(wrapper);
    }

    public int getValidImmunityCount(Integer petId) {
        if (petId == null) {
            return 0;
        }
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PetImmunity::getPetId, petId)
                .eq(PetImmunity::getIsValid, true);
        return Math.toIntExact(baseMapper.selectCount(wrapper));
    }

    @Transactional(rollbackFor = Exception.class)
    public PetImmunity invalidateImmunity(Integer id) {
        if (id == null) {
            throw new IllegalArgumentException("免疫记录 ID 不能为空");
        }

        PetImmunity petImmunity = baseMapper.selectById(id);
        if (petImmunity == null) {
            throw new RuntimeException("免疫记录不存在");
        }

        if (Boolean.FALSE.equals(petImmunity.getIsValid())) {
            throw new RuntimeException("免疫记录已为无效状态");
        }

        petImmunity.setIsValid(false);
        baseMapper.updateById(petImmunity);
        return petImmunity;
    }

    public Page<PetImmunity> pageList(int page, int size, Integer petId, Boolean isValid) {
        Page<PetImmunity> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<PetImmunity> wrapper = new LambdaQueryWrapper<>();

        if (petId != null) {
            wrapper.eq(PetImmunity::getPetId, petId);
        }
        if (isValid != null) {
            wrapper.eq(PetImmunity::getIsValid, isValid);
        }

        wrapper.orderByDesc(PetImmunity::getImmunityDate);
        return baseMapper.selectPage(pageParam, wrapper);
    }

    public Map<String, Object> generateImmunityReport(Integer petId) {
        if (petId == null) {
            throw new IllegalArgumentException("宠物 ID 不能为空");
        }

        // 验证宠物是否存在
        PetIdentity petIdentity = petIdentityService.getById(petId);
        if (petIdentity == null) {
            throw new IllegalArgumentException("宠物不存在");
        }

        List<PetImmunity> allImmunity = getImmunityByPetId(petId);
        
        // 统计信息
        Map<String, Object> report = new LinkedHashMap<>();
        report.put("petId", petId);
        report.put("petName", petIdentity.getName());
        report.put("generatedTime", LocalDateTime.now());
        
        // 总接种次数
        report.put("totalImmunityCount", allImmunity.size());
        
        // 有效接种次数
        long validCount = allImmunity.stream()
                .filter(immunity -> Boolean.TRUE.equals(immunity.getIsValid()))
                .count();
        report.put("validImmunityCount", validCount);
        
        // 疫苗接种统计
        Map<String, Integer> vaccineStats = new HashMap<>();
        for (PetImmunity immunity : allImmunity) {
            String vaccineName = immunity.getVaccineName();
            vaccineStats.put(vaccineName, vaccineStats.getOrDefault(vaccineName, 0) + 1);
        }
        report.put("vaccineStatistics", vaccineStats);
        
        // 下次接种信息
        LocalDateTime nextDue = getNextImmunityDueDate(petId);
        if (nextDue != null) {
            report.put("nextImmunityDue", nextDue);
            long daysUntilDue = ChronoUnit.DAYS.between(LocalDateTime.now(), nextDue);
            if (daysUntilDue < 0) {
                report.put("overdueDays", Math.abs(daysUntilDue));
                report.put("status", "已逾期");
            } else if (daysUntilDue <= 30) {
                report.put("daysUntilDue", daysUntilDue);
                report.put("status", "即将到期");
            } else {
                report.put("daysUntilDue", daysUntilDue);
                report.put("status", "正常");
            }
        } else {
            report.put("nextImmunityDue", null);
            report.put("status", "无待接种记录");
        }
        
        // 最近接种记录
        if (!allImmunity.isEmpty()) {
            PetImmunity latest = allImmunity.get(0);
            Map<String, Object> latestRecord = new LinkedHashMap<>();
            latestRecord.put("vaccineName", latest.getVaccineName());
            latestRecord.put("immunityDate", latest.getImmunityDate());
            latestRecord.put("validityPeriod", latest.getValidityPeriod());
            report.put("latestImmunity", latestRecord);
        }

        return report;
    }
}
