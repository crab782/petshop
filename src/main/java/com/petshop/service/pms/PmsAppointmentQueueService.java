package com.petshop.service.pms;

import com.petshop.dto.pms.QueueInfoVO;

import java.util.List;

public interface PmsAppointmentQueueService {
    
    List<QueueInfoVO> getQueueList(Integer merchantId);
    
    QueueInfoVO getCurrentQueue(Integer merchantId);
    
    void callNext(Integer merchantId);
    
    void startService(Integer merchantId, Integer queueId);
    
    void completeService(Integer merchantId, Integer queueId);
    
    void skipQueue(Integer merchantId, Integer queueId, String reason);
}
