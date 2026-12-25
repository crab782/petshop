package com.petshop.service.crm.impl;

import com.petshop.service.crm.CrmMemberLevelService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.CrmMemberLevel;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CrmMemberLevelServiceImpl implements CrmMemberLevelService {

    @Override
    public Page<CrmMemberLevel> getLevels(int page, int size, String keyword, String status) {
        return null;
    }

    @Override
    public CrmMemberLevel getLevelById(Integer id) {
        return null;
    }

    @Override
    public CrmMemberLevel createLevel(CrmMemberLevel level) {
        return null;
    }

    @Override
    public CrmMemberLevel updateLevel(Integer id, CrmMemberLevel level) {
        return null;
    }

    @Override
    public void deleteLevel(Integer id) {
        // TODO
    }

    @Override
    public List<CrmMemberLevel> getAllActiveLevels() {
        return List.of();
    }

    @Override
    public CrmMemberLevel getLevelByCode(String levelCode) {
        return null;
    }

    @Override
    public void batchDeleteLevels(List<Integer> ids) {
        // TODO
    }

    @Override
    public CrmMemberLevel enableLevel(Integer id) {
        return null;
    }

    @Override
    public CrmMemberLevel disableLevel(Integer id) {
        return null;
    }

    @Override
    public Map<String, Object> getLevelStatistics() {
        return Map.of();
    }

}