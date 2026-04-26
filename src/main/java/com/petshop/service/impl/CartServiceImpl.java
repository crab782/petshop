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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CartServiceImpl implements CartService {

    @Autowired
    private CartMapper cartMapper;

    @Autowired
    private ProductMapper productRepository;

    @Override
    public List<Cart> getCartByUser(User user) {
        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, user.getId());
        return cartMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public Cart addToCart(User user, Product product, Integer quantity, Integer petTypeId, String customInfo) {
        if (product.getPurchaseLimit() != null && product.getPurchaseLimit() > 0) {
            int currentQuantity = getUserPurchasedQuantity(product.getId(), user.getId());
            if (currentQuantity + quantity > product.getPurchaseLimit()) {
                throw new BadRequestException("购买数量超过限购限制(限购" + product.getPurchaseLimit() + "件): " + product.getName());
            }
        }

        LambdaQueryWrapper<Cart> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Cart::getUserId, user.getId())
               .eq(Cart::getProductId, product.getId());
        Cart existingCart = cartMapper.selectOne(wrapper);
        
        if (existingCart != null) {
            int newQuantity = existingCart.getQuantity() + quantity;
            if (product.getPurchaseLimit() != null && product.getPurchaseLimit() > 0 && newQuantity > product.getPurchaseLimit()) {
                throw new BadRequestException("购买数量超过限购限制(限购" + product.getPurchaseLimit() + "件): " + product.getName());
            }
            existingCart.setQuantity(newQuantity);
            if (petTypeId != null) {
                existingCart.setPetTypeId(petTypeId);
            }
            if (customInfo != null) {
                existingCart.setCustomInfo(customInfo);
            }
            cartMapper.updateById(existingCart);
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
}
