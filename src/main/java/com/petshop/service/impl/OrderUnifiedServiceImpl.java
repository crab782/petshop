package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.CreateOrderRequest;
import com.petshop.dto.CreateOrderResponse;
import com.petshop.dto.OrderDTO;
import com.petshop.dto.OrderItemDTO;
import com.petshop.entity.*;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.*;
import com.petshop.orderhub.entity.OrderItem;
import com.petshop.orderhub.entity.OrderUnified;
import com.petshop.service.OrderUnifiedService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 统一订单服务实现类
 * 支持预约单、商品单、混合单的创建和管理
 */
@Slf4j
@Service
public class OrderUnifiedServiceImpl implements OrderUnifiedService {

    @Autowired
    private OrderUnifiedMapper orderUnifiedMapper;

    @Autowired
    private OrderItemMapper orderItemMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private PetServiceMapper petServiceMapper;

    @Autowired
    private ScheduleMapper scheduleMapper;

    @Autowired
    private TimeSlotMapper timeSlotMapper;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private PetMapper petMapper;

    @Autowired
    private AddressMapper addressMapper;

    private static final String ORDER_TYPE_APPOINTMENT = "APPOINTMENT";
    private static final String ORDER_TYPE_PRODUCT = "PRODUCT";
    private static final String ORDER_TYPE_MIXED = "MIXED";

    private static final String STATUS_PENDING_PAYMENT = "PENDING_PAYMENT";
    private static final String STATUS_PAID = "PAID";
    private static final String STATUS_IN_ESCROW = "IN_ESCROW";
    private static final String STATUS_COMPLETED = "COMPLETED";
    private static final String STATUS_DISTRIBUTED = "DISTRIBUTED";
    private static final String STATUS_CANCELLED = "CANCELLED";
    private static final String STATUS_REFUNDED = "REFUNDED";

    private static final Map<String, Set<String>> STATUS_TRANSITIONS = new HashMap<>();

