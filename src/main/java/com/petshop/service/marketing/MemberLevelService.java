package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.MemberLevel;
import java.util.List;

public interface MemberLevelService extends IService<MemberLevel> {
    
    List<MemberLevel> findByStatus(String status);
    
    List<MemberLevel> findAllOrderBySort();
    
    MemberLevel findByLevelCode(String levelCode);
    
    MemberLevel findByPoints(Integer points);
    
    MemberLevel findByConsumption(java.math.BigDecimal consumption);
    
    boolean createLevel(MemberLevel level);
    
    boolean updateLevel(MemberLevel level);
    
    boolean enableLevel(Integer levelId);
    
    boolean disableLevel(Integer levelId);
    
    boolean checkLevelCodeExists(String levelCode);
}
