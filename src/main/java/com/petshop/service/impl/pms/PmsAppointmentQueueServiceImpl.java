package com.petshop.service.impl.pms;

import com.petshop.dto.pms.QueueInfoVO;
import com.petshop.service.impl.pms.PmsAppointmentQueueServiceImpl;


import com.petshop.service.pms.PmsAppointmentQueueService;


import org.springframework.stereotype.Service;
import java.util.List;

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
        // TODO: implement
    }

    @Override
    public void startService(Integer merchantId, Integer queueId) {
        // TODO: implement
    }

    @Override
    public void completeService(Integer merchantId, Integer queueId) {
        // TODO: implement
    }

    @Override
    public void skipQueue(Integer merchantId, Integer queueId, String reason) {
        // TODO: implement
    }
}
