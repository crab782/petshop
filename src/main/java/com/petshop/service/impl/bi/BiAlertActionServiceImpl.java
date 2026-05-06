package com.petshop.service.impl.bi;

import com.petshop.entity.bi.BiAlertAction;
import com.petshop.service.bi.impl.BiAlertActionServiceImpl;


import com.petshop.service.bi.BiAlertActionService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.math.BigDecimal;

@Service
public class BiAlertActionServiceImpl implements BiAlertActionService {

    @Override
    public BiAlertAction executeAction(Long alertId, String actionType, String target, Long targetId) {
        return null;
    }

    @Override
    public void demoteMerchant(Long merchantId, BigDecimal demoteRate) {
        // TODO: implement
    }

    @Override
    public void freezeMerchant(Long merchantId, String reason) {
        // TODO: implement
    }

    @Override
    public void removeProduct(Long productId) {
        // TODO: implement
    }

    @Override
    public void confirmAction(Long actionId, String confirmedBy) {
        // TODO: implement
    }

    @Override
    public void undoAction(Long actionId, String reason) {
        // TODO: implement
    }

    @Override
    public List<BiAlertAction> getAllActions() {
        return List.of();
    }

    @Override
    public BiAlertAction getActionById(Long id) {
        return null;
    }
}
