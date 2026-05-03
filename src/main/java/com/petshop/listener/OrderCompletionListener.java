package com.petshop.listener;

import com.petshop.entity.CrmCustomer;
import com.petshop.entity.CrmMember;
import com.petshop.event.OrderCompletionEvent;
import com.petshop.event.PaymentSuccessEvent;
import com.petshop.service.CrmCustomerService;
import com.petshop.service.CrmMemberService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import jakarta.annotation.Resource;

@Slf4j
@Component
public class OrderCompletionListener {

    @Resource
    private CrmCustomerService crmCustomerService;

    @Resource
    private CrmMemberService crmMemberService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Async
    @Transactional
    public void handleOrderCompletion(OrderCompletionEvent event) {
        log.info("订单完成事件：orderId={}, userId={}, amount={}, orderType={}", 
                event.getOrderId(), event.getUserId(), event.getAmount(), event.getOrderType());
        
        try {
            syncCustomerData(event.getUserId(), event.getMerchantId(), event.getAmount(), event.getOrderType());
            
            updateMemberPoints(event.getUserId(), event.getAmount());
            
            log.info("订单完成事件处理成功：orderId={}", event.getOrderId());
        } catch (Exception e) {
            log.error("订单完成事件处理失败：orderId={}", event.getOrderId(), e);
        }
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    @Async
    @Transactional
    public void handlePaymentSuccess(PaymentSuccessEvent event) {
        log.info("支付成功事件：orderId={}, userId={}, amount={}, transactionId={}", 
                event.getOrderId(), event.getUserId(), event.getAmount(), event.getTransactionId());
        
        try {
            updateMemberPoints(event.getUserId(), event.getAmount());
            
            log.info("支付成功事件处理成功：orderId={}", event.getOrderId());
        } catch (Exception e) {
            log.error("支付成功事件处理失败：orderId={}", event.getOrderId(), e);
        }
    }

    private void syncCustomerData(Integer userId, Integer merchantId, java.math.BigDecimal amount, String orderType) {
        if (userId == null) {
            log.warn("用户 ID 为空，跳过客户数据同步");
            return;
        }

        try {
            CrmCustomer customer = crmCustomerService.getCustomerByUserId(userId);
            
            if (customer == null) {
                log.info("客户不存在，创建新客户：userId={}", userId);
                customer = createCustomerFromUserId(userId, merchantId);
            }
            
            crmCustomerService.updateCustomerConsumption(customer.getId(), amount);
            
            String source = "online".equals(orderType) ? "线上" : "到店";
            if (!source.equals(customer.getSource())) {
                customer.setSource(source);
                crmCustomerService.saveOrUpdateCustomer(customer);
            }
            
            log.info("客户数据同步成功：customerId={}, userId={}", customer.getId(), userId);
        } catch (Exception e) {
            log.error("客户数据同步失败：userId={}", userId, e);
        }
    }

    private CrmCustomer createCustomerFromUserId(Integer userId, Integer merchantId) {
        CrmCustomer customer = new CrmCustomer();
        customer.setUserId(userId);
        customer.setStatus("active");
        customer.setLevel("normal");
        customer.setTotalConsumption(java.math.BigDecimal.ZERO);
        customer.setConsumptionCount(0);
        customer.setPoints(0);
        customer.setJoinDate(java.time.LocalDate.now());
        
        if (merchantId != null) {
            customer.setSource("线上");
        } else {
            customer.setSource("到店");
        }
        
        return crmCustomerService.createCrmCustomer(customer);
    }

    private void updateMemberPoints(Integer userId, java.math.BigDecimal amount) {
        if (userId == null || amount == null) {
            return;
        }

        try {
            CrmMember member = crmMemberService.getMemberByUserId(userId);
            
            if (member != null) {
                crmMemberService.calculateAndAddPoints(member.getId(), amount);
                log.info("会员积分更新成功：memberId={}, amount={}", member.getId(), amount);
            } else {
                log.debug("用户不是会员，跳过积分更新：userId={}", userId);
            }
        } catch (Exception e) {
            log.error("会员积分更新失败：userId={}", userId, e);
        }
    }
}
