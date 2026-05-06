package com.petshop.service.impl;

import com.petshop.entity.Cart;
import com.petshop.entity.Product;
import com.petshop.entity.User;
import com.petshop.service.impl.CartServiceImpl;


import com.petshop.service.CartService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class CartServiceImpl implements CartService {

    @Override
    public List<Cart> getCartByUser(User user) {
        return List.of();
    }

    @Override
    public Cart addToCart(User user, Product product, Integer quantity, Integer petTypeId, String customInfo) {
        return null;
    }

    @Override
    public Cart updateCartItem(User user, Integer cartId, Integer quantity) {
        return null;
    }

    @Override
    public void removeFromCart(User user, Integer cartId) {
        // TODO: implement
    }

    @Override
    public void batchRemoveFromCart(User user, List<Integer> cartIds) {
        // TODO: implement
    }

    @Override
    public void clearCart(User user) {
        // TODO: implement
    }

    @Override
    public Map<String, Object> validateCartItems(User user) {
        return Map.of();
    }

    @Override
    public boolean isMixedCart(List<Cart> cartItems) {
        return false;
    }
}
