package com.petshop.service;

import com.petshop.entity.Cart;
import com.petshop.entity.User;
import com.petshop.entity.Product;

import java.util.List;
import java.util.Map;

public interface CartService {
    List<Cart> getCartByUser(User user);
    Cart addToCart(User user, Product product, Integer quantity, Integer petTypeId, String customInfo);
    Cart updateCartItem(User user, Integer cartId, Integer quantity);
    void removeFromCart(User user, Integer cartId);
    void batchRemoveFromCart(User user, List<Integer> cartIds);
    void clearCart(User user);
    
    Map<String, Object> validateCartItems(User user);
    boolean isMixedCart(List<Cart> cartItems);
}