package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("user_ban")
public class UserBan implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("user_id")
    private Integer userId;

    @TableField("ban_reason")
    private String banReason;

    @TableField("ban_start")
    private LocalDateTime banStart;

    @TableField("ban_end")
    private LocalDateTime banEnd;

    @TableField("status")
    private String status = "active";

    @TableField("banned_by")
    private Integer bannedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(exist = false)
    private User user;

    @TableField(exist = false)
    private Admin bannedByAdmin;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }
    public String getBanReason() { return banReason; }
    public void setBanReason(String banReason) { this.banReason = banReason; }
    public LocalDateTime getBanStart() { return banStart; }
    public void setBanStart(LocalDateTime banStart) { this.banStart = banStart; }
    public LocalDateTime getBanEnd() { return banEnd; }
    public void setBanEnd(LocalDateTime banEnd) { this.banEnd = banEnd; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getBannedBy() { return bannedBy; }
    public void setBannedBy(Integer bannedBy) { this.bannedBy = bannedBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Admin getBannedByAdmin() { return bannedByAdmin; }
    public void setBannedByAdmin(Admin bannedByAdmin) { this.bannedByAdmin = bannedByAdmin; }
}
