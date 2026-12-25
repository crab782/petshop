package com.petshop.service.risk.impl;

import com.petshop.service.risk.RiskModelService;

import com.petshop.dto.risk.RiskRuleRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskModel;
import com.petshop.entity.risk.RiskRule;
import java.util.List;
import org.springframework.stereotype.Service;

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
        // TODO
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
        // TODO
    }

    @Override
    public void deployModel(Long id) {
        // TODO
    }

    @Override
    public void evaluateModel(Long id) {
        // TODO
    }

}