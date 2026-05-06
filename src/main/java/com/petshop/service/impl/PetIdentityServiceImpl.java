package com.petshop.service.impl;

import com.petshop.entity.PetIdentity;
import com.petshop.service.impl.PetIdentityServiceImpl;


import com.petshop.service.PetIdentityService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class PetIdentityServiceImpl implements PetIdentityService {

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
    public Map<String, Object> search(Integer userId, String name, String type, String healthStatus, Boolean isLost, int pageNum, int pageSize) {
        return Map.of();
    }

    @Override
    public PetIdentity update(PetIdentity petIdentity) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public Map<String, Object> generateArchive(Integer petId) {
        return Map.of();
    }

    @Override
    public boolean registerLost(Integer petId, java.time.LocalDateTime lostTime, String lostLocation, String description) {
        return false;
    }

    @Override
    public boolean markFound(Integer petId) {
        return false;
    }
}
