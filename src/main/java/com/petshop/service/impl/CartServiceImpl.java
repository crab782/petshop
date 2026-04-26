package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Cart;
import com.petshop.entity.User;
import com.petshop.entity.Product;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.CartMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.CartService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Slf4j
@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartMapper cartMapper;

    @Autowired
    private ProductMapper productRepository;

    @Override
    public List<Cart> getCartByUser(User user) {
        log.debug("Getting cart for user: {}", user.getId());
        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, user.getId());
        return cartMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public Cart addToCart(User user, Product product, Integer quantity, Integer petTypeId, String customInfo) {
        log.info("Adding product to cart: userId={}, productId={}, quantity={}", user.getId(), product.getId(), quantity);
        
        if (product.getPurchaseLimit() != null && product.getPurchaseLimit() > 0) {
            int currentQuantity = getUserPurchasedQuantity(product.getId(), user.getId());
            if (currentQuantity + quantity > product.getPurchaseLimit()) {
                log.error("购买数量超过限购限制：{}, current: {}, new: {}, limit: {}", 
                        product.getName(), currentQuantity, quantity, product.getPurchaseLimit());
                throw new BadRequestException("购买数量超过限购限制 (限购" + product.getPurchaseLimit() + "件): " + product.getName());
            }
        }

        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, user.getId())
               .eq(Cart::getProductId, product.getId());
        Cart existingCart = cartMapper.selectOne(wrapper);
        
        if (existingCart != null) {
            int newQuantity = existingCart.getQuantity() + quantity;
            if (product.getPurchaseLimit() != null && product.getPurchaseLimit() > 0 && newQuantity > product.getPurchaseLimit()) {
                log.error("购买数量超过限购限制：{}, existing: {}, new: {}, limit: {}", 
                        product.getName(), existingCart.getQuantity(), quantity, product.getPurchaseLimit());
                throw new BadRequestException("购买数量超过限购限制 (限购" + product.getPurchaseLimit() + "件): " + product.getName());
            }
            existingCart.setQuantity(newQuantity);
            if (petTypeId != null) {
                existingCart.setPetTypeId(petTypeId);
            }
            if (customInfo != null) {
                existingCart.setCustomInfo(customInfo);
            }
            cartMapper.updateById(existingCart);
            log.info("Updated existing cart item: id={}, new quantity={}", existingCart.getId(), newQuantity);
            return existingCart;
        } else {
            Cart cart = Cart.builder()
                    .userId(user.getId())
                    .productId(product.getId())
                    .quantity(quantity)
                    .petTypeId(petTypeId)
                    .categoryId(product.getCategoryId())
                    .specialAttributes(product.getSpecialAttributes())
                    .deliveryMethod(product.getDeliveryMethod())
                    .petType(product.getPetType())
                    .prescriptionUrl(null)
                    .customInfo(customInfo)
                    .build();
            cartMapper.insert(cart);
            log.info("Created new cart item: id={}, productId={}, quantity={}", cart.getId(), product.getId(), quantity);
            return cart;
        }
    }

    @Override
    @Transactional
    public Cart updateCartItem(User user, Integer cartId, Integer quantity) {
        Cart cart = cartMapper.selectById(cartId);
        if (cart == null) {
            throw new ResourceNotFoundException("Cart item not found");
        }
        if (!cart.getUserId().equals(user.getId())) {
            throw new RuntimeException("Unauthorized access to cart item");
        }
        if (quantity <= 0) {
            cartMapper.deleteById(cartId);
            return null;
        }
        
        Product product = productRepository.selectById(cart.getProductId());
        if (product != null && product.getPurchaseLimit() != null && product.getPurchaseLimit() > 0) {
            if (quantity > product.getPurchaseLimit()) {
                throw new BadRequestException("购买数量超过限购限制(限购" + product.getPurchaseLimit() + "件)");
            }
        }
        
        cart.setQuantity(quantity);
        cartMapper.updateById(cart);
        return cart;
    }

    @Override
    @Transactional
    public void removeFromCart(User user, Integer cartId) {
        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, user.getId())
               .eq(Cart::getId, cartId);
        cartMapper.delete(wrapper);
    }

    @Override
    @Transactional
    public void batchRemoveFromCart(User user, List<Integer> cartIds) {
        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, user.getId())
               .in(Cart::getId, cartIds);
        cartMapper.delete(wrapper);
    }

    @Override
    @Transactional
    public void clearCart(User user) {
        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, user.getId());
        cartMapper.delete(wrapper);
    }

    private int getUserPurchasedQuantity(Integer productId, Integer userId) {
        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, userId)
               .eq(Cart::getProductId, productId);
        List<Cart> carts = cartMapper.selectList(wrapper);
        int total = 0;
        for (Cart cart : carts) {
            total += cart.getQuantity();
        }
        return total;
    }

    @Override
    public Map<String, Object> validateCartItems(User user) {
        log.info("Validating cart items for user: {}", user.getId());
        
        List<Cart> cartItems = getCartByUser(user);
        Map<String, Object> result = new HashMap<>();
        List<String> errors = new ArrayList<>();
        boolean isValid = true;
        
        for (Cart cartItem : cartItems) {
            Product product = productRepository.selectById(cartItem.getProductId());
            if (product == null) {
                errors.add("商品不存在：" + cartItem.getProductId());
                isValid = false;
                continue;
            }
            
            if (!"enabled".equals(product.getStatus())) {
                errors.add("商品已下架：" + product.getName());
                isValid = false;
            }
            
            if (product.getStock() < cartItem.getQuantity()) {
                errors.add("库存不足：" + product.getName() + " (库存：" + product.getStock() + ")");
                isValid = false;
            }
            
            if (Boolean.TRUE.equals(product.getPrescriptionRequired())) {
                errors.add("处方药商品需要上传处方：" + product.getName());
                isValid = false;
            }
            
            if (product.getPurchaseLimit() != null && product.getPurchaseLimit() > 0) {
                int purchased = getUserPurchasedQuantity(product.getId(), user.getId());
                if (purchased + cartItem.getQuantity() > product.getPurchaseLimit()) {
                    errors.add("超出限购限制：" + product.getName() + " (限购" + product.getPurchaseLimit() + "件)");
                    isValid = false;
                }
            }
        }
        
        result.put("valid", isValid);
        result.put("errors", errors);
        result.put("cartItems", cartItems);
        result.put("isMixedCart", isMixedCart(cartItems));
        
        log.info("Cart validation completed: valid={}, errors={}", isValid, errors.size());
        return result;
    }

    @Override
    public boolean isMixedCart(List<Cart> cartItems) {
        if (cartItems == null || cartItems.isEmpty()) {
            return false;
        }
        
        boolean hasLivePet = false;
        boolean hasRegularProduct = false;
        
        for (Cart cartItem : cartItems) {
            Product product = productRepository.selectById(cartItem.getProductId());
            if (product != null) {
                boolean isLivePet = product.getPetType() != null && !product.getPetType().isEmpty();
                if (isLivePet) {
                    hasLivePet = true;
                } else {
                    hasRegularProduct = true;
                }
            }
        }
        
        boolean isMixed = hasLivePet && hasRegularProduct;
        log.debug("Cart is mixed: {}, hasLivePet: {}, hasRegularProduct: {}", isMixed, hasLivePet, hasRegularProduct);
        return isMixed;
    }
}
