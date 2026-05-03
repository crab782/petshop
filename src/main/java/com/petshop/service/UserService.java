package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.UserDTO;
import com.petshop.entity.User;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.BusinessException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.UserMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.util.UUID;

@Slf4j
@Service
public class UserService {
    
    @Autowired
    private UserMapper userMapper;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Transactional
    @CacheEvict(value = {"users", "userByEmail", "userByPhone"}, allEntries = true)
    public User register(User user) {
        log.info("Registering new user: {}", user.getUsername());
        
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new BadRequestException("用户名不能为空");
        }
        
        if (user.getPassword() == null || user.getPassword().trim().isEmpty()) {
            throw new BadRequestException("密码不能为空");
        }
        
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(User::getUsername, user.getUsername());
        if (userMapper.selectCount(wrapper) > 0) {
            throw new BusinessException("用户名已存在");
        }
        
        if (user.getEmail() != null && !user.getEmail().trim().isEmpty()) {
            wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(User::getEmail, user.getEmail());
            if (userMapper.selectCount(wrapper) > 0) {
                throw new BusinessException("邮箱已被注册");
            }
        }
        
        if (user.getPhone() != null && !user.getPhone().trim().isEmpty()) {
            wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(User::getPhone, user.getPhone());
            if (userMapper.selectCount(wrapper) > 0) {
                throw new BusinessException("手机号已被注册");
            }
        }
        
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        
        userMapper.insert(user);
        log.info("User registered successfully: {}", user.getId());
        
