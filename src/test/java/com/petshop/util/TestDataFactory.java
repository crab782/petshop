package com.petshop.util;

import com.petshop.entity.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

public final class TestDataFactory {

    private TestDataFactory() {
    }

    public static User createUser() {
        User user = new User();
        user.setId(1);
        user.setUsername("testuser");
        user.setEmail("test@example.com");
        user.setPassword("encodedPassword");
        user.setPhone("13800138000");
        user.setAvatar("https://example.com/avatar.jpg");
        user.setStatus("active");
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        return user;
    }

    public static User createUser(String username, String email) {
        User user = createUser();
        user.setUsername(username);
        user.setEmail(email);
        return user;
    }

    public static List<User> createUserList() {
        User user1 = createUser("user1", "user1@example.com");
        user1.setId(1);
        User user2 = createUser("user2", "user2@example.com");
        user2.setId(2);
        User user3 = createUser("user3", "user3@example.com");
        user3.setId(3);
        return Arrays.asList(user1, user2, user3);
    }

    public static Merchant createMerchant() {
        Merchant merchant = new Merchant();
        merchant.setId(1);
        merchant.setName("Test Merchant");
        merchant.setEmail("merchant@example.com");
        merchant.setPhone("13900139000");
        merchant.setStatus("active");
        merchant.setCreatedAt(LocalDateTime.now());
        merchant.setUpdatedAt(LocalDateTime.now());
        return merchant;
    }

    public static Product createProduct() {
        Product product = new Product();
        product.setId(1);
        product.setName("Test Product");
        product.setDescription("Test Description");
        product.setPrice(new BigDecimal("99.99"));
        product.setStock(100);
        product.setStatus("active");
        product.setCreatedAt(LocalDateTime.now());
        product.setUpdatedAt(LocalDateTime.now());
        return product;
    }

    public static Product createProduct(String name, BigDecimal price, Integer stock) {
        Product product = createProduct();
        product.setName(name);
        product.setPrice(price);
        product.setStock(stock);
        return product;
    }

    public static List<Product> createProductList() {
        Product product1 = createProduct("Product 1", new BigDecimal("10.00"), 50);
        product1.setId(1);
        Product product2 = createProduct("Product 2", new BigDecimal("20.00"), 100);
        product2.setId(2);
        Product product3 = createProduct("Product 3", new BigDecimal("30.00"), 150);
        product3.setId(3);
        return Arrays.asList(product1, product2, product3);
    }

    public static Order createOrder() {
        Order order = new Order();
        order.setId(1L);
        order.setOrderNo("ORD202401010001");
        order.setUserId(1);
        order.setTotalAmount(new BigDecimal("199.99"));
        order.setStatus("pending");
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        return order;
    }

    public static Order createOrder(String orderNo, String status, BigDecimal totalAmount) {
        Order order = createOrder();
        order.setOrderNo(orderNo);
        order.setStatus(status);
        order.setTotalAmount(totalAmount);
        return order;
    }

    public static Pet createPet() {
        Pet pet = new Pet();
        pet.setId(1);
        pet.setName("Test Pet");
        pet.setSpecies("Dog");
        pet.setBreed("Golden Retriever");
        pet.setAge(2);
        pet.setGender("Male");
        pet.setUserId(1);
        pet.setCreatedAt(LocalDateTime.now());
        pet.setUpdatedAt(LocalDateTime.now());
        return pet;
    }

    public static Pet createPet(String name, String species, String breed) {
        Pet pet = createPet();
        pet.setName(name);
        pet.setSpecies(species);
        pet.setBreed(breed);
        return pet;
    }

    public static Appointment createAppointment() {
        Appointment appointment = new Appointment();
        appointment.setId(1);
        appointment.setUserId(1);
        appointment.setMerchantId(1);
        appointment.setServiceId(1);
        appointment.setAppointmentTime(LocalDateTime.now().plusDays(1));
        appointment.setStatus("pending");
        appointment.setCreatedAt(LocalDateTime.now());
        appointment.setUpdatedAt(LocalDateTime.now());
        return appointment;
    }

    public static Appointment createAppointment(Integer userId, Integer merchantId, String status) {
        Appointment appointment = createAppointment();
        appointment.setUserId(userId);
        appointment.setMerchantId(merchantId);
        appointment.setStatus(status);
        return appointment;
    }

