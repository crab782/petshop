package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.*;
import com.petshop.entity.*;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j

@Service
public class ProductOrderService {
    @Autowired
    private ProductOrderMapper productOrderMapper;
    
    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;
    
    @Autowired
    private ProductMapper productMapper;
    
    @Autowired
    private AddressMapper addressMapper;
    
    @Autowired
    private UserMapper userRepository;

    @Autowired
    private VerificationCodeService verificationCodeService;

    @Autowired
    private MerchantMapper merchantMapper;

    public ProductOrder findById(Integer id) {
        log.debug("Finding order by id: {}", id);
        return productOrderMapper.selectById(id);
    }

    public ProductOrder getById(Integer id) {
        return findById(id);
    }

    /**
     * 根据ID查询订单，同时加载商家信息
     *
     * @param id 订单ID
     * @return 包含商家信息的订单对象
     */
    public ProductOrder findByIdWithMerchant(Integer id) {
        return productOrderMapper.selectByIdWithMerchant(id);
    }

    public List<ProductOrder> findByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getMerchantId, merchantId);
        return productOrderMapper.selectList(wrapper);
    }

    public List<ProductOrder> findByUserId(Integer userId) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getUserId, userId);
        return productOrderMapper.selectList(wrapper);
    }

    public List<ProductOrder> findByMerchantIdAndStatus(Integer merchantId, String status) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getMerchantId, merchantId)
               .eq(ProductOrder::getStatus, status);
        return productOrderMapper.selectList(wrapper);
    }

    public ProductOrder update(ProductOrder order) {
        productOrderMapper.updateById(order);
        return order;
    }

    public void updateProductOrder(ProductOrder order) {
        productOrderMapper.updateById(order);
    }

    public void updateById(ProductOrder order) {
        productOrderMapper.updateById(order);
    }

    /**
     * 获取需要自动确认收货的订单列表
     *
     * @param threshold 时间阈值
     * @return 订单列表
     */
    public List<com.petshop.orderhub.entity.OrderUnified> getOrdersAutoConfirmReceipt(LocalDateTime threshold) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getStatus, "SHIPPED")
               .eq(ProductOrder::getEscrowStatus, "IN_ESCROW")
               .le(ProductOrder::getShippedAt, threshold);
        
        List<ProductOrder> orders = productOrderMapper.selectList(wrapper);
        return orders.stream().map(this::convertToOrderUnified).collect(Collectors.toList());
    }

    /**
     * 转换为统一订单
     */
    private com.petshop.orderhub.entity.OrderUnified convertToOrderUnified(ProductOrder order) {
        com.petshop.orderhub.entity.OrderUnified unified = new com.petshop.orderhub.entity.OrderUnified();
        unified.setId(order.getId());
        unified.setOrderNo(order.getOrderNo());
        unified.setOrderType("PRODUCT");
        unified.setUserId(order.getUserId());
        unified.setMerchantId(order.getMerchantId());
        unified.setTotalAmount(order.getTotalPrice());
        unified.setStatus(order.getStatus());
        unified.setEscrowStatus(order.getEscrowStatus());
        return unified;
    }

    @Transactional
    public ProductOrder create(ProductOrder order) {
        log.info("Creating product order: {}", order);
        productOrderMapper.insert(order);
        return order;
    }
    
    public PageResponse<OrderDTO> getUserOrders(Integer userId, String status, String keyword, 
            LocalDateTime startDate, LocalDateTime endDate, Integer page, Integer pageSize) {
        Page<ProductOrder> orderPage = new Page<>(page, pageSize);
        
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getUserId, userId);
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ProductOrder::getStatus, status);
        }
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(ProductOrder::getOrderNo, keyword);
        }
        
        if (startDate != null) {
            wrapper.ge(ProductOrder::getCreatedAt, startDate);
        }
        
        if (endDate != null) {
            wrapper.le(ProductOrder::getCreatedAt, endDate);
        }
        
        wrapper.orderByDesc(ProductOrder::getCreatedAt);
        
        IPage<ProductOrder> result = productOrderMapper.selectPage(orderPage, wrapper);
        
        List<OrderDTO> orders = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return PageResponse.<OrderDTO>builder()
                .data(orders)
                .total(result.getTotal())
                .page((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .totalPages((int) result.getPages())
                .build();
    }
    
    public OrderDTO getOrderDetail(Integer orderId, Integer userId) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        
        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to view this order");
        }
        
        return convertToDetailDTO(order);
    }
    
    @Transactional
    public CreateOrderResponse createOrder(Integer userId, CreateOrderRequest request) {
        log.info("Creating order for user: {}, request: {}", userId, request);
        
        User user = userRepository.selectById(userId);
        if (user == null) {
            log.error("User not found: {}", userId);
            throw new ResourceNotFoundException("User not found");
        }
        
        Address address = null;
        if (request.getAddressId() != null) {
            address = addressMapper.selectById(request.getAddressId());
            if (address == null) {
                log.error("Address not found: {}", request.getAddressId());
                throw new ResourceNotFoundException("Address not found");
            }
            
            if (!address.getUserId().equals(userId)) {
                log.error("Address does not belong to user: {}", userId);
                throw new BadRequestException("Address does not belong to user");
            }
        }
        
        if (request.getItems() == null || request.getItems().isEmpty()) {
            log.error("Order items cannot be empty for user: {}", userId);
            throw new BadRequestException("Order items cannot be empty");
        }
        
        Map<Integer, Product> productMap = new HashMap<>();
        Map<Integer, Integer> merchantProductCount = new HashMap<>();
        BigDecimal totalProductPrice = BigDecimal.ZERO;
        boolean hasLivePet = false;
        boolean hasRegularProduct = false;
        
        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            Product product = productMapper.selectById(item.getProductId());
            if (product == null) {
                log.error("Product not found: {}", item.getProductId());
                throw new ResourceNotFoundException("Product not found: " + item.getProductId());
            }
            
            if (!"enabled".equals(product.getStatus())) {
                log.error("Product is not available: {}", product.getName());
                throw new BadRequestException("Product is not available: " + product.getName());
            }
            
            if (product.getStock() < item.getQuantity()) {
                log.error("Insufficient stock for product: {}, available: {}, requested: {}", 
                        product.getName(), product.getStock(), item.getQuantity());
                throw new BadRequestException("Insufficient stock for product: " + product.getName());
            }
            
            productMap.put(product.getId(), product);
            merchantProductCount.merge(product.getMerchantId(), 1, Integer::sum);
            totalProductPrice = totalProductPrice.add(
                    product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            
            boolean isLivePet = product.getPetType() != null && !product.getPetType().isEmpty();
            if (isLivePet) {
                hasLivePet = true;
            } else {
                hasRegularProduct = true;
            }
        }
        
        if (merchantProductCount.size() > 1) {
            log.error("All products must be from the same merchant");
            throw new BadRequestException("All products must be from the same merchant");
        }
        
        Integer merchantId = merchantProductCount.keySet().iterator().next();
        
        String deliveryMethod = resolveDeliveryMethod(hasLivePet, hasRegularProduct, request.getDeliveryMethod());
        log.info("Resolved delivery method: {}", deliveryMethod);
        
        String tradeMode = request.getTradeMode();
        String prescriptionUrl = request.getPrescriptionUrl();
        String customInfo = request.getCustomInfo();
        String specialAttributes = null;
        Integer categoryId = null;
        
        for (Map.Entry<Integer, Product> entry : productMap.entrySet()) {
            Product product = entry.getValue();
            if (product.getCategoryId() != null) {
                categoryId = product.getCategoryId();
            }
            if (product.getSpecialAttributes() != null && !product.getSpecialAttributes().isEmpty()) {
                specialAttributes = product.getSpecialAttributes();
            }
            
            boolean isPrescriptionRequired = Boolean.TRUE.equals(product.getPrescriptionRequired());
            if (isPrescriptionRequired && (prescriptionUrl == null || prescriptionUrl.trim().isEmpty())) {
                log.error("处方药商品需要上传处方图片：{}", product.getName());
                throw new BadRequestException("处方药商品需要上传处方图片：" + product.getName());
            }
            
            String restrictedRegions = product.getRestrictedRegions();
            if (restrictedRegions != null && !restrictedRegions.isEmpty() && address != null) {
                String userRegion = address.getProvince();
                if (isRegionRestricted(restrictedRegions, userRegion)) {
                    log.error("商品不支持用户所在地区：{}, user region: {}", product.getName(), userRegion);
                    throw new BadRequestException("该商品不支持您所在地区：" + product.getName());
                }
            }
            
            Integer purchaseLimit = product.getPurchaseLimit();
            if (purchaseLimit != null && purchaseLimit > 0) {
                int userPurchased = getUserPurchasedQuantity(product.getId(), userId);
                CreateOrderRequest.OrderItemRequest item = request.getItems().stream()
                        .filter(i -> i.getProductId().equals(product.getId()))
                        .findFirst().orElse(null);
                if (item != null && userPurchased + item.getQuantity() > purchaseLimit) {
                    log.error("购买数量超过限购限制：{}, purchased: {}, limit: {}", 
                            product.getName(), userPurchased + item.getQuantity(), purchaseLimit);
                    throw new BadRequestException("购买数量超过限购限制 (限购" + purchaseLimit + "件): " + product.getName());
                }
            }
        }
        
        String verificationCode = null;
        String verificationStatus = null;
        if ("pickup".equals(deliveryMethod) || "self_pickup".equals(deliveryMethod)) {
            verificationCode = generateVerificationCode();
            verificationStatus = "pending";
            log.info("Generated verification code for pickup order: {}", verificationCode);
        }
        
        String auditStatus = "approved";
        boolean hasPrescription = prescriptionUrl != null && !prescriptionUrl.isEmpty();
        if (hasPrescription) {
            auditStatus = "pending";
            log.info("Order requires prescription audit: {}", auditStatus);
        }
        
        BigDecimal extraFee = BigDecimal.ZERO;
        if (specialAttributes != null) {
            if (specialAttributes.contains("cold_chain")) {
                extraFee = extraFee.add(new BigDecimal("15.00"));
                log.info("Added cold chain fee: 15.00");
            }
            if (specialAttributes.contains("large_item")) {
                extraFee = extraFee.add(new BigDecimal("20.00"));
                log.info("Added large item fee: 20.00");
            }
        }
        
        ProductOrder order = new ProductOrder();
        order.setOrderNo("ORD" + System.currentTimeMillis());
        order.setUserId(user.getId());
        order.setMerchantId(merchantId);
        order.setTotalPrice(totalProductPrice.add(extraFee));
        order.setFreight(BigDecimal.ZERO);
        order.setStatus("pending");
        order.setPayMethod(request.getPaymentMethod());
        order.setRemark(request.getRemark());
        order.setShippingAddress(address != null ? formatAddress(address) : null);
        order.setIsLivePetOrder(hasLivePet);
        order.setDeliveryMethod(deliveryMethod);
        order.setCategoryId(categoryId);
        order.setTradeMode(tradeMode != null ? tradeMode : "direct");
        order.setSpecialAttributes(specialAttributes);
        order.setVerificationCode(verificationCode);
        order.setVerificationStatus(verificationStatus);
        order.setPrescriptionUrl(prescriptionUrl);
        order.setAuditStatus(auditStatus);
        order.setCustomInfo(customInfo);
        
        log.info("Inserting order: {}", order.getOrderNo());
        productOrderMapper.insert(order);
        
        if (verificationCode != null) {
            Merchant merchant = merchantMapper.selectById(merchantId);
            LocalDateTime expiresAt = LocalDateTime.now().plusHours(24);
            
            verificationCodeService.generateCode(
                order.getId(), 
                order.getOrderNo(), 
                userId, 
                merchantId, 
                "pickup",
                expiresAt
            );
            log.info("Created verification code record for order: {}", order.getId());
        }
        
        for (CreateOrderRequest.OrderItemRequest item : request.getItems()) {
            Product product = productMap.get(item.getProductId());
            
            ProductOrderItem orderItem = new ProductOrderItem();
            orderItem.setOrderId(order.getId());
            orderItem.setProductId(product.getId());
            orderItem.setQuantity(item.getQuantity());
            orderItem.setPrice(product.getPrice());
            productOrderItemMapper.insert(orderItem);
            
            product.setStock(product.getStock() - item.getQuantity());
            productMapper.updateById(product);
            log.info("Updated stock for product: {}, new stock: {}", product.getName(), product.getStock());
        }
        
        log.info("Order created successfully: {}, total: {}", order.getOrderNo(), order.getTotalPrice());
        return new CreateOrderResponse(order.getId(), order.getOrderNo());
    }
    
    public OrderPreviewDTO previewOrder(Integer userId, PreviewOrderRequest request) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Order items cannot be empty");
        }
        
        List<OrderPreviewItemDTO> previewItems = new ArrayList<>();
        BigDecimal productTotal = BigDecimal.ZERO;
        boolean hasLivePet = false;
        boolean hasRegularProduct = false;
        boolean hasPrescriptionRequired = false;
        boolean hasRegionalRestriction = false;
        BigDecimal extraFee = BigDecimal.ZERO;
        List<String> availableDeliveryMethods = new ArrayList<>();
        Set<String> restrictions = new HashSet<>();
        
        for (PreviewOrderRequest.OrderItemRequest item : request.getItems()) {
            Product product = productMapper.selectById(item.getProductId());
            if (product == null) {
                throw new ResourceNotFoundException("Product not found: " + item.getProductId());
            }
            
            if (!"enabled".equals(product.getStatus())) {
                throw new BadRequestException("Product is not available: " + product.getName());
            }
            
            BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            productTotal = productTotal.add(subtotal);
            
            boolean isLivePet = product.getPetType() != null && !product.getPetType().isEmpty();
            if (isLivePet) {
                hasLivePet = true;
            } else {
                hasRegularProduct = true;
            }
            
            if (Boolean.TRUE.equals(product.getPrescriptionRequired())) {
                hasPrescriptionRequired = true;
            }
            
            if (product.getRestrictedRegions() != null && !product.getRestrictedRegions().isEmpty()) {
                hasRegionalRestriction = true;
            }
            
            if (product.getSpecialAttributes() != null) {
                if (product.getSpecialAttributes().contains("cold_chain")) {
                    extraFee = extraFee.add(new BigDecimal("15.00"));
                }
                if (product.getSpecialAttributes().contains("large_item")) {
                    extraFee = extraFee.add(new BigDecimal("20.00"));
                }
            }
            
            if (product.getPurchaseLimit() != null && product.getPurchaseLimit() > 0) {
                int purchased = getUserPurchasedQuantity(product.getId(), userId);
                if (purchased + item.getQuantity() > product.getPurchaseLimit()) {
                    restrictions.add("商品 " + product.getName() + " 超出限购限制(限购" + product.getPurchaseLimit() + "件)");
                }
            }
            
            previewItems.add(OrderPreviewItemDTO.builder()
                    .productId(product.getId())
                    .productName(product.getName())
                    .productImage(product.getImage())
                    .price(product.getPrice())
                    .quantity(item.getQuantity())
                    .subtotal(subtotal)
                    .petType(product.getPetType())
                    .isLivePet(isLivePet)
                    .prescriptionRequired(Boolean.TRUE.equals(product.getPrescriptionRequired()))
                    .build());
        }
        
        String recommendedDeliveryMethod = resolveDeliveryMethod(hasLivePet, hasRegularProduct, null);
        availableDeliveryMethods = getAvailableDeliveryMethods(hasLivePet, hasRegularProduct);
        BigDecimal shippingFee = BigDecimal.ZERO;
        BigDecimal discount = BigDecimal.ZERO;
        BigDecimal totalAmount = productTotal.add(shippingFee).add(extraFee).subtract(discount);
        
        return OrderPreviewDTO.builder()
                .items(previewItems)
                .productTotal(productTotal)
                .shippingFee(shippingFee)
                .discount(discount)
                .extraFee(extraFee)
                .totalAmount(totalAmount)
                .hasLivePet(hasLivePet)
                .recommendedDeliveryMethod(recommendedDeliveryMethod)
                .availableDeliveryMethods(availableDeliveryMethods)
                .hasPrescriptionRequired(hasPrescriptionRequired)
                .hasRegionalRestriction(hasRegionalRestriction)
                .restrictions(new ArrayList<>(restrictions))
                .build();
    }
    
    @Transactional
    public PayResponse payOrder(Integer orderId, Integer userId, String payMethod) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to pay this order");
        }
        
        if (!"pending".equals(order.getStatus())) {
            throw new BadRequestException("Order cannot be paid in current status: " + order.getStatus());
        }
        
        order.setStatus("paid");
        order.setPayMethod(payMethod);
        order.setPaidAt(LocalDateTime.now());
        order.setTransactionId("TXN" + System.currentTimeMillis());
        productOrderMapper.updateById(order);
        
        return PayResponse.builder()
                .payId(order.getId())
                .qrCodeUrl(null)
                .redirectUrl(null)
                .expireTime(LocalDateTime.now().plusMinutes(30))
                .build();
    }
    
    public PayStatusResponse getPayStatus(Integer orderId, Integer userId) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to view this order");
        }
        
        String payStatus;
        switch (order.getStatus()) {
            case "pending":
                payStatus = "pending";
                break;
            case "paid":
            case "shipped":
            case "completed":
                payStatus = "success";
                break;
            case "cancelled":
                payStatus = "failed";
                break;
            default:
                payStatus = "pending";
        }
        
        return PayStatusResponse.builder()
                .orderId(order.getId())
                .payStatus(payStatus)
                .payTime(order.getPaidAt())
                .transactionId(order.getTransactionId())
                .build();
    }
    
    @Transactional
    public void cancelOrder(Integer orderId, Integer userId) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to cancel this order");
        }
        
        if (!Arrays.asList("pending", "paid").contains(order.getStatus())) {
            throw new BadRequestException("Order cannot be cancelled in current status: " + order.getStatus());
        }
        
        if ("paid".equals(order.getStatus())) {
            restoreStock(order.getId());
        }
        
        order.setStatus("cancelled");
        order.setCancelledAt(LocalDateTime.now());
        productOrderMapper.updateById(order);
    }
    
    @Transactional
    public void refundOrder(Integer orderId, Integer userId, String reason) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to refund this order");
        }
        
        if (!Arrays.asList("paid", "shipped").contains(order.getStatus())) {
            throw new BadRequestException("Order cannot be refunded in current status: " + order.getStatus());
        }
        
        restoreStock(order.getId());
        
        order.setStatus("cancelled");
        order.setCancelledAt(LocalDateTime.now());
        productOrderMapper.updateById(order);
    }
    
    @Transactional
    public void confirmReceive(Integer orderId, Integer userId) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to confirm this order");
        }
        
        if (!"shipped".equals(order.getStatus())) {
            throw new BadRequestException("Order cannot be confirmed in current status: " + order.getStatus());
        }
        
        order.setStatus("completed");
        order.setCompletedAt(LocalDateTime.now());
        productOrderMapper.updateById(order);
    }
    
    @Transactional
    public void deleteOrder(Integer orderId, Integer userId) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        if (!order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to delete this order");
        }
        
        if (!Arrays.asList("completed", "cancelled").contains(order.getStatus())) {
            throw new BadRequestException("Only completed or cancelled orders can be deleted");
        }
        
        LambdaQueryWrapper<ProductOrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrderItem::getOrderId, orderId);
        productOrderItemMapper.delete(wrapper);
        
        productOrderMapper.deleteById(orderId);
    }
    
    @Transactional
    public void batchCancel(List<Integer> ids, Integer userId) {
        for (Integer id : ids) {
            try {
                cancelOrder(id, userId);
            } catch (Exception e) {
            }
        }
    }
    
    @Transactional
    public void batchDelete(List<Integer> ids, Integer userId) {
        for (Integer id : ids) {
            try {
                deleteOrder(id, userId);
            } catch (Exception e) {
            }
        }
    }
    
    private void restoreStock(Integer orderId) {
        LambdaQueryWrapper<ProductOrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrderItem::getOrderId, orderId);
        List<ProductOrderItem> items = productOrderItemMapper.selectList(wrapper);
        
        for (ProductOrderItem item : items) {
            Product product = productMapper.selectById(item.getProductId());
            product.setStock(product.getStock() + item.getQuantity());
            productMapper.updateById(product);
        }
    }
    
    private String formatAddress(Address address) {
        return String.format("%s %s %s %s (%s %s)",
                address.getProvince(), address.getCity(), address.getDistrict(),
                address.getDetailAddress(), address.getContactName(), address.getPhone());
    }
    
    private String resolveDeliveryMethod(boolean hasLivePet, boolean hasRegularProduct, String requestedMethod) {
        if (hasLivePet && !hasRegularProduct) {
            return requestedMethod != null ? requestedMethod : "pet_specific_logistics";
        }
        if (hasLivePet && hasRegularProduct) {
            return "pet_specific_logistics";
        }
        return requestedMethod != null ? requestedMethod : "logistics";
    }
    
    private List<String> getAvailableDeliveryMethods(boolean hasLivePet, boolean hasRegularProduct) {
        List<String> methods = new ArrayList<>();
        if (hasLivePet && !hasRegularProduct) {
            methods.add("pet_specific_logistics");
            methods.add("pickup");
        } else if (hasLivePet && hasRegularProduct) {
            methods.add("pet_specific_logistics");
            methods.add("pickup");
        } else {
            methods.add("logistics");
            methods.add("pickup");
        }
        return methods;
    }
    
    private OrderDTO convertToDTO(ProductOrder order) {
        LambdaQueryWrapper<ProductOrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrderItem::getOrderId, order.getId());
        List<ProductOrderItem> items = productOrderItemMapper.selectList(wrapper);
        
        List<OrderItemDTO> itemDTOs = items.stream()
                .map(item -> {
                    Product product = productMapper.selectById(item.getProductId());
                    return OrderItemDTO.builder()
                            .id(item.getId())
                            .productId(item.getProductId())
                            .productName(product != null ? product.getName() : "Unknown Product")
                            .productImage(product != null ? product.getImage() : null)
                            .price(item.getPrice())
                            .quantity(item.getQuantity())
                            .subtotal(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                            .build();
                })
                .collect(Collectors.toList());
        
        return OrderDTO.builder()
                .id(order.getId())
                .orderNo(order.getOrderNo())
                .status(order.getStatus())
                .createTime(order.getCreatedAt())
                .payTime(order.getPaidAt())
                .shipTime(order.getShippedAt())
                .completeTime(order.getCompletedAt())
                .cancelTime(order.getCancelledAt())
                .totalPrice(order.getTotalPrice())
                .freight(order.getFreight())
                .payMethod(order.getPayMethod())
                .remark(order.getRemark())
                .items(itemDTOs)
                .build();
    }
    
    private OrderDTO convertToDetailDTO(ProductOrder order) {
        OrderDTO dto = convertToDTO(order);
        
        String[] addressParts = order.getShippingAddress().split("\\s+");
        OrderAddressDTO addressDTO = OrderAddressDTO.builder()
                .address(order.getShippingAddress())
                .build();
        dto.setAddress(addressDTO);
        
        List<OrderTimelineItemDTO> timeline = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        
        timeline.add(OrderTimelineItemDTO.builder()
                .status("created")
                .time(order.getCreatedAt() != null ? order.getCreatedAt().format(formatter) : null)
                .description("Order created")
                .build());
        
        if (order.getPaidAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("paid")
                    .time(order.getPaidAt().format(formatter))
                    .description("Payment completed")
                    .build());
        }
        
        if (order.getShippedAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("shipped")
                    .time(order.getShippedAt().format(formatter))
                    .description("Order shipped")
                    .build());
        }
        
        if (order.getCompletedAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("completed")
                    .time(order.getCompletedAt().format(formatter))
                    .description("Order completed")
                    .build());
        }
        
        if (order.getCancelledAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("cancelled")
                    .time(order.getCancelledAt().format(formatter))
                    .description("Order cancelled")
                    .build());
        }
        
        dto.setTimeline(timeline);
        return dto;
    }

    private int getUserPurchasedQuantity(Integer productId, Integer userId) {
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getUserId, userId)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"));
        List<ProductOrder> orders = productOrderMapper.selectList(orderWrapper);
        
        int total = 0;
        for (ProductOrder order : orders) {
            LambdaQueryWrapper<ProductOrderItem> itemWrapper = new LambdaQueryWrapper<>();
            itemWrapper.eq(ProductOrderItem::getOrderId, order.getId())
                       .eq(ProductOrderItem::getProductId, productId);
            List<ProductOrderItem> items = productOrderItemMapper.selectList(itemWrapper);
            for (ProductOrderItem item : items) {
                total += item.getQuantity();
            }
        }
        return total;
    }

    private boolean isRegionRestricted(String restrictedRegions, String userRegion) {
        if (restrictedRegions == null || restrictedRegions.isEmpty() || userRegion == null) {
            return false;
        }
        
        String[] regions = restrictedRegions.split(",");
        for (String region : regions) {
            if (region.trim().equals(userRegion)) {
                return true;
            }
        }
        return false;
    }

    private String generateVerificationCode() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        Random random = new Random();
        StringBuilder code = new StringBuilder("PET-");
        for (int i = 0; i < 8; i++) {
            code.append(chars.charAt(random.nextInt(chars.length())));
        }
        
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getVerificationCode, code.toString());
        while (productOrderMapper.selectCount(wrapper) > 0) {
            code = new StringBuilder("PET-");
            for (int i = 0; i < 8; i++) {
                code.append(chars.charAt(random.nextInt(chars.length())));
            }
            wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(ProductOrder::getVerificationCode, code.toString());
        }
        return code.toString();
    }

    public ProductOrder verifyOrder(Integer orderId, String code) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        if (order.getVerificationCode() == null || !order.getVerificationCode().equals(code)) {
            throw new BadRequestException("Verification code does not match");
        }
        
        if ("verified".equals(order.getVerificationStatus())) {
            throw new BadRequestException("Order already verified");
        }
        
        order.setVerificationStatus("verified");
        productOrderMapper.updateById(order);
        return order;
    }

    public Map<String, Object> getVerificationStatus(Integer orderId) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found");
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("verificationCode", order.getVerificationCode());
        result.put("verificationStatus", order.getVerificationStatus());
        return result;
    }

    public PageResponse<OrderDTO> getOrdersByCategory(Integer userId, Integer categoryId, String status,
            Integer page, Integer pageSize) {
        Page<ProductOrder> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getUserId, userId);
        if (categoryId != null) {
            wrapper.eq(ProductOrder::getCategoryId, categoryId);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ProductOrder::getStatus, status);
        }
        wrapper.orderByDesc(ProductOrder::getCreatedAt);
        IPage<ProductOrder> result = productOrderMapper.selectPage(orderPage, wrapper);
        List<OrderDTO> orders = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return PageResponse.<OrderDTO>builder()
                .data(orders)
                .total(result.getTotal())
                .page((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .totalPages((int) result.getPages())
                .build();
    }

    public PageResponse<OrderDTO> getOrdersByTradeMode(Integer userId, String tradeMode, String status,
            Integer page, Integer pageSize) {
        Page<ProductOrder> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getUserId, userId);
        if (tradeMode != null && !tradeMode.isEmpty()) {
            wrapper.eq(ProductOrder::getTradeMode, tradeMode);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ProductOrder::getStatus, status);
        }
        wrapper.orderByDesc(ProductOrder::getCreatedAt);
        IPage<ProductOrder> result = productOrderMapper.selectPage(orderPage, wrapper);
        List<OrderDTO> orders = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return PageResponse.<OrderDTO>builder()
                .data(orders)
                .total(result.getTotal())
                .page((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .totalPages((int) result.getPages())
                .build();
    }

    public PageResponse<OrderDTO> getOrdersByDeliveryMethod(Integer userId, String deliveryMethod, String status,
            Integer page, Integer pageSize) {
        Page<ProductOrder> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getUserId, userId);
        if (deliveryMethod != null && !deliveryMethod.isEmpty()) {
            wrapper.eq(ProductOrder::getDeliveryMethod, deliveryMethod);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ProductOrder::getStatus, status);
        }
        wrapper.orderByDesc(ProductOrder::getCreatedAt);
        IPage<ProductOrder> result = productOrderMapper.selectPage(orderPage, wrapper);
        List<OrderDTO> orders = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return PageResponse.<OrderDTO>builder()
                .data(orders)
                .total(result.getTotal())
                .page((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .totalPages((int) result.getPages())
                .build();
    }

    public PageResponse<OrderDTO> getOrdersByVerificationStatus(Integer userId, String verificationStatus,
            Integer page, Integer pageSize) {
        Page<ProductOrder> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getUserId, userId);
        if (verificationStatus != null && !verificationStatus.isEmpty()) {
            wrapper.eq(ProductOrder::getVerificationStatus, verificationStatus);
        }
        wrapper.orderByDesc(ProductOrder::getCreatedAt);
        IPage<ProductOrder> result = productOrderMapper.selectPage(orderPage, wrapper);
        List<OrderDTO> orders = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return PageResponse.<OrderDTO>builder()
                .data(orders)
                .total(result.getTotal())
                .page((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .totalPages((int) result.getPages())
                .build();
    }

    public PageResponse<OrderDTO> getMerchantOrdersWithFilters(Integer merchantId, String status, String keyword,
            Integer categoryId, String tradeMode, String deliveryMethod, String verificationStatus,
            LocalDateTime startDate, LocalDateTime endDate, Integer page, Integer pageSize) {
        Page<ProductOrder> orderPage = new Page<>(page, pageSize);
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getMerchantId, merchantId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(ProductOrder::getStatus, status);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(ProductOrder::getOrderNo, keyword);
        }
        if (categoryId != null) {
            wrapper.eq(ProductOrder::getCategoryId, categoryId);
        }
        if (tradeMode != null && !tradeMode.isEmpty()) {
            wrapper.eq(ProductOrder::getTradeMode, tradeMode);
        }
        if (deliveryMethod != null && !deliveryMethod.isEmpty()) {
            wrapper.eq(ProductOrder::getDeliveryMethod, deliveryMethod);
        }
        if (verificationStatus != null && !verificationStatus.isEmpty()) {
            wrapper.eq(ProductOrder::getVerificationStatus, verificationStatus);
        }
        if (startDate != null) {
            wrapper.ge(ProductOrder::getCreatedAt, startDate);
        }
        if (endDate != null) {
            wrapper.le(ProductOrder::getCreatedAt, endDate);
        }
        wrapper.orderByDesc(ProductOrder::getCreatedAt);
        IPage<ProductOrder> result = productOrderMapper.selectPage(orderPage, wrapper);
        List<OrderDTO> orders = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return PageResponse.<OrderDTO>builder()
                .data(orders)
                .total(result.getTotal())
                .page((int) result.getCurrent())
                .pageSize((int) result.getSize())
                .totalPages((int) result.getPages())
                .build();
    }

    public OrderDTO getOrderDetailWithNewFields(Integer orderId, Integer userId) {
        ProductOrder order = productOrderMapper.selectById(orderId);
        if (order == null) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        if (userId != null && !order.getUserId().equals(userId)) {
            throw new BadRequestException("You don't have permission to view this order");
        }
        OrderDTO dto = convertToDetailDTOWithNewFields(order);
        return dto;
    }

    private OrderDTO convertToDetailDTOWithNewFields(ProductOrder order) {
        OrderDTO dto = convertToDTO(order);
        
        String[] addressParts = order.getShippingAddress().split("\\s+");
        OrderAddressDTO addressDTO = OrderAddressDTO.builder()
                .address(order.getShippingAddress())
                .build();
        dto.setAddress(addressDTO);
        dto.setCategoryId(order.getCategoryId());
        dto.setTradeMode(order.getTradeMode());
        dto.setDeliveryMethod(order.getDeliveryMethod());
        dto.setIsLivePetOrder(order.getIsLivePetOrder());
        
        List<OrderTimelineItemDTO> timeline = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        
        timeline.add(OrderTimelineItemDTO.builder()
                .status("created")
                .time(order.getCreatedAt() != null ? order.getCreatedAt().format(formatter) : null)
                .description("Order created")
                .build());
        
        if (order.getPaidAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("paid")
                    .time(order.getPaidAt().format(formatter))
                    .description("Payment completed")
                    .build());
        }
        
        if (order.getShippedAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("shipped")
                    .time(order.getShippedAt().format(formatter))
                    .description("Order shipped")
                    .build());
        }
        
        if (order.getCompletedAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("completed")
                    .time(order.getCompletedAt().format(formatter))
                    .description("Order completed")
                    .build());
        }
        
        if (order.getCancelledAt() != null) {
            timeline.add(OrderTimelineItemDTO.builder()
                    .status("cancelled")
                    .time(order.getCancelledAt().format(formatter))
                    .description("Order cancelled")
                    .build());
        }
        
        dto.setTimeline(timeline);
        return dto;
    }
}
