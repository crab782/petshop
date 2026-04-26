package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_statistics_monthly")
public class ShopStatisticsMonthly implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("shop_id")
    private Integer shopId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("statistics_year")
    private Integer statisticsYear;

    @TableField("statistics_month")
    private Integer statisticsMonth;

    @TableField("statistics_date")
    private LocalDate statisticsDate;

    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    @TableField("service_revenue")
    private BigDecimal serviceRevenue;

    @TableField("product_revenue")
    private BigDecimal productRevenue;

    @TableField("total_orders")
    private Integer totalOrders;

    @TableField("service_orders")
    private Integer serviceOrders;

    @TableField("product_orders")
    private Integer productOrders;

    @TableField("total_customers")
    private Integer totalCustomers;

    @TableField("new_customers")
    private Integer newCustomers;

    @TableField("repeat_customers")
    private Integer repeatCustomers;

    @TableField("total_appointments")
    private Integer totalAppointments;

    @TableField("completed_appointments")
    private Integer completedAppointments;

    @TableField("cancelled_appointments")
    private Integer cancelledAppointments;

    @TableField("no_show_appointments")
    private Integer noShowAppointments;

    @TableField("total_reviews")
    private Integer totalReviews;

    @TableField("positive_reviews")
    private Integer positiveReviews;

    @TableField("negative_reviews")
    private Integer negativeReviews;

    @TableField("average_rating")
    private BigDecimal averageRating;

    @TableField("refund_count")
    private Integer refundCount;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("total_employees")
    private Integer totalEmployees;

    @TableField("new_employees")
    private Integer newEmployees;

    @TableField("resigned_employees")
    private Integer resignedEmployees;

    @TableField("total_products")
    private Integer totalProducts;

    @TableField("total_services")
    private Integer totalServices;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getShopId() { return shopId; }
    public void setShopId(Integer shopId) { this.shopId = shopId; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public Integer getStatisticsYear() { return statisticsYear; }
    public void setStatisticsYear(Integer statisticsYear) { this.statisticsYear = statisticsYear; }
    public Integer getStatisticsMonth() { return statisticsMonth; }
    public void setStatisticsMonth(Integer statisticsMonth) { this.statisticsMonth = statisticsMonth; }
    public LocalDate getStatisticsDate() { return statisticsDate; }
    public void setStatisticsDate(LocalDate statisticsDate) { this.statisticsDate = statisticsDate; }
    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }
    public BigDecimal getServiceRevenue() { return serviceRevenue; }
    public void setServiceRevenue(BigDecimal serviceRevenue) { this.serviceRevenue = serviceRevenue; }
    public BigDecimal getProductRevenue() { return productRevenue; }
    public void setProductRevenue(BigDecimal productRevenue) { this.productRevenue = productRevenue; }
    public Integer getTotalOrders() { return totalOrders; }
    public void setTotalOrders(Integer totalOrders) { this.totalOrders = totalOrders; }
    public Integer getServiceOrders() { return serviceOrders; }
    public void setServiceOrders(Integer serviceOrders) { this.serviceOrders = serviceOrders; }
    public Integer getProductOrders() { return productOrders; }
    public void setProductOrders(Integer productOrders) { this.productOrders = productOrders; }
    public Integer getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(Integer totalCustomers) { this.totalCustomers = totalCustomers; }
    public Integer getNewCustomers() { return newCustomers; }
    public void setNewCustomers(Integer newCustomers) { this.newCustomers = newCustomers; }
    public Integer getRepeatCustomers() { return repeatCustomers; }
    public void setRepeatCustomers(Integer repeatCustomers) { this.repeatCustomers = repeatCustomers; }
    public Integer getTotalAppointments() { return totalAppointments; }
    public void setTotalAppointments(Integer totalAppointments) { this.totalAppointments = totalAppointments; }
    public Integer getCompletedAppointments() { return completedAppointments; }
    public void setCompletedAppointments(Integer completedAppointments) { this.completedAppointments = completedAppointments; }
    public Integer getCancelledAppointments() { return cancelledAppointments; }
    public void setCancelledAppointments(Integer cancelledAppointments) { this.cancelledAppointments = cancelledAppointments; }
    public Integer getNoShowAppointments() { return noShowAppointments; }
    public void setNoShowAppointments(Integer noShowAppointments) { this.noShowAppointments = noShowAppointments; }
    public Integer getTotalReviews() { return totalReviews; }
    public void setTotalReviews(Integer totalReviews) { this.totalReviews = totalReviews; }
    public Integer getPositiveReviews() { return positiveReviews; }
    public void setPositiveReviews(Integer positiveReviews) { this.positiveReviews = positiveReviews; }
    public Integer getNegativeReviews() { return negativeReviews; }
    public void setNegativeReviews(Integer negativeReviews) { this.negativeReviews = negativeReviews; }
    public BigDecimal getAverageRating() { return averageRating; }
    public void setAverageRating(BigDecimal averageRating) { this.averageRating = averageRating; }
    public Integer getRefundCount() { return refundCount; }
    public void setRefundCount(Integer refundCount) { this.refundCount = refundCount; }
    public BigDecimal getRefundAmount() { return refundAmount; }
    public void setRefundAmount(BigDecimal refundAmount) { this.refundAmount = refundAmount; }
    public Integer getTotalEmployees() { return totalEmployees; }
    public void setTotalEmployees(Integer totalEmployees) { this.totalEmployees = totalEmployees; }
    public Integer getNewEmployees() { return newEmployees; }
    public void setNewEmployees(Integer newEmployees) { this.newEmployees = newEmployees; }
    public Integer getResignedEmployees() { return resignedEmployees; }
    public void setResignedEmployees(Integer resignedEmployees) { this.resignedEmployees = resignedEmployees; }
    public Integer getTotalProducts() { return totalProducts; }
    public void setTotalProducts(Integer totalProducts) { this.totalProducts = totalProducts; }
    public Integer getTotalServices() { return totalServices; }
    public void setTotalServices(Integer totalServices) { this.totalServices = totalServices; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
