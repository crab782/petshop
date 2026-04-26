package com.petshop.service;

import com.petshop.entity.Cart;
import com.petshop.entity.User;
import com.petshop.entity.Product;

import java.util.List;
import java.util.Map;

public interface CartService {
    List<Cart> getCartByUser(User user);
    List<Cart> getCartByType(Integer userId, String productType);
    Cart addToCart(User user, Product product, Integer quantity);
    Cart updateCartItem(User user, Integer cartId, Integer quantity);
    void removeFromCart(User user, Integer cartId);
    void batchRemoveFromCart(User user, List<Integer> cartIds);
    void clearCart(User user);
    Map<String, Object> validateSameProductType(List<Integer> cartItemIds);
}