    static {
        STATUS_TRANSITIONS.put(STATUS_PENDING_PAYMENT,
                Set.of(STATUS_PAID, STATUS_CANCELLED));
        STATUS_TRANSITIONS.put(STATUS_PAID,
                Set.of(STATUS_IN_ESCROW, STATUS_CANCELLED, STATUS_REFUNDED));
        STATUS_TRANSITIONS.put(STATUS_IN_ESCROW,
                Set.of(STATUS_COMPLETED, STATUS_CANCELLED, STATUS_REFUNDED));
        STATUS_TRANSITIONS.put(STATUS_COMPLETED,
                Set.of(STATUS_DISTRIBUTED));
        STATUS_TRANSITIONS.put(STATUS_DISTRIBUTED,
                Set.of(STATUS_REFUNDED));
        STATUS_TRANSITIONS.put(STATUS_CANCELLED, Set.of());
        STATUS_TRANSITIONS.put(STATUS_REFUNDED, Set.of());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CreateOrderResponse createAppointmentOrder(Integer userId, CreateOrderRequest request) {
        log.info("Creating appointment order for user: {}, request: {}", userId, request);

        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Order items cannot be empty");
        }

        CreateOrderRequest.OrderItemRequest item = request.getItems().get(0);

        PetService service = petServiceMapper.selectById(item.getServiceId());
        if (service == null) {
            throw new ResourceNotFoundException("Service not found: " + item.getServiceId());
        }

        if (!"enabled".equals(service.getStatus())) {
            throw new BadRequestException("Service is not available: " + service.getName());
        }

        Appointment appointment = new Appointment();
        appointment.setUserId(userId);
        appointment.setMerchantId(service.getMerchantId());
        appointment.setServiceId(service.getId());
        appointment.setPetId(item.getPetId());
        appointment.setScheduleId(item.getScheduleId());
        appointment.setTimeSlotId(item.getTimeSlotId());
        if (item.getAppointmentTime() != null && !item.getAppointmentTime().isEmpty()) {
            appointment.setAppointmentTime(LocalDateTime.parse(item.getAppointmentTime(), DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        }
        appointment.setTotalPrice(service.getPrice());
        appointment.setNotes(request.getRemark());
        appointment.setServiceType(service.getServiceType());
        appointment.setServiceRequirements(service.getRequirements());
        appointment.setStatus(STATUS_PENDING_PAYMENT);

        if (item.getAddress() != null) {
            appointment.setAddress(item.getAddress());
            appointment.setDistance(item.getDistance());
            appointment.setEmergencyContact(item.getEmergencyContact());
        }

        appointmentMapper.insert(appointment);
        log.info("Created appointment: {}", appointment.getId());

        if (item.getScheduleId() != null && item.getTimeSlotId() != null) {
            boolean locked = lockTimeSlot(appointment.getId(), item.getScheduleId(), item.getTimeSlotId());
            if (!locked) {
                throw new BadRequestException("Failed to lock time slot");
            }
        }

        String orderNo = generateOrderNo(ORDER_TYPE_APPOINTMENT);

        OrderUnified order = new OrderUnified();
        order.setOrderNo(orderNo);
        order.setOrderType(ORDER_TYPE_APPOINTMENT);
        order.setUserId(userId);
        order.setMerchantId(service.getMerchantId());
        order.setTotalAmount(service.getPrice());
        order.setStatus(STATUS_PENDING_PAYMENT);
        order.setPaymentMethod(request.getPaymentMethod());
        order.setEscrowStatus("NONE");
        order.setDistributionStatus("PENDING");
        order.setRemark(request.getRemark());

        orderUnifiedMapper.insert(order);
        log.info("Created unified order: {}", order.getId());

        OrderItem orderItem = new OrderItem();
        orderItem.setOrderId(order.getId());
        orderItem.setItemType("APPOINTMENT");
        orderItem.setItemId(appointment.getId());
        orderItem.setQuantity(1);
        orderItem.setPrice(service.getPrice());
        orderItem.setSubtotal(service.getPrice());
        orderItemMapper.insert(orderItem);

        return new CreateOrderResponse(order.getId(), order.getOrderNo());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CreateOrderResponse createProductOrder(Integer userId, CreateOrderRequest request) {
        log.info("Creating product order for user: {}, request: {}", userId, request);

        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Order items cannot be empty");
        }

        Map<Integer, Product> productMap = new HashMap<>();
        Map<Integer, Integer> merchantProductCount = new HashMap<>();
        BigDecimal totalProductPrice = BigDecimal.ZERO;

        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            Product product = productMapper.selectById(item.getProductId());
            if (product == null) {
                throw new ResourceNotFoundException("Product not found: " + item.getProductId());
            }

            if (!"enabled".equals(product.getStatus())) {
                throw new BadRequestException("Product is not available: " + product.getName());
            }

            if (product.getStock() < item.getQuantity()) {
                throw new BadRequestException("Insufficient stock for product: " + product.getName());
            }

            productMap.put(product.getId(), product);
            merchantProductCount.merge(product.getMerchantId(), 1, Integer::sum);
            totalProductPrice = totalProductPrice.add(
                    product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }

        if (merchantProductCount.size() > 1) {
            throw new BadRequestException("All products must be from the same merchant");
        }

        Integer merchantId = merchantProductCount.keySet().iterator().next();

        String address = null;
        if (request.getAddressId() != null) {
            Address addr = addressMapper.selectById(request.getAddressId());
            if (addr != null && addr.getUserId().equals(userId)) {
                address = formatAddress(addr);
            }
        }

        ProductOrder productOrder = new ProductOrder();
        productOrder.setOrderNo("PO" + System.currentTimeMillis());
        productOrder.setUserId(userId);
        productOrder.setMerchantId(merchantId);
        productOrder.setTotalPrice(totalProductPrice);
        productOrder.setStatus("pending");
        productOrder.setPayMethod(request.getPaymentMethod());
        productOrder.setRemark(request.getRemark());
        productOrder.setShippingAddress(address);
        productOrder.setCreatedAt(LocalDateTime.now());
        productOrder.setUpdatedAt(LocalDateTime.now());

        productOrderMapper.insert(productOrder);
        log.info("Created product order: {}", productOrder.getId());

        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            Product product = productMap.get(item.getProductId());

            ProductOrderItem orderItem = new ProductOrderItem();
            orderItem.setOrderId(productOrder.getId());
            orderItem.setProductId(product.getId());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setPrice(product.getPrice());
            productOrderItemMapper.insert(orderItem);

            product.setStock(product.getStock() - item.getQuantity());
            productMapper.updateById(product);
            log.info("Updated stock for product: {}, new stock: {}", product.getName(), product.getStock());
        }

        String orderNo = generateOrderNo(ORDER_TYPE_PRODUCT);

        OrderUnified order = new OrderUnified();
        order.setOrderNo(orderNo);
        order.setOrderType(ORDER_TYPE_PRODUCT);
        order.setUserId(userId);
        order.setMerchantId(merchantId);
        order.setTotalAmount(totalProductPrice);
        order.setStatus(STATUS_PENDING_PAYMENT);
        order.setPaymentMethod(request.getPaymentMethod());
        order.setEscrowStatus("NONE");
        order.setDistributionStatus("PENDING");
        order.setRemark(request.getRemark());

        orderUnifiedMapper.insert(order);
        log.info("Created unified order: {}", order.getId());

        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            Product product = productMap.get(item.getProductId());

            OrderItem orderItem = new OrderItem();
            orderItem.setOrderId(order.getId());
            orderItem.setItemType("PRODUCT");
            orderItem.setItemId(product.getId());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setPrice(product.getPrice());
            orderItem.setSubtotal(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            orderItemMapper.insert(orderItem);
        }

        return new CreateOrderResponse(order.getId(), order.getOrderNo());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CreateOrderResponse createMixedOrder(Integer userId, CreateOrderRequest request) {
        log.info("Creating mixed order for user: {}, request: {}", userId, request);

        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new ResourceNotFoundException("User not found");
        }

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Order items cannot be empty");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        Integer merchantId = null;

        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            if (item.getServiceId() != null) {
                PetService service = petServiceMapper.selectById(item.getServiceId());
                if (service != null) {
                    totalAmount = totalAmount.add(service.getPrice());
                    if (merchantId == null) {
                        merchantId = service.getMerchantId();
                    } else if (!merchantId.equals(service.getMerchantId())) {
                        throw new BadRequestException("All items must be from the same merchant");
                    }
                }
            }

            if (item.getProductId() != null) {
                Product product = productMapper.selectById(item.getProductId());
                if (product != null) {
                    totalAmount = totalAmount.add(
                            product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
                    if (merchantId == null) {
                        merchantId = product.getMerchantId();
                    } else if (!merchantId.equals(product.getMerchantId())) {
                        throw new BadRequestException("All items must be from the same merchant");
                    }
                }
            }
        }

        if (merchantId == null) {
            throw new BadRequestException("No valid items found in order");
        }

        String orderNo = generateOrderNo(ORDER_TYPE_MIXED);

        OrderUnified order = new OrderUnified();
        order.setOrderNo(orderNo);
        order.setOrderType(ORDER_TYPE_MIXED);
        order.setUserId(userId);
        order.setMerchantId(merchantId);
        order.setTotalAmount(totalAmount);
        order.setStatus(STATUS_PENDING_PAYMENT);
        order.setPaymentMethod(request.getPaymentMethod());
        order.setEscrowStatus("NONE");
        order.setDistributionStatus("PENDING");
        order.setRemark(request.getRemark());

        orderUnifiedMapper.insert(order);
        log.info("Created unified mixed order: {}", order.getId());

        int itemIndex = 0;
        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            if (item.getServiceId() != null) {
                PetService service = petServiceMapper.selectById(item.getServiceId());
                if (service != null) {
                    Appointment appointment = new Appointment();
                    appointment.setUserId(userId);
                    appointment.setMerchantId(merchantId);
                    appointment.setServiceId(service.getId());
                    appointment.setPetId(item.getPetId());
                    appointment.setScheduleId(item.getScheduleId());
                    appointment.setTimeSlotId(item.getTimeSlotId());
                    if (item.getAppointmentTime() != null && !item.getAppointmentTime().isEmpty()) {
                        appointment.setAppointmentTime(LocalDateTime.parse(item.getAppointmentTime(), DateTimeFormatter.ISO_LOCAL_DATE_TIME));
                    }
                    appointment.setTotalPrice(service.getPrice());
                    appointment.setNotes(request.getRemark());
                    appointment.setStatus(STATUS_PENDING_PAYMENT);

                    appointmentMapper.insert(appointment);

                    if (item.getScheduleId() != null && item.getTimeSlotId() != null) {
                        lockTimeSlot(appointment.getId(), item.getScheduleId(), item.getTimeSlotId());
                    }

                    OrderItem orderItem = new OrderItem();
                    orderItem.setOrderId(order.getId());
                    orderItem.setItemType("APPOINTMENT");
                    orderItem.setItemId(appointment.getId());
                    orderItem.setQuantity(1);
                    orderItem.setPrice(service.getPrice());
                    orderItem.setSubtotal(service.getPrice());
                    orderItemMapper.insert(orderItem);
                }
            }

            if (item.getProductId() != null) {
                Product product = productMapper.selectById(item.getProductId());
                if (product != null) {
                    ProductOrderItem productOrderItem = new ProductOrderItem();
                    productOrderItem.setOrderId(order.getId());
                    productOrderItem.setProductId(product.getId());
                    productOrderItem.setQuantity(item.getQuantity());
                    productOrderItem.setPrice(product.getPrice());
                    productOrderItemMapper.insert(productOrderItem);

                    product.setStock(product.getStock() - item.getQuantity());
                    productMapper.updateById(product);

                    OrderItem orderItem = new OrderItem();
                    orderItem.setOrderId(order.getId());
                    orderItem.setItemType("PRODUCT");
                    orderItem.setItemId(product.getId());
                    orderItem.setQuantity(item.getQuantity());
                    orderItem.setPrice(product.getPrice());
                    orderItem.setSubtotal(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
                    orderItemMapper.insert(orderItem);
                }
            }
            itemIndex++;
        }

        return new CreateOrderResponse(order.getId(), order.getOrderNo());
    }

    @Override
    public OrderUnified getOrderById(Integer orderId) {
        return orderUnifiedMapper.selectById(orderId);
    }

    @Override
    public IPage<OrderUnified> getOrdersByUserId(Integer userId, int page, int pageSize) {
        Page<OrderUnified> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OrderUnified> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderUnified::getUserId, userId);
        wrapper.orderByDesc(OrderUnified::getCreatedAt);
        return orderUnifiedMapper.selectPage(orderPage, wrapper);
    }

