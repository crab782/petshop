package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsServiceImprovement;
import com.petshop.service.impl.pms.PmsServiceImprovementServiceImpl;


import com.petshop.dto.ServiceImprovementRequest;
import com.petshop.dto.ServiceImprovementUpdateRequest;
import com.petshop.service.pms.PmsServiceImprovementService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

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
        return new Page<>();
    }

    @Override
    public List<PmsServiceImprovement> listBySource(String sourceType, Integer sourceId, Integer merchantId) {
        return List.of();
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO: implement
    }

    @Override
    public PmsServiceImprovement verifyEffect(Integer id, String effectEvaluation, Integer merchantId) {
        return null;
    }
}