    public static Category createCategory() {
        Category category = new Category();
        category.setId(1);
        category.setName("Test Category");
        category.setDescription("Test Description");
        category.setParentId(0);
        category.setSort(1);
        category.setStatus("active");
        category.setCreatedAt(LocalDateTime.now());
        category.setUpdatedAt(LocalDateTime.now());
        return category;
    }

    public static Category createCategory(String name, Integer parentId) {
        Category category = createCategory();
        category.setName(name);
        category.setParentId(parentId);
        return category;
    }

    public static Review createReview() {
        Review review = new Review();
        review.setId(1);
        review.setUserId(1);
        review.setProductId(1);
        review.setRating(5);
        review.setContent("Great product!");
        review.setStatus("active");
        review.setCreatedAt(LocalDateTime.now());
        review.setUpdatedAt(LocalDateTime.now());
        return review;
    }

    public static Review createReview(Integer rating, String content) {
        Review review = createReview();
        review.setRating(rating);
        review.setContent(content);
        return review;
    }

    public static Cart createCart() {
        Cart cart = new Cart();
        cart.setId(1);
        cart.setUserId(1);
        cart.setProductId(1);
        cart.setQuantity(2);
        cart.setSelected(true);
        cart.setCreatedAt(LocalDateTime.now());
        cart.setUpdatedAt(LocalDateTime.now());
        return cart;
    }

    public static Cart createCart(Integer userId, Integer productId, Integer quantity) {
        Cart cart = createCart();
        cart.setUserId(userId);
        cart.setProductId(productId);
        cart.setQuantity(quantity);
        return cart;
    }

    public static Address createAddress() {
        Address address = new Address();
        address.setId(1);
        address.setUserId(1);
        address.setReceiverName("Test Receiver");
        address.setReceiverPhone("13800138000");
        address.setProvince("Beijing");
        address.setCity("Beijing");
        address.setDistrict("Chaoyang");
        address.setDetailAddress("Test Address 123");
        address.setIsDefault(true);
        address.setCreatedAt(LocalDateTime.now());
        address.setUpdatedAt(LocalDateTime.now());
        return address;
    }

    public static Address createAddress(String receiverName, String phone, String detailAddress) {
        Address address = createAddress();
        address.setReceiverName(receiverName);
        address.setReceiverPhone(phone);
        address.setDetailAddress(detailAddress);
        return address;
    }

    public static Notification createNotification() {
        Notification notification = new Notification();
        notification.setId(1);
        notification.setUserId(1);
        notification.setTitle("Test Notification");
        notification.setContent("This is a test notification");
        notification.setType("system");
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        return notification;
    }

    public static Notification createNotification(String title, String content, String type) {
        Notification notification = createNotification();
        notification.setTitle(title);
        notification.setContent(content);
        notification.setType(type);
        return notification;
    }

    public static OaTask createOaTask() {
        OaTask task = new OaTask();
        task.setId(1);
        task.setTitle("Test Task");
        task.setDescription("Test Description");
        task.setAssigneeId(1);
        task.setStatus("pending");
        task.setPriority("medium");
        task.setDueDate(LocalDateTime.now().plusDays(7));
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        return task;
    }

    public static OaTask createOaTask(String title, String status, String priority) {
        OaTask task = createOaTask();
        task.setTitle(title);
        task.setStatus(status);
        task.setPriority(priority);
        return task;
    }

    public static OaApproval createOaApproval() {
        OaApproval approval = new OaApproval();
        approval.setId(1);
        approval.setTitle("Test Approval");
        approval.setType("leave");
        approval.setApplicantId(1);
        approval.setStatus("pending");
        approval.setCreatedAt(LocalDateTime.now());
        approval.setUpdatedAt(LocalDateTime.now());
        return approval;
    }

    public static OaApproval createOaApproval(String title, String type, String status) {
        OaApproval approval = createOaApproval();
        approval.setTitle(title);
        approval.setType(type);
        approval.setStatus(status);
        return approval;
    }

    public static OaDocument createOaDocument() {
        OaDocument document = new OaDocument();
        document.setId(1);
        document.setTitle("Test Document");
        document.setContent("Test Content");
        document.setAuthorId(1);
        document.setStatus("draft");
        document.setCreatedAt(LocalDateTime.now());
        document.setUpdatedAt(LocalDateTime.now());
        return document;
    }

    public static OaDocument createOaDocument(String title, String content, String status) {
        OaDocument document = createOaDocument();
        document.setTitle(title);
        document.setContent(content);
        document.setStatus(status);
        return document;
    }
}
