package com.petshop.orderhub.service.impl;

import com.petshop.orderhub.service.EscrowAccountService;

import com.petshop.exception.BusinessException;
import com.petshop.orderhub.entity.EscrowAccount;
import com.petshop.orderhub.entity.EscrowTransaction;
import com.petshop.orderhub.entity.OrderUnified;
import com.petshop.orderhub.mapper.EscrowAccountMapper;
import com.petshop.orderhub.mapper.EscrowTransactionMapper;
import com.petshop.service.ProductOrderService;
import com.petshop.service.pms.PmsAppointmentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class EscrowAccountServiceImpl implements EscrowAccountService {

    private final EscrowAccountMapper escrowAccountMapper;
    private final EscrowTransactionMapper escrowTransactionMapper;
    @Autowired(required = false)
    private ProductOrderService productOrderService;
    @Autowired(required = false)
    private PmsAppointmentService appointmentService;

    private static final int PRODUCT_GUARANTEE_DAYS = 7;
    private static final int SERVICE_GUARANTEE_DAYS = 3;

    public EscrowAccountServiceImpl(EscrowAccountMapper escrowAccountMapper, EscrowTransactionMapper escrowTransactionMapper) {
        this.escrowAccountMapper = escrowAccountMapper;
        this.escrowTransactionMapper = escrowTransactionMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public EscrowAccount createAccount(Integer userId, Integer merchantId, String accountType) {
        log.info("创建托管账户：userId={}, merchantId={}, accountType={}", userId, merchantId, accountType);

        EscrowAccount existing = getAccount(userId, merchantId);
        if (existing != null) {
            log.warn("托管账户已存在：accountId={}", existing.getId());
            return existing;
        }

        EscrowAccount account = new EscrowAccount();
        account.setUserId(userId);
        account.setMerchantId(merchantId);
        account.setAccountType(accountType);
        account.setBalance(BigDecimal.ZERO);
        account.setFrozenBalance(BigDecimal.ZERO);
        account.setStatus("ACTIVE");

        escrowAccountMapper.insert(account);
        log.info("托管账户创建成功：accountId={}", account.getId());
        return account;
    }

    @Override
    public EscrowAccount getAccount(Integer userId, Integer merchantId) {
        if (userId != null) {
            return escrowAccountMapper.selectByUserId(userId);
        }
        if (merchantId != null) {
            return escrowAccountMapper.selectByMerchantId(merchantId);
        }
        return null;
    }

    @Override
    public EscrowAccount getUserAccount(Integer userId) {
        return escrowAccountMapper.selectByUserId(userId);
    }

    @Override
    public EscrowAccount getMerchantAccount(Integer merchantId) {
        return escrowAccountMapper.selectByMerchantId(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public EscrowTransaction freezeAmount(Integer accountId, BigDecimal amount, 
                                         Integer orderId, String description) {
        log.info("冻结金额：accountId={}, amount={}, orderId={}", accountId, amount, orderId);

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("冻结金额必须大于 0");
        }

        EscrowAccount account = escrowAccountMapper.selectById(accountId);
        if (account == null) {
            throw new BusinessException("托管账户不存在");
        }

        BigDecimal availableBalance = account.getBalance().subtract(account.getFrozenBalance());
        if (availableBalance.compareTo(amount) < 0) {
            throw new BusinessException("可用余额不足");
        }

        int rows = escrowAccountMapper.updateFrozenBalance(accountId, amount, "FREEZE");
        if (rows == 0) {
            throw new BusinessException("冻结金额失败");
        }

        EscrowAccount updatedAccount = escrowAccountMapper.selectById(accountId);
        
        EscrowTransaction transaction = new EscrowTransaction();
        transaction.setAccountId(accountId);
        transaction.setTransactionType("FREEZE");
        transaction.setAmount(amount);
        transaction.setBalanceBefore(account.getBalance());
        transaction.setBalanceAfter(updatedAccount.getBalance());
        transaction.setRelatedOrderId(orderId);
        transaction.setDescription(description);

        escrowTransactionMapper.insert(transaction);
        log.info("冻结金额成功：transactionId={}", transaction.getId());
        return transaction;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public EscrowTransaction unfreezeAmount(Integer accountId, BigDecimal amount, 
                                           Integer orderId, String description) {
        log.info("解冻金额：accountId={}, amount={}, orderId={}", accountId, amount, orderId);

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("解冻金额必须大于 0");
        }

        EscrowAccount account = escrowAccountMapper.selectById(accountId);
        if (account == null) {
            throw new BusinessException("托管账户不存在");
        }

        if (account.getFrozenBalance().compareTo(amount) < 0) {
            throw new BusinessException("冻结余额不足");
        }

        int rows = escrowAccountMapper.updateFrozenBalance(accountId, amount, "UNFREEZE");
        if (rows == 0) {
            throw new BusinessException("解冻金额失败");
        }

        EscrowAccount updatedAccount = escrowAccountMapper.selectById(accountId);

        EscrowTransaction transaction = new EscrowTransaction();
        transaction.setAccountId(accountId);
        transaction.setTransactionType("UNFREEZE");
        transaction.setAmount(amount);
        transaction.setBalanceBefore(account.getFrozenBalance());
        transaction.setBalanceAfter(updatedAccount.getFrozenBalance());
        transaction.setRelatedOrderId(orderId);
        transaction.setDescription(description);

        escrowTransactionMapper.insert(transaction);
        log.info("解冻金额成功：transactionId={}", transaction.getId());
        return transaction;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public EscrowTransaction transferIn(Integer accountId, BigDecimal amount, 
                                       Integer orderId, String description) {
        log.info("转入资金：accountId={}, amount={}, orderId={}", accountId, amount, orderId);

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("转入金额必须大于 0");
        }

        EscrowAccount account = escrowAccountMapper.selectById(accountId);
        if (account == null) {
            throw new BusinessException("托管账户不存在");
        }

        int rows = escrowAccountMapper.updateBalance(accountId, amount, "ADD");
        if (rows == 0) {
            throw new BusinessException("转入资金失败");
        }

        EscrowAccount updatedAccount = escrowAccountMapper.selectById(accountId);

        EscrowTransaction transaction = new EscrowTransaction();
        transaction.setAccountId(accountId);
        transaction.setTransactionType("TRANSFER_IN");
        transaction.setAmount(amount);
        transaction.setBalanceBefore(account.getBalance());
        transaction.setBalanceAfter(updatedAccount.getBalance());
        transaction.setRelatedOrderId(orderId);
        transaction.setDescription(description);

        escrowTransactionMapper.insert(transaction);
        log.info("转入资金成功：transactionId={}", transaction.getId());
        return transaction;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public EscrowTransaction transferOut(Integer accountId, BigDecimal amount, 
                                        Integer orderId, String description) {
        log.info("转出资金：accountId={}, amount={}, orderId={}", accountId, amount, orderId);

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("转出金额必须大于 0");
        }

        EscrowAccount account = escrowAccountMapper.selectById(accountId);
        if (account == null) {
            throw new BusinessException("托管账户不存在");
        }

        int rows = escrowAccountMapper.updateBalance(accountId, amount, "SUBTRACT");
        if (rows == 0) {
            throw new BusinessException("转出资金失败");
        }

        EscrowAccount updatedAccount = escrowAccountMapper.selectById(accountId);

        EscrowTransaction transaction = new EscrowTransaction();
        transaction.setAccountId(accountId);
        transaction.setTransactionType("TRANSFER_OUT");
        transaction.setAmount(amount);
        transaction.setBalanceBefore(account.getBalance());
        transaction.setBalanceAfter(updatedAccount.getBalance());
        transaction.setRelatedOrderId(orderId);
        transaction.setDescription(description);

        escrowTransactionMapper.insert(transaction);
        log.info("转出资金成功：transactionId={}", transaction.getId());
        return transaction;
    }

    @Override
    public Page<EscrowTransaction> getTransactionHistory(Integer accountId, LocalDateTime startDate, 
                                                         LocalDateTime endDate, String transactionType, 
                                                         Pageable pageable) {
        log.info("查询交易历史：accountId={}, startDate={}, endDate={}, transactionType={}", 
                accountId, startDate, endDate, transactionType);

        List<EscrowTransaction> transactions = escrowTransactionMapper.selectTransactionHistory(
                accountId, startDate, endDate, transactionType);

        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), transactions.size());

        if (start >= transactions.size()) {
            return new PageImpl<>(transactions, pageable, transactions.size());
        }

        return new PageImpl<>(transactions.subList(start, end), pageable, transactions.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean confirmReceipt(Integer orderId, Integer userId) {
        log.info("确认收货：orderId={}, userId={}", orderId, userId);

        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                log.error("订单不存在：orderId={}", orderId);
                return false;
            }

            if (!order.getUserId().equals(userId)) {
                log.error("用户无权操作该订单：userId={}, orderId={}", userId, orderId);
                return false;
            }

            if (!"IN_ESCROW".equals(order.getEscrowStatus())) {
                log.warn("订单不在托管状态：orderId={}, escrowStatus={}", orderId, order.getEscrowStatus());
                return false;
            }

            boolean result = releaseFundsAndDistribute(orderId);
            if (result) {
                updateOrderStatus(orderId, "COMPLETED");
                log.info("确认收货成功：orderId={}", orderId);
            }
            return result;
        } catch (Exception e) {
            log.error("确认收货失败：orderId={}, error={}", orderId, e.getMessage());
            return false;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean confirmServiceCompletion(Integer orderId, Integer userId) {
        log.info("确认服务完成：orderId={}, userId={}", orderId, userId);

        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                log.error("订单不存在：orderId={}", orderId);
                return false;
            }

            if (!order.getUserId().equals(userId)) {
                log.error("用户无权操作该订单：userId={}, orderId={}", userId, orderId);
                return false;
            }

            if (!"IN_ESCROW".equals(order.getEscrowStatus())) {
                log.warn("订单不在托管状态：orderId={}, escrowStatus={}", orderId, order.getEscrowStatus());
                return false;
            }

            boolean result = releaseFundsAndDistribute(orderId);
            if (result) {
                updateOrderStatus(orderId, "COMPLETED");
                log.info("确认服务完成成功：orderId={}", orderId);
            }
            return result;
        } catch (Exception e) {
            log.error("确认服务完成失败：orderId={}, error={}", orderId, e.getMessage());
            return false;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean confirmDelivery(Integer orderId, Integer merchantId) {
        log.info("确认发货：orderId={}, merchantId={}", orderId, merchantId);

        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                log.error("订单不存在：orderId={}", orderId);
                return false;
            }

            if (!order.getMerchantId().equals(merchantId)) {
                log.error("商家无权操作该订单：merchantId={}, orderId={}", merchantId, orderId);
                return false;
            }

            if ("PAID".equals(order.getStatus())) {
                updateOrderStatus(orderId, "SHIPPED");
                log.info("确认发货成功：orderId={}", orderId);
                return true;
            }

            log.warn("订单状态不允许发货：orderId={}, status={}", orderId, order.getStatus());
            return false;
        } catch (Exception e) {
            log.error("确认发货失败：orderId={}, error={}", orderId, e.getMessage());
            return false;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int autoConfirmReceipt() {
        log.info("执行自动确认收货任务");

        LocalDateTime threshold = LocalDateTime.now().minusDays(PRODUCT_GUARANTEE_DAYS);
        int count = 0;

        try {
            if (productOrderService != null) {
                List<OrderUnified> orders = productOrderService.getOrdersAutoConfirmReceipt(threshold);
                for (OrderUnified order : orders) {
                    if (confirmReceipt(order.getId(), order.getUserId())) {
                        count++;
                    }
                }
            }
            log.info("自动确认收货完成：处理{}个订单", count);
        } catch (Exception e) {
            log.error("自动确认收货失败：error={}", e.getMessage());
        }

        return count;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int autoReleaseFunds() {
        log.info("执行自动释放资金任务");

        LocalDateTime threshold = LocalDateTime.now().minusDays(SERVICE_GUARANTEE_DAYS);
        int count = 0;

        try {
            if (appointmentService != null) {
                List<OrderUnified> orders = appointmentService.getOrdersAutoReleaseFunds(threshold);
                for (OrderUnified order : orders) {
                    if (releaseFundsAndDistribute(order.getId())) {
                        count++;
                    }
                }
            }
            log.info("自动释放资金完成：处理{}个订单", count);
        } catch (Exception e) {
            log.error("自动释放资金失败：error={}", e.getMessage());
        }

        return count;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean releaseFundsAndDistribute(Integer orderId) {
        log.info("释放资金并分账：orderId={}", orderId);

        try {
            OrderUnified order = getOrderUnified(orderId);
            if (order == null) {
                log.error("订单不存在：orderId={}", orderId);
                return false;
            }

            EscrowAccount merchantAccount = getMerchantAccount(order.getMerchantId());
            if (merchantAccount == null) {
                merchantAccount = createAccount(null, order.getMerchantId(), "MERCHANT");
            }

            BigDecimal amount = order.getTotalAmount();
            
            unfreezeAmount(merchantAccount.getId(), amount, orderId, "订单完成解冻：" + order.getOrderNo());
            
            transferIn(merchantAccount.getId(), amount, orderId, "订单完成入账：" + order.getOrderNo());

            updateEscrowStatus(orderId, "RELEASED");

            log.info("释放资金并分账成功：orderId={}", orderId);
            return true;
        } catch (Exception e) {
            log.error("释放资金并分账失败：orderId={}, error={}", orderId, e.getMessage());
            return false;
        }
    }

    private OrderUnified getOrderUnified(Integer orderId) {
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                return convertToOrderUnified(appointmentService.getById(orderId));
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                return convertToOrderUnified(productOrderService.getById(orderId));
            }
        }
        return null;
    }

    private OrderUnified convertToOrderUnified(Object order) {
        if (order == null) {
            return null;
        }
        OrderUnified unified = new OrderUnified();
        if (order instanceof com.petshop.entity.Appointment) {
            com.petshop.entity.Appointment appt = (com.petshop.entity.Appointment) order;
            unified.setId(appt.getId());
            unified.setOrderNo("AP" + appt.getId());
            unified.setOrderType("APPOINTMENT");
            unified.setUserId(appt.getUserId());
            unified.setMerchantId(appt.getMerchantId());
            unified.setTotalAmount(appt.getTotalPrice());
            unified.setStatus(appt.getStatus());
        } else if (order instanceof com.petshop.entity.ProductOrder) {
            com.petshop.entity.ProductOrder prodOrder = (com.petshop.entity.ProductOrder) order;
            unified.setId(prodOrder.getId());
            unified.setOrderNo("PR" + prodOrder.getId());
            unified.setOrderType("PRODUCT");
            unified.setUserId(prodOrder.getUserId());
            unified.setMerchantId(prodOrder.getMerchantId());
            unified.setTotalAmount(prodOrder.getTotalPrice());
            unified.setStatus(prodOrder.getStatus());
        }
        return unified;
    }

    private void updateOrderStatus(Integer orderId, String status) {
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                com.petshop.entity.pms.PmsAppointment appointment = appointmentService.getById(orderId);
                if (appointment != null) {
                    appointment.setStatus(status);
                    appointment.setUpdatedAt(LocalDateTime.now());
                    appointmentService.updateById(appointment);
                }
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                com.petshop.entity.ProductOrder order = productOrderService.getById(orderId);
                if (order != null) {
                    order.setStatus(status);
                    order.setUpdatedAt(LocalDateTime.now());
                    productOrderService.updateById(order);
                }
            }
        }
    }

    private void updateEscrowStatus(Integer orderId, String escrowStatus) {
        if (orderId.toString().startsWith("AP")) {
            if (appointmentService != null) {
                com.petshop.entity.pms.PmsAppointment appointment = appointmentService.getById(orderId);
                if (appointment != null) {
                    appointment.setEscrowStatus(escrowStatus);
                    appointment.setUpdatedAt(LocalDateTime.now());
                    appointmentService.updateById(appointment);
                }
            }
        } else if (orderId.toString().startsWith("PR")) {
            if (productOrderService != null) {
                com.petshop.entity.ProductOrder order = productOrderService.getById(orderId);
                if (order != null) {
                    order.setEscrowStatus(escrowStatus);
                    order.setUpdatedAt(LocalDateTime.now());
                    productOrderService.updateById(order);
                }
            }
        }
    }
}