    @Override
    public IPage<OrderUnified> getOrdersByUserIdAndStatus(Integer userId, String status, int page, int pageSize) {
        Page<OrderUnified> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OrderUnified> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderUnified::getUserId, userId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OrderUnified::getStatus, status);
        }
        wrapper.orderByDesc(OrderUnified::getCreatedAt);
        return orderUnifiedMapper.selectPage(orderPage, wrapper);
    }

    @Override
    public IPage<OrderUnified> getOrdersByMerchantId(Integer merchantId, int page, int pageSize) {
        Page<OrderUnified> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OrderUnified> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderUnified::getMerchantId, merchantId);
        wrapper.orderByDesc(OrderUnified::getCreatedAt);
        return orderUnifiedMapper.selectPage(orderPage, wrapper);
    }

    @Override
    public IPage<OrderUnified> getOrdersByMerchantIdAndStatus(Integer merchantId, String status, int page, int pageSize) {
        Page<OrderUnified> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OrderUnified> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderUnified::getMerchantId, merchantId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OrderUnified::getStatus, status);
        }
        wrapper.orderByDesc(OrderUnified::getCreatedAt);
        return orderUnifiedMapper.selectPage(orderPage, wrapper);
    }

    @Override
    public IPage<OrderUnified> getOrdersWithFilters(Integer userId, Integer merchantId, String orderType,
                                                     String status, LocalDateTime startDate, LocalDateTime endDate,
                                                     String keyword, int page, int pageSize) {
        Page<OrderUnified> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OrderUnified> wrapper = new LambdaQueryWrapper<>();

        if (userId != null) {
            wrapper.eq(OrderUnified::getUserId, userId);
        }
        if (merchantId != null) {
            wrapper.eq(OrderUnified::getMerchantId, merchantId);
        }
        if (orderType != null && !orderType.isEmpty()) {
            wrapper.eq(OrderUnified::getOrderType, orderType);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OrderUnified::getStatus, status);
        }
        if (startDate != null) {
            wrapper.ge(OrderUnified::getCreatedAt, startDate);
        }
        if (endDate != null) {
            wrapper.le(OrderUnified::getCreatedAt, endDate);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(OrderUnified::getOrderNo, keyword);
        }

        wrapper.orderByDesc(OrderUnified::getCreatedAt);
        return orderUnifiedMapper.selectPage(orderPage, wrapper);
    }

    @Override
    public OrderDTO getOrderDetail(Integer orderId, Integer userId) {
        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }

        if (userId != null && !order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to view this order");
        }

        return convertToDetailDTO(order);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderUnified updateOrder(Integer orderId, String status, Integer userId) {
        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }

        String oldStatus = order.getStatus();
        if (!isValidStatusTransition(oldStatus, status)) {
            throw new BadRequestException("Invalid status transition from " + oldStatus + " to " + status);
        }

        boolean success = transitionOrderStatus(orderId, oldStatus, status);
        if (!success) {
            throw new BadRequestException("Failed to update order status");
        }

        order.setStatus(status);
        order.setUpdatedAt(LocalDateTime.now());

        if (STATUS_CANCELLED.equals(status)) {
            order.setCancelledAt(LocalDateTime.now());
            releaseStock(orderId);
        } else if (STATUS_PAID.equals(status)) {
            order.setPaidAt(LocalDateTime.now());
        } else if (STATUS_COMPLETED.equals(status)) {
            order.setCompletedAt(LocalDateTime.now());
        }

        orderUnifiedMapper.updateById(order);
        log.info("Updated order {} status from {} to {}", orderId, oldStatus, status);

        return order;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelOrder(Integer orderId, Integer userId, String cancelReason) {
        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }

        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to cancel this order");
        }

        if (!Arrays.asList(STATUS_PENDING_PAYMENT, STATUS_PAID, STATUS_IN_ESCROW).contains(order.getStatus())) {
            throw new BadRequestException("Order cannot be cancelled in current status: " + order.getStatus());
        }

        String oldStatus = order.getStatus();
        if (!transitionOrderStatus(orderId, oldStatus, STATUS_CANCELLED)) {
            throw new BadRequestException("Failed to cancel order");
        }

        if (STATUS_PAID.equals(oldStatus) || STATUS_IN_ESCROW.equals(oldStatus)) {
            BigDecimal refundAmount = calculateRefundAmount(orderId, cancelReason);
            order.setRefundAmount(refundAmount);
            releaseStock(orderId);
        }

        order.setStatus(STATUS_CANCELLED);
        order.setCancelledAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        orderUnifiedMapper.updateById(order);

        log.info("Cancelled order {} with reason: {}", orderId, cancelReason);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderUnified confirmOrder(Integer orderId, Integer userId, String transactionId) {
        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }

        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to confirm this order");
        }

        if (!STATUS_PENDING_PAYMENT.equals(order.getStatus())) {
            throw new BadRequestException("Order cannot be confirmed in current status: " + order.getStatus());
        }

        if (!transitionOrderStatus(orderId, STATUS_PENDING_PAYMENT, STATUS_PAID)) {
            throw new BadRequestException("Failed to confirm order");
        }

        order.setStatus(STATUS_PAID);
        order.setTransactionId(transactionId);
        order.setPaidAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        orderUnifiedMapper.updateById(order);

        log.info("Confirmed order {} with transaction: {}", orderId, transactionId);
        return order;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public OrderUnified completeOrder(Integer orderId, Integer userId) {
        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }

        if (!order.getUserId().equals(userId) && !order.getMerchantId().equals(userId)) {
            throw new BadRequestException("You don't have permission to complete this order");
        }

        if (!STATUS_IN_ESCROW.equals(order.getStatus())) {
            throw new BadRequestException("Order cannot be completed in current status: " + order.getStatus());
        }

        if (!transitionOrderStatus(orderId, STATUS_IN_ESCROW, STATUS_COMPLETED)) {
            throw new BadRequestException("Failed to complete order");
        }

        order.setStatus(STATUS_COMPLETED);
        order.setCompletedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        orderUnifiedMapper.updateById(order);

        log.info("Completed order {}", orderId);
        return order;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean refundOrder(Integer orderId, Integer userId, String refundReason, BigDecimal refundAmount) {
        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }

        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to refund this order");
        }

        if (!Arrays.asList(STATUS_PAID, STATUS_IN_ESCROW, STATUS_COMPLETED, STATUS_DISTRIBUTED).contains(order.getStatus())) {
            throw new BadRequestException("Order cannot be refunded in current status: " + order.getStatus());
        }

        String oldStatus = order.getStatus();
        if (!transitionOrderStatus(orderId, oldStatus, STATUS_REFUNDED)) {
            throw new BadRequestException("Failed to refund order");
        }

        if (refundAmount == null) {
            refundAmount = calculateRefundAmount(orderId, refundReason);
        }

        order.setStatus(STATUS_REFUNDED);
        order.setRefundAmount(refundAmount);
        order.setUpdatedAt(LocalDateTime.now());
        orderUnifiedMapper.updateById(order);

        log.info("Refunded order {} with amount: {}", orderId, refundAmount);
        return true;
    }

    @Override
    public boolean transitionOrderStatus(Integer orderId, String fromStatus, String toStatus) {
        if (!isValidStatusTransition(fromStatus, toStatus)) {
            log.error("Invalid status transition from {} to {} for order {}", fromStatus, toStatus, orderId);
            return false;
        }

        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null || !fromStatus.equals(order.getStatus())) {
            return false;
        }

        order.setStatus(toStatus);
        order.setUpdatedAt(LocalDateTime.now());

        if (STATUS_CANCELLED.equals(toStatus)) {
            order.setCancelledAt(LocalDateTime.now());
        } else if (STATUS_COMPLETED.equals(toStatus)) {
            order.setCompletedAt(LocalDateTime.now());
        } else if (STATUS_PAID.equals(toStatus)) {
            order.setPaidAt(LocalDateTime.now());
        }

        return orderUnifiedMapper.updateById(order) > 0;
    }

    @Override
    public boolean isValidStatusTransition(String fromStatus, String toStatus) {
        Set<String> allowedTransitions = STATUS_TRANSITIONS.get(fromStatus);
        return allowedTransitions != null && allowedTransitions.contains(toStatus);
    }

    @Override
    public List<String> getAllowedStatuses() {
        return new ArrayList<>(STATUS_TRANSITIONS.keySet());
    }

    @Override
    public List<String> getAllowableToStatuses(String fromStatus) {
        Set<String> toStatuses = STATUS_TRANSITIONS.get(fromStatus);
        return toStatuses != null ? new ArrayList<>(toStatuses) : new ArrayList<>();
    }

    @Override
    public BigDecimal calculateRefundAmount(Integer orderId, String refundReason) {
        OrderUnified order = orderUnifiedMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }

        BigDecimal totalAmount = order.getTotalAmount();

        if (STATUS_PENDING_PAYMENT.equals(order.getStatus())) {
            return totalAmount;
        }

        LambdaQueryWrapper<OrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderItem::getOrderId, orderId);
        List<OrderItem> items = orderItemMapper.selectList(wrapper);

        BigDecimal refundableAmount = BigDecimal.ZERO;

        for (OrderItem item : items) {
            if ("PRODUCT".equals(item.getItemType())) {
                Product product = productMapper.selectById(item.getItemId());
                if (product != null && product.getRefundable() != null && product.getRefundable()) {
                    refundableAmount = refundableAmount.add(item.getSubtotal());
                }
            } else if ("APPOINTMENT".equals(item.getItemType())) {
                refundableAmount = refundableAmount.add(item.getSubtotal());
            }
        }

        if (refundReason != null && refundReason.contains("商家责任")) {
            return totalAmount;
        }

        if (order.getPaidAt() != null) {
            long hoursSincePayment = java.time.Duration.between(order.getPaidAt(), LocalDateTime.now()).toHours();
            if (hoursSincePayment < 24) {
                return refundableAmount.multiply(new BigDecimal("0.9"));
            } else if (hoursSincePayment < 48) {
                return refundableAmount.multiply(new BigDecimal("0.8"));
            } else {
                return refundableAmount.multiply(new BigDecimal("0.7"));
            }
        }

        return refundableAmount;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean releaseStock(Integer orderId) {
        LambdaQueryWrapper<OrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderItem::getOrderId, orderId);
        List<OrderItem> items = orderItemMapper.selectList(wrapper);

        boolean allReleased = true;

        for (OrderItem item : items) {
            if ("PRODUCT".equals(item.getItemType())) {
                Product product = productMapper.selectById(item.getItemId());
                if (product != null) {
                    product.setStock(product.getStock() + item.getQuantity());
                    if (productMapper.updateById(product) <= 0) {
                        allReleased = false;
                        log.error("Failed to release stock for product: {}", product.getId());
                    } else {
                        log.info("Released stock for product: {}, quantity: {}", product.getId(), item.getQuantity());
                    }
                }
            }
        }

        return allReleased;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean lockStock(Integer orderId) {
        LambdaQueryWrapper<OrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderItem::getOrderId, orderId);
        List<OrderItem> items = orderItemMapper.selectList(wrapper);

        for (OrderItem item : items) {
            if ("PRODUCT".equals(item.getItemType())) {
                Product product = productMapper.selectById(item.getItemId());
                if (product == null || product.getStock() < item.getQuantity()) {
                    log.error("Failed to lock stock for product: {}", item.getItemId());
                    return false;
                }

                product.setStock(product.getStock() - item.getQuantity());
                if (productMapper.updateById(product) <= 0) {
                    log.error("Failed to update product stock: {}", product.getId());
                    return false;
                }
                log.info("Locked stock for product: {}, quantity: {}", product.getId(), item.getQuantity());
            }
        }

        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean lockTimeSlot(Integer appointmentId, Integer scheduleId, Integer timeSlotId) {
        try {
            Schedule schedule = scheduleMapper.selectById(scheduleId);
            if (schedule == null) {
                log.error("Schedule not found: {}", scheduleId);
                return false;
            }

            TimeSlot timeSlot = timeSlotMapper.selectById(timeSlotId);
            if (timeSlot == null) {
                log.error("Time slot not found: {}", timeSlotId);
                return false;
            }

            int currentCapacity = timeSlot.getCurrentCapacity() != null ? timeSlot.getCurrentCapacity() : 0;
            int maxCapacity = timeSlot.getMaxCapacity() != null ? timeSlot.getMaxCapacity() : 0;

            if (currentCapacity >= maxCapacity) {
                log.error("Time slot is full: {} (current: {}, max: {})", timeSlotId, currentCapacity, maxCapacity);
                return false;
            }

            timeSlot.setCurrentCapacity(currentCapacity + 1);
            if (timeSlotMapper.updateById(timeSlot) <= 0) {
                log.error("Failed to update time slot capacity: {}", timeSlotId);
                return false;
            }

            log.info("Locked time slot: {} for appointment: {}", timeSlotId, appointmentId);
            return true;

        } catch (Exception e) {
            log.error("Error locking time slot: {}", e.getMessage(), e);
            return false;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean releaseTimeSlot(Integer appointmentId, Integer scheduleId, Integer timeSlotId) {
        try {
            TimeSlot timeSlot = timeSlotMapper.selectById(timeSlotId);
            if (timeSlot == null) {
                log.error("Time slot not found: {}", timeSlotId);
                return false;
            }

            int currentCapacity = timeSlot.getCurrentCapacity() != null ? timeSlot.getCurrentCapacity() : 0;
            if (currentCapacity > 0) {
                timeSlot.setCurrentCapacity(currentCapacity - 1);
                if (timeSlotMapper.updateById(timeSlot) <= 0) {
                    log.error("Failed to update time slot capacity: {}", timeSlotId);
                    return false;
                }
                log.info("Released time slot: {} for appointment: {}", timeSlotId, appointmentId);
            }

            return true;

        } catch (Exception e) {
            log.error("Error releasing time slot: {}", e.getMessage(), e);
            return false;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Map<Integer, Boolean> batchCancelOrders(List<Integer> orderIds, Integer userId, String cancelReason) {
        Map<Integer, Boolean> results = new HashMap<>();

        for (Integer orderId : orderIds) {
            try {
                boolean success = cancelOrder(orderId, userId, cancelReason);
                results.put(orderId, success);
            } catch (Exception e) {
                log.error("Failed to cancel order {}: {}", orderId, e.getMessage());
                results.put(orderId, false);
            }
        }

        return results;
    }

    @Override
    public long countOrders(Integer userId, Integer merchantId, String status) {
        LambdaQueryWrapper<OrderUnified> wrapper = new LambdaQueryWrapper<>();

        if (userId != null) {
            wrapper.eq(OrderUnified::getUserId, userId);
        }
        if (merchantId != null) {
            wrapper.eq(OrderUnified::getMerchantId, merchantId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OrderUnified::getStatus, status);
        }

        return orderUnifiedMapper.selectCount(wrapper);
    }

    private String generateOrderNo(String orderType) {
        String prefix = getOrderTypePrefix(orderType);
        String date = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        long timestamp = System.currentTimeMillis() % 10000000000L;
        int random = new Random().nextInt(10000);

        return String.format("%s%s%010d%04d", prefix, date, timestamp, random);
    }

    private String getOrderTypePrefix(String orderType) {
        switch (orderType) {
            case ORDER_TYPE_APPOINTMENT:
                return "AP";
            case ORDER_TYPE_PRODUCT:
                return "PR";
            case ORDER_TYPE_MIXED:
                return "MX";
            default:
                return "OR";
        }
    }

    private OrderDTO convertToDetailDTO(OrderUnified order) {
        LambdaQueryWrapper<OrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OrderItem::getOrderId, order.getId());
        List<OrderItem> items = orderItemMapper.selectList(wrapper);

        List<OrderItemDTO> itemDTOs = items.stream()
                .map(item -> {
                    String itemName = "Unknown";
                    String itemImage = null;

                    if ("PRODUCT".equals(item.getItemType())) {
                        Product product = productMapper.selectById(item.getItemId());
                        if (product != null) {
                            itemName = product.getName();
                            itemImage = product.getImage();
                        }
                    } else if ("APPOINTMENT".equals(item.getItemType())) {
                        PetService service = petServiceMapper.selectById(item.getItemId());
                        if (service != null) {
                            itemName = service.getName();
                            itemImage = service.getImage();
                        }
                    }

                    return OrderItemDTO.builder()
                            .id(item.getId())
                            .productId("PRODUCT".equals(item.getItemType()) ? item.getItemId() : null)
                            .productName(itemName)
                            .productImage(itemImage)
                            .price(item.getPrice())
                            .quantity(item.getQuantity())
                            .subtotal(item.getSubtotal())
                            .build();
                })
                .collect(Collectors.toList());

        return OrderDTO.builder()
                .id(order.getId())
                .orderNo(order.getOrderNo())
                .status(order.getStatus())
                .createTime(order.getCreatedAt())
                .payTime(order.getPaidAt())
                .completeTime(order.getCompletedAt())
                .cancelTime(order.getCancelledAt())
                .totalPrice(order.getTotalAmount())
                .payMethod(order.getPaymentMethod())
                .remark(order.getRemark())
                .items(itemDTOs)
                .build();
    }

    private String formatAddress(Address address) {
        return String.format("%s %s %s %s (%s %s)",
                address.getProvince(), address.getCity(), address.getDistrict(),
                address.getDetailAddress(), address.getContactName(), address.getPhone());
    }
}
