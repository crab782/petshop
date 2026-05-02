package com.petshop.service.audit;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Slf4j
@Service
public class AbnormalLoginDetectionService {

    private final Map<String, Integer> loginFailCount = new ConcurrentHashMap<>();
    private final Map<String, Long> lastFailTime = new ConcurrentHashMap<>();
    private final Map<String, Boolean> ipBlacklist = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime> blacklistTime = new ConcurrentHashMap<>();
    private final Map<Integer, String> userLastLoginIp = new ConcurrentHashMap<>();
    private final Map<Integer, List<String>> userLoginHistory = new ConcurrentHashMap<>();

    private static final int MAX_FAIL_COUNT = 5;
    private static final long FAIL_WINDOW_MS = 15 * 60 * 1000;
    private static final long BLACKLIST_DURATION_MS = 30 * 60 * 1000;

    public boolean isLoginAllowed(String username, String ipAddress) {
        if (isIPBlacklisted(ipAddress)) {
            log.warn("Login blocked - IP is blacklisted: {}", ipAddress);
            return false;
        }

        String key = username + ":" + ipAddress;
        Integer failCount = loginFailCount.get(key);

        if (failCount != null && failCount >= MAX_FAIL_COUNT) {
            Long lastFail = lastFailTime.get(key);
            if (lastFail != null && System.currentTimeMillis() - lastFail < FAIL_WINDOW_MS) {
                log.warn("Login blocked - Too many failed attempts for: {}", key);
                return false;
            } else {
                loginFailCount.remove(key);
                lastFailTime.remove(key);
            }
        }

        return true;
    }

    public void recordLoginSuccess(String username, String ipAddress) {
        String key = username + ":" + ipAddress;
        loginFailCount.remove(key);
        lastFailTime.remove(key);
        log.info("Login success recorded for: {}", key);
    }

    public void recordLoginFailure(String username, String ipAddress) {
        String key = username + ":" + ipAddress;
        loginFailCount.merge(key, 1, Integer::sum);
        lastFailTime.put(key, System.currentTimeMillis());

        Integer failCount = loginFailCount.get(key);
        log.warn("Login failure recorded for: {}, count: {}", key, failCount);

        if (failCount >= MAX_FAIL_COUNT) {
            addToIPBlacklist(ipAddress, "Too many failed login attempts");
        }
    }

    public void addToIPBlacklist(String ipAddress, String reason) {
        ipBlacklist.put(ipAddress, true);
        blacklistTime.put(ipAddress, LocalDateTime.now());
        log.warn("IP added to blacklist: {}, reason: {}", ipAddress, reason);
    }

    public void removeFromIPBlacklist(String ipAddress) {
        ipBlacklist.remove(ipAddress);
        blacklistTime.remove(ipAddress);
        log.info("IP removed from blacklist: {}", ipAddress);
    }

    public boolean isIPBlacklisted(String ipAddress) {
        Boolean blacklisted = ipBlacklist.get(ipAddress);
        if (blacklisted != null && blacklisted) {
            LocalDateTime blacklistedAt = blacklistTime.get(ipAddress);
            if (blacklistedAt != null) {
                long blacklistAgeMs = java.time.Duration.between(blacklistedAt, LocalDateTime.now()).toMillis();
                if (blacklistAgeMs > BLACKLIST_DURATION_MS) {
                    removeFromIPBlacklist(ipAddress);
                    return false;
                }
            }
            return true;
        }
        return false;
    }

    public Map<String, Object> getLoginStats(String username, String ipAddress) {
        Map<String, Object> stats = new ConcurrentHashMap<>();
        String key = username + ":" + ipAddress;
        stats.put("key", key);
        stats.put("failCount", loginFailCount.getOrDefault(key, 0));
        stats.put("isBlacklisted", isIPBlacklisted(ipAddress));
        return stats;
    }

    public void clearLoginFailCount(String username, String ipAddress) {
        String key = username + ":" + ipAddress;
        loginFailCount.remove(key);
        lastFailTime.remove(key);
        log.info("Login fail count cleared for: {}", key);
    }

    public boolean isAbnormalLogin(Integer userId, String currentIp) {
        String lastIp = userLastLoginIp.get(userId);
        if (lastIp != null && !lastIp.equals(currentIp)) {
            log.warn("Abnormal login detected - user {} logged in from different IP: {} (was: {})", userId, currentIp, lastIp);
            return true;
        }
        return false;
    }

    public void recordLoginLocation(Integer userId, String ipAddress, String location) {
        userLastLoginIp.put(userId, ipAddress);
        userLoginHistory.computeIfAbsent(userId, k -> new java.util.ArrayList<>()).add(ipAddress);
        log.info("Login location recorded - user {} from {} at {}", userId, ipAddress, location);
    }
}
