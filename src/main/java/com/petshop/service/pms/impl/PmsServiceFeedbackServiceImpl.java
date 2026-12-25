package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceFeedbackService;

import com.petshop.entity.pms.PmsServiceFeedback;
import com.petshop.dto.ServiceFeedbackRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsServiceFeedbackServiceImpl implements PmsServiceFeedbackService {

    @Override
    public PmsServiceFeedback create(Integer recordId, ServiceFeedbackRequest request, Integer merchantId, Integer userId) {
        return null;
    }

    @Override
    public PmsServiceFeedback getById(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public Page<PmsServiceFeedback> list(Integer merchantId, String feedbackType, String responseStatus, Pageable pageable) {
        return null;
    }

    @Override
    public List<PmsServiceFeedback> listByRecordId(Integer recordId, Integer merchantId) {
        return List.of();
    }

    @Override
    public PmsServiceFeedback respond(Integer id, String responseContent, Integer responderId, Integer merchantId) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

    @Override
    public void detectAutoFeedback(String content, Integer merchantId) {
        // TODO
    }

}