package com.petshop.service.impl.marketing;

import com.petshop.entity.marketing.MemberLevel;
import com.petshop.service.impl.marketing.MemberLevelServiceImpl;


import com.petshop.service.marketing.MemberLevelService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MemberLevelServiceImpl implements MemberLevelService {

    @Override
    public List<MemberLevel> findByStatus(String status) {
        return List.of();
    }

    @Override
    public List<MemberLevel> findAllOrderBySort() {
        return List.of();
    }

    @Override
    public MemberLevel findByLevelCode(String levelCode) {
        return null;
    }

    @Override
    public MemberLevel findByPoints(Integer points) {
        return null;
    }

    @Override
    public MemberLevel findByConsumption(java.math.BigDecimal consumption) {
        return null;
    }

    @Override
    public boolean createLevel(MemberLevel level) {
        return false;
    }

    @Override
    public boolean updateLevel(MemberLevel level) {
        return false;
    }

    @Override
    public boolean enableLevel(Integer levelId) {
        return false;
    }

    @Override
    public boolean disableLevel(Integer levelId) {
        return false;
    }

    @Override
    public boolean checkLevelCodeExists(String levelCode) {
        return false;
    }
}
