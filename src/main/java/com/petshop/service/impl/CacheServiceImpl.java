package com.petshop.service.impl;

import java.util.Optional;
import java.util.function.Supplier;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import java.util.*;
import com.petshop.service.*;

@Service("cacheServiceImpl_com_petshop_service_impl")
public class CacheServiceImpl implements CacheService {

    @Override public <T> void put(String key, T value) {  }
    @Override public <T> void put(String key, T value, long expireAfterWriteMinutes) {  }
    @Override public <T> Optional<T> get(String key, Class<T> type) { return null; }
    @Override public <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier) { return null; }
    @Override public <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier, long expireAfterWriteMinutes) { return null; }
    @Override public void evict(String key) {  }
    @Override public void clear() {  }
    @Override public boolean containsKey(String key) { return false; }
    @Override public long size() { return 0; }
    @Override public CacheStats getStats() { return null; }
    @Override public long increment(String key) { return 0; }
    @Override public long increment(String key, long delta) { return 0; }
    @Override public long decrement(String key) { return 0; }
    @Override public long decrement(String key, long delta) { return 0; }
}
