package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsAppointmentQueueService;
import com.petshop.dto.pms.QueueInfoVO;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsAppointmentQueueServiceImpl implements PmsAppointmentQueueService {

    @Override
    public List<QueueInfoVO> getQueueList(Integer merchantId) {
        return List.of();
    }

    @Override
    public QueueInfoVO getCurrentQueue(Integer merchantId) {
        return null;
    }

    @Override
    public void callNext(Integer merchantId) {
        // TODO
    }

    @Override
    public void startService(Integer merchantId, Integer queueId) {
        // TODO
    }

    @Override
    public void completeService(Integer merchantId, Integer queueId) {
        // TODO
    }

    @Override
    public void skipQueue(Integer merchantId, Integer queueId, String reason) {
        // TODO
    }

}