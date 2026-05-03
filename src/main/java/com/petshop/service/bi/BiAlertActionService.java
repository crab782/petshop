package com.petshop.service.bi;

import com.petshop.entity.bi.BiAlertAction;

import java.math.BigDecimal;
import java.util.List;

public interface BiAlertActionService {

    BiAlertAction executeAction(Long alertId, String actionType, String target, Long targetId);

    void demoteMerchant(Long merchantId, BigDecimal demoteRate);

    void freezeMerchant(Long merchantId, String reason);

    void removeProduct(Long productId);

    void confirmAction(Long actionId, String confirmedBy);

    void undoAction(Long actionId, String reason);

    List<BiAlertAction> getAllActions();

    BiAlertAction getActionById(Long id);
}
