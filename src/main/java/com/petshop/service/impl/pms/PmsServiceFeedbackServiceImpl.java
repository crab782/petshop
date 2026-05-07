package com.petshop.service.impl.pms;

import com.petshop.service.impl.pms.PmsServiceFeedbackServiceImpl;


import com.petshop.dto.ServiceFeedbackRequest;
import com.petshop.entity.pms.PmsServiceFeedback;
import com.petshop.service.pms.PmsServiceFeedbackService;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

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
        return new Page<>();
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
        // TODO: implement
    }

    @Override
    public void detectAutoFeedback(String content, Integer merchantId) {
        // TODO: implement
    }
}
