package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceImprovementService;

import com.petshop.entity.pms.PmsServiceImprovement;
import com.petshop.dto.ServiceImprovementRequest;
import com.petshop.dto.ServiceImprovementUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsServiceImprovementServiceImpl implements PmsServiceImprovementService {

    @Override
    public PmsServiceImprovement create(ServiceImprovementRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServiceImprovement update(Integer id, ServiceImprovementUpdateRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServiceImprovement getById(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public Page<PmsServiceImprovement> list(Integer merchantId, String sourceType, String implementationStatus, Pageable pageable) {
        return null;
    }

    @Override
    public List<PmsServiceImprovement> listBySource(String sourceType, Integer sourceId, Integer merchantId) {
        return List.of();
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

    @Override
    public PmsServiceImprovement verifyEffect(Integer id, String effectEvaluation, Integer merchantId) {
        return null;
    }

}