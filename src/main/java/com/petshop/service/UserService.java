package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.UserDTO;
import com.petshop.entity.User;
import com.petshop.mapper.UserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {
    @Autowired
    private UserMapper userMapper;
    @Autowired
    private PasswordEncoder passwordEncoder;

    @CacheEvict(value = {"users", "userByEmail", "userByPhone"}, allEntries = true)
    public User register(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        userMapper.insert(user);
        return user;
    }

    public User login(String email, String password) {
        User user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getEmail, email));
        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }
        user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getUsername, email));
        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            return user;
        }
        return null;
    }

    @Cacheable(value = "userByEmail", key = "#email")
    public User findByEmail(String email) {
        return userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getEmail, email));
    }

    @Cacheable(value = "userById", key = "#id")
    public User findById(Integer id) {
        return userMapper.selectById(id);
    }

    public List<User> findAll() {
        return userMapper.selectList(null);
    }

    public com.baomidou.mybatisplus.extension.plugins.pagination.Page<User> findAll(org.springframework.data.domain.Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<User> mpPage = new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(User::getCreatedAt);
        return userMapper.selectPage(mpPage, wrapper);
    }

    @CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#user.id")
    public User update(User user) {
        userMapper.updateById(user);
        return user;
    }

    @CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#id")
    public void delete(Integer id) {
        userMapper.deleteById(id);
    }
    
    public UserDTO getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new com.petshop.exception.BadRequestException("未登录");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userMapper.selectByPhone(phone);
        if (user == null) {
            user = userMapper.selectByEmail(phone);
        }
        
        if (user == null) {
            throw new com.petshop.exception.ResourceNotFoundException("用户不存在");
        }

        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
    }
    
    @CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#result.id")
    public UserDTO updateCurrentUser(UserDTO userDTO) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new com.petshop.exception.BadRequestException("未登录");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String phone = userDetails.getUsername();

        User user = userMapper.selectByPhone(phone);
        if (user == null) {
            user = userMapper.selectByEmail(phone);
        }
        
        if (user == null) {
            throw new com.petshop.exception.ResourceNotFoundException("用户不存在");
        }

        if (userDTO.getUsername() != null && !userDTO.getUsername().isEmpty()) {
            user.setUsername(userDTO.getUsername());
        }

        if (userDTO.getEmail() != null && !userDTO.getEmail().isEmpty()) {
            user.setEmail(userDTO.getEmail());
        }

        if (userDTO.getPhone() != null && !userDTO.getPhone().isEmpty()) {
            LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(User::getPhone, userDTO.getPhone())
                   .ne(User::getId, user.getId());
            if (userMapper.selectCount(wrapper) > 0) {
                throw new com.petshop.exception.BadRequestException("手机号已被使用");
            }
            user.setPhone(userDTO.getPhone());
        }

        if (userDTO.getAvatar() != null) {
            user.setAvatar(userDTO.getAvatar());
        }

        user.setUpdatedAt(java.time.LocalDateTime.now());
        userMapper.updateById(user);

        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
    }
}
