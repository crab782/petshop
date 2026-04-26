package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmMemberLevel;

import java.util.List;
import java.util.Map;

public interface CrmMemberLevelService {
    
    Page<CrmMemberLevel> getLevels(int page, int size, String keyword, String status);
    
    CrmMemberLevel getLevelById(Integer id);
    
    CrmMemberLevel createLevel(CrmMemberLevel level);
    
    CrmMemberLevel updateLevel(Integer id, CrmMemberLevel level);
    
    void deleteLevel(Integer id);
    
    List<CrmMemberLevel> getAllActiveLevels();
    
    CrmMemberLevel getLevelByCode(String levelCode);
    
    void batchDeleteLevels(List<Integer> ids);
    
    CrmMemberLevel enableLevel(Integer id);
    
    CrmMemberLevel disableLevel(Integer id);
    
    Map<String, Object> getLevelStatistics();
}
