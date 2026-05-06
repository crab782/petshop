package com.petshop.service.impl.risk;

import com.petshop.entity.risk.RiskModel;
import com.petshop.service.impl.risk.RiskModelServiceImpl;


import com.petshop.dto.request.RiskRuleRequest;
import com.petshop.service.risk.RiskModelService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RiskModelServiceImpl implements RiskModelService {

    @Override
    public RiskModel create(RiskModel model) {
        return null;
    }

    @Override
    public RiskModel update(RiskModel model) {
        return null;
    }

    @Override
    public void delete(Long id) {
        // TODO: implement
    }

    @Override
    public RiskModel getById(Long id) {
        return null;
    }

    @Override
    public PageResult<RiskModel> getPage(RiskRuleRequest request) {
        return null;
    }

    @Override
    public List<RiskModel> getAll() {
        return List.of();
    }

    @Override
    public void trainModel(Long id) {
        // TODO: implement
    }

    @Override
    public void deployModel(Long id) {
        // TODO: implement
    }

    @Override
    public void evaluateModel(Long id) {
        // TODO: implement
    }
}
