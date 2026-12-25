package com.petshop.service.impl;

import com.petshop.service.PetIdentityService;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.PetIdentity;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class PetIdentityServiceImpl extends ServiceImpl<BaseMapper<PetIdentity>, PetIdentity> implements PetIdentityService {

    public PetIdentityServiceImpl() { super(); }

    @Override
    public PetIdentity create(PetIdentity petIdentity) {
        return null;
    }

    @Override
    public PetIdentity findById(Integer id) {
        return null;
    }

    @Override
    public List<PetIdentity> findByUserId(Integer userId) {
        return List.of();
    }

    @Override
    public Map<String, Object> search(Integer userId, String name, String type,
                               String healthStatus, Boolean isLost,
                               int pageNum, int pageSize) {
        return Map.of();
    }

    @Override
    public PetIdentity update(PetIdentity petIdentity) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO
    }

    @Override
    public Map<String, Object> generateArchive(Integer petId) {
        return Map.of();
    }

    @Override
    public boolean registerLost(Integer petId, java.time.LocalDateTime lostTime,
                         String lostLocation, String description) {
        return false;
    }

    @Override
    public boolean markFound(Integer petId) {
        return false;
    }

}