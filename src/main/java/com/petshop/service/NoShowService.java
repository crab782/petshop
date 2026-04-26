package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Appointment;
import com.petshop.entity.NoShowRecord;
import com.petshop.entity.UserBan;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.NoShowRecordMapper;
import com.petshop.mapper.UserBanMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class NoShowService {

    @Autowired
    private NoShowRecordMapper noShowRecordMapper;

    @Autowired
    private UserBanMapper userBanMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Value("${noshow.ban.window-days:30}")
    private int banWindowDays;

    @Value("${noshow.ban.threshold:3}")
    private int banThreshold;

    @Value("${noshow.ban.duration-days:7}")
    private int banDurationDays;

    @Transactional
    public NoShowRecord recordNoShow(Integer appointmentId, String reason) {
        Appointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null) {
            throw new IllegalArgumentException("预约不存在: " + appointmentId);
        }

        NoShowRecord record = new NoShowRecord();
        record.setUserId(appointment.getUserId());
        record.setAppointmentId(appointmentId);
        record.setNoShowAt(LocalDateTime.now());
        record.setReason(reason);
        noShowRecordMapper.insert(record);

        checkAndCreateBan(appointment.getUserId());

        return record;
    }

    @Transactional
    public UserBan checkAndCreateBan(Integer userId) {
        LocalDateTime startTime = LocalDateTime.now().minusDays(banWindowDays);
        int noShowCount = noShowRecordMapper.countByUserIdSince(userId, startTime);

        if (noShowCount >= banThreshold) {
            UserBan existingBan = userBanMapper.selectActiveBan(userId);
            if (existingBan != null) {
                return existingBan;
            }

            UserBan ban = new UserBan();
            ban.setUserId(userId);
            ban.setBanStart(LocalDateTime.now());
            ban.setBanEnd(LocalDateTime.now().plusDays(banDurationDays));
            ban.setBanReason(banWindowDays + "天内爽约" + noShowCount + "次");
            ban.setStatus("active");
            userBanMapper.insert(ban);
            return ban;
        }

        return null;
    }

    public UserBan isUserBanned(Integer userId) {
        return userBanMapper.selectActiveBan(userId);
    }

    public long getBanRemainingDays(Integer userId) {
        UserBan ban = userBanMapper.selectActiveBan(userId);
        if (ban == null) {
            return 0;
        }

        LocalDateTime now = LocalDateTime.now();
        if (ban.getBanEnd().isBefore(now)) {
            return 0;
        }

        return ChronoUnit.DAYS.between(now, ban.getBanEnd());
    }

    public int getUserNoShowCount(Integer userId, int months) {
        return noShowRecordMapper.countByUserIdInRecentMonths(userId, months);
    }

    public Map<String, Object> getUserNoShowRecords(Integer userId, int page, int size) {
        Page<NoShowRecord> mpPage = new Page<>(page + 1, size);
        LambdaQueryWrapper<NoShowRecord> wrapper = new LambdaQueryWrapper<NoShowRecord>()
                .eq(NoShowRecord::getUserId, userId)
                .orderByDesc(NoShowRecord::getNoShowAt);

        Page<NoShowRecord> result = noShowRecordMapper.selectPage(mpPage, wrapper);

        Map<String, Object> response = new HashMap<>();
        response.put("data", result.getRecords());
        response.put("total", result.getTotal());
        response.put("page", page);
        response.put("size", size);
        response.put("totalPages", (int) Math.ceil((double) result.getTotal() / size));
        return response;
    }

    public Map<String, Object> getAllNoShowRecords(int page, int size) {
        Page<NoShowRecord> mpPage = new Page<>(page + 1, size);
        LambdaQueryWrapper<NoShowRecord> wrapper = new LambdaQueryWrapper<NoShowRecord>()
                .orderByDesc(NoShowRecord::getNoShowAt);

        Page<NoShowRecord> result = noShowRecordMapper.selectPage(mpPage, wrapper);

        Map<String, Object> response = new HashMap<>();
        response.put("data", result.getRecords());
        response.put("total", result.getTotal());
        response.put("page", page);
        response.put("size", size);
        response.put("totalPages", (int) Math.ceil((double) result.getTotal() / size));
        return response;
    }

    public Map<String, Object> getAllActiveBans(int page, int size) {
        List<UserBan> allBans = userBanMapper.selectAllActiveBans();

        int start = page * size;
        int end = Math.min(start + size, allBans.size());
        List<UserBan> pagedBans = allBans.subList(start, end);

        Map<String, Object> response = new HashMap<>();
        response.put("data", pagedBans);
        response.put("total", allBans.size());
        response.put("page", page);
        response.put("size", size);
        response.put("totalPages", (int) Math.ceil((double) allBans.size() / size));
        return response;
    }

    @Transactional
    public UserBan manualBan(Integer userId, int days, String reason) {
        UserBan existingBan = userBanMapper.selectActiveBan(userId);
        if (existingBan != null) {
            existingBan.setBanEnd(LocalDateTime.now().plusDays(days));
            existingBan.setBanReason(reason);
            existingBan.setStatus("active");
            userBanMapper.updateById(existingBan);
            return existingBan;
        }

        UserBan ban = new UserBan();
        ban.setUserId(userId);
        ban.setBanStart(LocalDateTime.now());
        ban.setBanEnd(LocalDateTime.now().plusDays(days));
        ban.setBanReason(reason);
        ban.setStatus("active");
        userBanMapper.insert(ban);
        return ban;
    }

    @Transactional
    public boolean unban(Integer banId) {
        UserBan ban = userBanMapper.selectById(banId);
        if (ban == null) {
            return false;
        }

        LambdaUpdateWrapper<UserBan> updateWrapper = new LambdaUpdateWrapper<UserBan>()
                .eq(UserBan::getId, banId)
                .set(UserBan::getStatus, "cancelled");
        
        return userBanMapper.update(null, updateWrapper) > 0;
    }

    @Scheduled(cron = "0 0 * * * ?")
    @Transactional
    public int expireBans() {
        LambdaUpdateWrapper<UserBan> updateWrapper = new LambdaUpdateWrapper<UserBan>()
                .eq(UserBan::getStatus, "active")
                .lt(UserBan::getBanEnd, LocalDateTime.now())
                .set(UserBan::getStatus, "expired");

        return userBanMapper.update(null, updateWrapper);
    }

    public int getBanWindowDays() {
        return banWindowDays;
    }

    public int getBanThreshold() {
        return banThreshold;
    }

    public int getBanDurationDays() {
        return banDurationDays;
    }
}
