package com.petshop.service.impl;

import com.petshop.service.CacheService;
import com.petshop.service.impl.CacheServiceImpl;


import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class CacheServiceImpl implements CacheService {

    @Override
    public <T> void put(String key, T value) {
        return null;
    }

    @Override
    public <T> void put(String key, T value, long expireAfterWriteMinutes) {
        return null;
    }

    @Override
    public <T> Optional<T> get(String key, Class<T> type) {
        return Optional.empty();
    }

    @Override
    public <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier) {
        return null;
    }

    @Override
    public <T> T getOrDefault(String key, Class<T> type, Supplier<T> supplier, long expireAfterWriteMinutes) {
        return null;
    }

    @Override
    public void evict(String key) {
        // TODO: implement
    }

    @Override
    public void clear() {
        // TODO: implement
    }

    @Override
    public boolean containsKey(String key) {
        return false;
    }

    @Override
    public long size() {
        return 0;
    }

    @Override
    public CacheStats getStats() {
        return null;
    }

    @Override
    public long increment(String key) {
        return 0;
    }

    @Override
    public long increment(String key, long delta) {
        return 0;
    }

    @Override
    public long decrement(String key) {
        return 0;
    }

    @Override
    public long decrement(String key, long delta) {
        return 0;
    }
}
