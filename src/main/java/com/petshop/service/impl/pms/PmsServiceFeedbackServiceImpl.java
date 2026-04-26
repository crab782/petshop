package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ServiceFeedbackRequest;
import com.petshop.entity.pms.PmsServiceFeedback;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.NotFoundException;
import com.petshop.mapper.pms.PmsServiceFeedbackMapper;
import com.petshop.service.pms.PmsServiceFeedbackService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsServiceFeedbackServiceImpl implements PmsServiceFeedbackService {

    @Resource
    private PmsServiceFeedbackMapper feedbackMapper;

    @Override
    @Transactional
    public PmsServiceFeedback create(Integer recordId, ServiceFeedbackRequest request, Integer merchantId, Integer userId) {
        PmsServiceFeedback feedback = new PmsServiceFeedback();
        feedback.setMerchantId(merchantId);
        feedback.setRecordId(recordId);
        feedback.setUserId(userId);
        feedback.setFeedbackType(request.getFeedbackType());
        feedback.setContent(request.getContent());
        feedback.setPhotos(request.getPhotos());
        feedback.setContactInfo(request.getContactInfo());
        feedback.setResponseStatus("pending");
        
        feedbackMapper.insert(feedback);
        
        detectAutoFeedback(request.getContent(), merchantId);
        
        return feedback;
    }

    @Override
    public PmsServiceFeedback getById(Integer id, Integer merchantId) {
        PmsServiceFeedback feedback = feedbackMapper.selectById(id);
        if (feedback == null || !feedback.getMerchantId().equals(merchantId)) {
            throw new ResourceNotFoundException("反馈不存在");
        }
        return feedback;
    }

    @Override
    public Page<PmsServiceFeedback> list(Integer merchantId, String feedbackType, String responseStatus, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceFeedback> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, 
                pageable.getPageSize()
            );
        
        LambdaQueryWrapper<PmsServiceFeedback> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceFeedback::getMerchantId, merchantId);
        
        if (feedbackType != null) {
            wrapper.eq(PmsServiceFeedback::getFeedbackType, feedbackType);
        }
        
        if (responseStatus != null) {
            wrapper.eq(PmsServiceFeedback::getResponseStatus, responseStatus);
        }
        
        wrapper.orderByDesc(PmsServiceFeedback::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceFeedback> result = 
            feedbackMapper.selectPage(page, wrapper);
        
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<PmsServiceFeedback> listByRecordId(Integer recordId, Integer merchantId) {
        LambdaQueryWrapper<PmsServiceFeedback> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceFeedback::getRecordId, recordId)
               .eq(PmsServiceFeedback::getMerchantId, merchantId)
               .orderByDesc(PmsServiceFeedback::getCreatedAt);
        return feedbackMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public PmsServiceFeedback respond(Integer id, String responseContent, Integer responderId, Integer merchantId) {
        PmsServiceFeedback feedback = getById(id, merchantId);
        feedback.setResponseContent(responseContent);
        feedback.setResponderId(responderId);
        feedback.setResponseTime(LocalDateTime.now());
        feedback.setResponseStatus("processed");
        feedbackMapper.updateById(feedback);
        return feedback;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        PmsServiceFeedback feedback = getById(id, merchantId);
        feedbackMapper.deleteById(id);
    }

    @Override
    public void detectAutoFeedback(String content, Integer merchantId) {
        if (content != null && (content.contains("投诉") || content.contains("不满意") || content.contains("差"))) {
            log.warn("检测到负面反馈，商家 ID: {}, 内容：{}", merchantId, content);
        }
    }
}
