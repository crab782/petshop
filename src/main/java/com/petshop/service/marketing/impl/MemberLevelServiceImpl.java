package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.MemberLevel;
import com.petshop.mapper.marketing.MemberLevelMapper;
import com.petshop.service.marketing.MemberLevelService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class MemberLevelServiceImpl extends ServiceImpl<MemberLevelMapper, MemberLevel> implements MemberLevelService {
    
    @Override
    public List<MemberLevel> findByStatus(String status) {
        return lambdaQuery()
                .eq(MemberLevel::getStatus, status)
                .orderByAsc(MemberLevel::getSort)
                .list();
    }
    
    @Override
    public List<MemberLevel> findAllOrderBySort() {
        return lambdaQuery()
                .orderByAsc(MemberLevel::getSort)
                .list();
    }
    
    @Override
    public MemberLevel findByLevelCode(String levelCode) {
        return lambdaQuery()
                .eq(MemberLevel::getLevelCode, levelCode)
                .one();
    }
    
    @Override
    public MemberLevel findByPoints(Integer points) {
        return lambdaQuery()
                .eq(MemberLevel::getStatus, "enabled")
                .le(MemberLevel::getMinPoints, points)
                .orderByDesc(MemberLevel::getMinPoints)
                .last("LIMIT 1")
                .one();
    }
    
    @Override
    public MemberLevel findByConsumption(BigDecimal consumption) {
        return lambdaQuery()
                .eq(MemberLevel::getStatus, "enabled")
                .le(MemberLevel::getMinConsumption, consumption)
                .orderByDesc(MemberLevel::getMinConsumption)
                .last("LIMIT 1")
                .one();
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createLevel(MemberLevel level) {
        if (checkLevelCodeExists(level.getLevelCode())) {
            return false;
        }
        level.setStatus("enabled");
        return save(level);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateLevel(MemberLevel level) {
        MemberLevel existing = getById(level.getId());
        if (existing == null) {
            return false;
        }
        
        if (!existing.getLevelCode().equals(level.getLevelCode()) && 
            checkLevelCodeExists(level.getLevelCode())) {
            return false;
        }
        
        return updateById(level);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean enableLevel(Integer levelId) {
        MemberLevel level = getById(levelId);
        if (level == null) {
            return false;
        }
        
        level.setStatus("enabled");
        return updateById(level);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean disableLevel(Integer levelId) {
        MemberLevel level = getById(levelId);
        if (level == null) {
            return false;
        }
        
        level.setStatus("disabled");
        return updateById(level);
    }
    
    @Override
    public boolean checkLevelCodeExists(String levelCode) {
        return lambdaQuery()
                .eq(MemberLevel::getLevelCode, levelCode)
                .exists();
    }
}