        return user;
    }

    @Transactional(readOnly = true)
    public User login(String username, String password) {
        log.info("User login attempt: {}", username);
        
        if (username == null || username.trim().isEmpty()) {
            throw new BadRequestException("用户名不能为空");
        }
        
        if (password == null || password.trim().isEmpty()) {
            throw new BadRequestException("密码不能为空");
        }
        
        User user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getEmail, username));
        
        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            log.info("User login successful: {}", username);
            return user;
        }
        
        user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getUsername, username));
        
        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            log.info("User login successful: {}", username);
            return user;
        }
        
        user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getPhone, username));
        
        if (user != null && passwordEncoder.matches(password, user.getPassword())) {
            log.info("User login successful: {}", username);
            return user;
        }
        
        log.warn("User login failed: {}", username);
        return null;
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "userByEmail", key = "#email")
    public User findByEmail(String email) {
        return userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getEmail, email));
    }

    @Transactional(readOnly = true)
    @Cacheable(value = "userById", key = "#id")
    public User findById(Integer id) {
        if (id == null) {
            throw new BadRequestException("用户ID不能为空");
        }
        return userMapper.selectById(id);
    }

    @Transactional(readOnly = true)
    public List<User> findAll() {
        return userMapper.selectList(null);
    }

    @Transactional(readOnly = true)
    public Page<User> findAll(org.springframework.data.domain.Pageable pageable) {
        Page<User> mpPage = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(User::getCreatedAt);
        return userMapper.selectPage(mpPage, wrapper);
    }

    @Transactional
    @CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#user.id")
    public User update(User user) {
        if (user == null || user.getId() == null) {
            throw new BadRequestException("用户信息不完整");
        }
        
        User existingUser = userMapper.selectById(user.getId());
        if (existingUser == null) {
            throw new ResourceNotFoundException("用户不存在");
        }
        
        user.setUpdatedAt(LocalDateTime.now());
        userMapper.updateById(user);
        
        log.info("User updated: {}", user.getId());
        return user;
    }

    @Transactional
    @CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#id")
    public void delete(Integer id) {
        if (id == null) {
            throw new BadRequestException("用户ID不能为空");
        }
        
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new ResourceNotFoundException("用户不存在");
        }
        
        userMapper.deleteById(id);
        log.info("User deleted: {}", id);
    }
    
    @Transactional(readOnly = true)
    public UserDTO getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof UserDetails)) {
            throw new BadRequestException("未登录");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String username = userDetails.getUsername();

        User user = userMapper.selectByPhone(username);
        if (user == null) {
            user = userMapper.selectByEmail(username);
        }
        
        if (user == null) {
            user = userMapper.selectByUsername(username);
        }
        
        if (user == null) {
            throw new ResourceNotFoundException("用户不存在");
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
    
    @Transactional
    @CacheEvict(value = {"userById", "userByEmail", "userByPhone"}, key = "#result.id")
    public UserDTO updateCurrentUser(UserDTO userDTO) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new BadRequestException("未登录");
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof UserDetails)) {
            throw new BadRequestException("未登录");
        }

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        String username = userDetails.getUsername();

        User user = userMapper.selectByPhone(username);
        if (user == null) {
            user = userMapper.selectByEmail(username);
        }
        
        if (user == null) {
            user = userMapper.selectByUsername(username);
        }
        
        if (user == null) {
            throw new ResourceNotFoundException("用户不存在");
        }

        if (userDTO.getUsername() != null && !userDTO.getUsername().trim().isEmpty()) {
            LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(User::getUsername, userDTO.getUsername())
                   .ne(User::getId, user.getId());
            if (userMapper.selectCount(wrapper) > 0) {
                throw new BusinessException("用户名已被使用");
            }
            user.setUsername(userDTO.getUsername());
        }

        if (userDTO.getEmail() != null && !userDTO.getEmail().trim().isEmpty()) {
            LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(User::getEmail, userDTO.getEmail())
                   .ne(User::getId, user.getId());
            if (userMapper.selectCount(wrapper) > 0) {
                throw new BusinessException("邮箱已被使用");
            }
            user.setEmail(userDTO.getEmail());
        }

        if (userDTO.getPhone() != null && !userDTO.getPhone().trim().isEmpty()) {
            LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(User::getPhone, userDTO.getPhone())
                   .ne(User::getId, user.getId());
            if (userMapper.selectCount(wrapper) > 0) {
                throw new BusinessException("手机号已被使用");
            }
            user.setPhone(userDTO.getPhone());
        }

        if (userDTO.getAvatar() != null) {
            user.setAvatar(userDTO.getAvatar());
        }

        user.setUpdatedAt(LocalDateTime.now());
        userMapper.updateById(user);
        
        log.info("User profile updated: {}", user.getId());

        return UserDTO.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .avatar(user.getAvatar())
                .role("user")
                .build();
    }
    
    @Transactional(readOnly = true)
    public User findByPhone(String phone) {
        if (phone == null || phone.trim().isEmpty()) {
            return null;
        }
        return userMapper.selectByPhone(phone);
    }
    
    @Transactional(readOnly = true)
    public User findByUsername(String username) {
        if (username == null || username.trim().isEmpty()) {
            return null;
        }
        return userMapper.selectByUsername(username);
    }

    @Transactional
    public String uploadAvatar(MultipartFile file) {
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        return "/uploads/avatars/" + fileName;
    }

    @Transactional(readOnly = true)
    public List<com.petshop.dto.PetDTO> getPets() {
        return List.of();
    }

    @Transactional
    public com.petshop.dto.PetDTO addPet(com.petshop.dto.PetDTO petDTO) {
        return petDTO;
    }

    @Transactional
    public com.petshop.dto.PetDTO updatePet(Long id, com.petshop.dto.PetDTO petDTO) {
        return petDTO;
    }

    @Transactional
    public void deletePet(Long id) {
    }

    @Transactional(readOnly = true)
    public List<com.petshop.dto.AddressDTO> getAddresses() {
        return List.of();
    }

    @Transactional
    public com.petshop.dto.AddressDTO addAddress(com.petshop.dto.AddressDTO addressDTO) {
        return addressDTO;
    }

    @Transactional
    public com.petshop.dto.AddressDTO updateAddress(Long id, com.petshop.dto.AddressDTO addressDTO) {
        return addressDTO;
    }

    @Transactional
    public void deleteAddress(Long id) {
    }

    @Transactional
    public void setDefaultAddress(Long id) {
    }

    @Transactional(readOnly = true)
    public List<com.petshop.dto.FavoriteDTO> getFavorites() {
        return List.of();
    }

    @Transactional
    public void addFavorite(Long itemId) {
    }

    @Transactional
    public void removeFavorite(Long itemId) {
    }
}
