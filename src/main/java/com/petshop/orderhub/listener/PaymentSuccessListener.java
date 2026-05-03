package com.petshop.orderhub.listener;

import com.petshop.event.PaymentSuccessEvent;
import com.petshop.orderhub.entity.EscrowAccount;
import com.petshop.orderhub.service.EscrowAccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeansException;
import org.springframework.context.ApplicationContext;
import org.springframework.context.ApplicationContextAware;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentSuccessListener implements ApplicationContextAware {

    private final EscrowAccountService escrowAccountService;
    private ApplicationContext applicationContext;

    @Override
    public void setApplicationContext(ApplicationContext ctx) throws BeansException {
        this.applicationContext = ctx;
    }

    /**
     * 处理支付成功事件
     * 支付成功后，将资金冻结在托管账户中
     */
    @Async
    @EventListener(PaymentSuccessEvent.class)
    @Transactional(rollbackFor = Exception.class)
    public void handlePaymentSuccess(PaymentSuccessEvent event) {
        log.info("处理支付成功事件：orderId={}, userId={}, merchantId={}, amount={}", 
                event.getOrderId(), event.getUserId(), event.getMerchantId(), event.getAmount());

        try {
            String orderType = event.getOrderType();
            Integer orderId = event.getOrderId();
            Integer userId = event.getUserId();
            Integer merchantId = event.getMerchantId();
            
            EscrowAccount userAccount = escrowAccountService.getUserAccount(userId);
            if (userAccount == null) {
                userAccount = escrowAccountService.createAccount(userId, null, "USER");
            }

            EscrowAccount merchantAccount = escrowAccountService.getMerchantAccount(merchantId);
            if (merchantAccount == null) {
                merchantAccount = escrowAccountService.createAccount(null, merchantId, "MERCHANT");
            }

            escrowAccountService.transferIn(userAccount.getId(), event.getAmount(), orderId, 
                    "支付入账：" + orderType + "订单-" + orderId);

            escrowAccountService.freezeAmount(userAccount.getId(), event.getAmount(), orderId, 
                    "支付冻结：" + orderType + "订单-" + orderId);

            updateOrderEscrowStatus(orderId, orderType, "IN_ESCROW");

            log.info("支付成功事件处理完成：orderId={}, 冻结金额={}", orderId, event.getAmount());
        } catch (Exception e) {
            log.error("处理支付成功事件失败：orderId={}, error={}", event.getOrderId(), e.getMessage(), e);
            throw e;
        }
    }

    /**
     * 更新订单的托管状态
     */
    private void updateOrderEscrowStatus(Integer orderId, String orderType, String escrowStatus) {
        try {
            if ("APPOINTMENT".equals(orderType)) {
                com.petshop.entity.Appointment appointment = new com.petshop.entity.Appointment();
                appointment.setId(orderId);
                appointment.setEscrowStatus(escrowStatus);
                com.petshop.service.AppointmentService appointmentService = 
                        (com.petshop.service.AppointmentService) getSpringBean("appointmentService");
                if (appointmentService != null) {
                    appointmentService.updateAppointment(appointment);
                }
            } else if ("PRODUCT".equals(orderType)) {
                com.petshop.entity.ProductOrder order = new com.petshop.entity.ProductOrder();
                order.setId(orderId);
                order.setEscrowStatus(escrowStatus);
                com.petshop.service.ProductOrderService productOrderService = 
                        (com.petshop.service.ProductOrderService) getSpringBean("productOrderService");
                if (productOrderService != null) {
                    productOrderService.updateProductOrder(order);
                }
            }
        } catch (Exception e) {
            log.error("更新订单托管状态失败：orderId={}, orderType={}, error={}", orderId, orderType, e.getMessage());
        }
    }

    private Object getSpringBean(String beanName) {
        try {
            if (applicationContext != null) {
                return applicationContext.getBean(beanName);
            }
            return null;
        } catch (Exception e) {
            log.warn("获取 Spring Bean 失败：{}", beanName);
            return null;
        }
    }
}
