package response

import (
	"time"
)

type DashboardStatsResponse struct {
	TotalRevenue      float64 `json:"total_revenue"`
	TodayRevenue      float64 `json:"today_revenue"`
	TotalOrders       int64   `json:"total_orders"`
	TodayOrders       int64   `json:"today_orders"`
	TotalAppointments int64   `json:"total_appointments"`
	TodayAppointments  int64   `json:"today_appointments"`
	PendingOrders     int64   `json:"pending_orders"`
	PendingAppointments int64 `json:"pending_appointments"`
	TotalProducts     int64   `json:"total_products"`
	ActiveServices    int64   `json:"active_services"`
	TotalReviews      int64   `json:"total_reviews"`
	AverageRating     float64 `json:"average_rating"`
}

type RevenueStatsResponse struct {
	Date          string  `json:"date"`
	Revenue       float64 `json:"revenue"`
	OrdersCount   int     `json:"orders_count"`
	AppointmentsCount int `json:"appointments_count"`
}

type AppointmentStatsResponse struct {
	Total       int64   `json:"total"`
	Pending     int64   `json:"pending"`
	Confirmed   int64   `json:"confirmed"`
	Completed   int64   `json:"completed"`
	Cancelled   int64   `json:"cancelled"`
	TodayTotal  int64   `json:"today_total"`
	TodayPending int64  `json:"today_pending"`
	WeekData    []RevenueStatsResponse `json:"week_data"`
}

type ReviewStatsResponse struct {
	TotalReviews   int64   `json:"total_reviews"`
	AverageRating  float64 `json:"average_rating"`
	FiveStarCount  int64   `json:"five_star_count"`
	FourStarCount  int64   `json:"four_star_count"`
	ThreeStarCount int64   `json:"three_star_count"`
	TwoStarCount   int64   `json:"two_star_count"`
	OneStarCount   int64   `json:"one_star_count"`
	ThisMonthCount int64   `json:"this_month_count"`
}

type MerchantSettingsResponse struct {
	MerchantID     uint      `json:"merchant_id"`
	BusinessStatus int       `json:"business_status"`
	AutoConfirm    bool      `json:"auto_confirm"`
	NotifyEmail    bool      `json:"notify_email"`
	NotifySMS      bool      `json:"notify_sms"`
	WorkingHours   string    `json:"working_hours"`
	HolidayMode    bool      `json:"holiday_mode"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type ExportDataResponse struct {
	DownloadURL string    `json:"download_url"`
	ExpiresAt   time.Time `json:"expires_at"`
	FileName    string    `json:"file_name"`
}
