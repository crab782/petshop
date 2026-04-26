package com.petshop.integration;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Address;
import com.petshop.entity.Merchant;
import com.petshop.entity.Product;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.User;
import com.petshop.mapper.AddressMapper;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Component
public class ProductOrderFixtures {

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private AddressMapper addressMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    private final List<Integer> createdMerchantIds = new ArrayList<>();
    private final List<Integer> createdProductIds = new ArrayList<>();
    private final List<Integer> createdUserIds = new ArrayList<>();
    private final List<Integer> createdAddressIds = new ArrayList<>();
    private final List<Integer> createdOrderIds = new ArrayList<>();

    public Merchant createTestMerchant() {
        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
        Merchant merchant = new Merchant();
        merchant.setName("Test Merchant " + uniqueSuffix);
        merchant.setContactPerson("Contact Person");
        merchant.setPhone("138" + uniqueSuffix);
        merchant.setEmail("merchant." + uniqueSuffix + "@test.com");
        merchant.setPassword("$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH");
        merchant.setAddress("Test Address");
        merchant.setLogo("https://example.com/logo.png");
        merchant.setStatus("approved");
        merchantMapper.insert(merchant);
        createdMerchantIds.add(merchant.getId());
        return merchant;
    }

    public Product createTestProduct(Merchant merchant) {
        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
        Product product = new Product();
        product.setMerchantId(merchant.getId());
        product.setName("Test Product " + uniqueSuffix);
        product.setDescription("Test product description");
        product.setPrice(new BigDecimal("99.99"));
        product.setStock(100);
        product.setImage("https://example.com/product.png");
        product.setStatus("enabled");
        product.setCategory("Test Category");
        productMapper.insert(product);
        createdProductIds.add(product.getId());
        return product;
    }

    public User createTestUser() {
        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
        User user = new User();
        user.setUsername("testuser" + uniqueSuffix);
        user.setEmail("user." + uniqueSuffix + "@test.com");
        user.setPassword("$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iAt6Z5EH");
        user.setPhone("139" + uniqueSuffix);
        user.setAvatar("https://example.com/avatar.png");
        user.setStatus("active");
        userMapper.insert(user);
        createdUserIds.add(user.getId());
        return user;
    }

    public Address createTestAddress(User user) {
        Address address = new Address();
        address.setUserId(user.getId());
        address.setContactName("Contact Name");
        address.setPhone(user.getPhone());
        address.setProvince("Province");
        address.setCity("City");
        address.setDistrict("District");
        address.setDetailAddress("Detail Address");
        address.setIsDefault(true);
        addressMapper.insert(address);
        createdAddressIds.add(address.getId());
        return address;
    }

    public ProductOrder createTestOrder(User user, Merchant merchant, Product product, Address address) {
        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
        ProductOrder order = new ProductOrder();
        order.setOrderNo("ORD" + System.currentTimeMillis() + uniqueSuffix);
        order.setUserId(user.getId());
        order.setMerchantId(merchant.getId());
        order.setTotalPrice(product.getPrice());
        order.setFreight(BigDecimal.ZERO);
        order.setStatus("pending");
        order.setRemark("Test order remark");
        order.setShippingAddress(address.getProvince() + address.getCity() + address.getDistrict() + address.getDetailAddress());
        productOrderMapper.insert(order);
        createdOrderIds.add(order.getId());
        return order;
    }

    public void cleanupTestData() {
        if (!createdOrderIds.isEmpty()) {
            productOrderMapper.delete(new LambdaQueryWrapper<ProductOrder>()
                    .in(ProductOrder::getId, createdOrderIds));
            createdOrderIds.clear();
        }
        if (!createdProductIds.isEmpty()) {
            productMapper.delete(new LambdaQueryWrapper<Product>()
                    .in(Product::getId, createdProductIds));
            createdProductIds.clear();
        }
        if (!createdMerchantIds.isEmpty()) {
            merchantMapper.delete(new LambdaQueryWrapper<Merchant>()
                    .in(Merchant::getId, createdMerchantIds));
            createdMerchantIds.clear();
        }
        if (!createdAddressIds.isEmpty()) {
            addressMapper.delete(new LambdaQueryWrapper<Address>()
                    .in(Address::getId, createdAddressIds));
            createdAddressIds.clear();
        }
        if (!createdUserIds.isEmpty()) {
            userMapper.delete(new LambdaQueryWrapper<User>()
                    .in(User::getId, createdUserIds));
            createdUserIds.clear();
        }
    }
}
