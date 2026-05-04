package response

import "time"

type UserInfoResponse struct {
	ID        uint      `json:"id"`
	Username  string    `json:"username"`
	Phone     string    `json:"phone"`
	Email     string    `json:"email"`
	Avatar    string    `json:"avatar"`
	Status    int       `json:"status"`
	Gender    int       `json:"gender"`
	Birthday  string    `json:"birthday"`
	CreatedAt time.Time `json:"created_at"`
}

type UserProfileResponse struct {
	ID        uint   `json:"id"`
	Username  string `json:"username"`
	Phone     string `json:"phone"`
	Email     string `json:"email"`
	Avatar    string `json:"avatar"`
	Status    int    `json:"status"`
	Gender    int    `json:"gender"`
	Birthday  string `json:"birthday"`
	PetCount  int    `json:"pet_count"`
	OrderCount int   `json:"order_count"`
}

type LoginResponse struct {
	Token        string           `json:"token"`
	RefreshToken string           `json:"refresh_token"`
	ExpiresAt    int64            `json:"expires_at"`
	User         *UserInfoResponse `json:"user"`
}

type MerchantLoginResponse struct {
	Token        string `json:"token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresAt    int64  `json:"expires_at"`
	Merchant     interface{} `json:"merchant"`
}

type AdminLoginResponse struct {
	Token        string `json:"token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresAt    int64  `json:"expires_at"`
	Admin        interface{} `json:"admin"`
}
