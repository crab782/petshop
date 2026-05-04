package cache

import (
	"fmt"
	"time"
)

const (
	CacheKeyUserPrefix     = "petshop:user:"
	CacheKeyMerchantPrefix = "petshop:merchant:"
	CacheKeyProductPrefix  = "petshop:product:"
	CacheKeyServicePrefix  = "petshop:service:"
	CacheKeySearchPrefix   = "petshop:search:"
	CacheKeySessionPrefix   = "petshop:session:"
)

const (
	CacheExpireShort   = 5 * time.Minute
	CacheExpireMedium  = 15 * time.Minute
	CacheExpireLong    = 1 * time.Hour
	CacheExpireSession = 24 * time.Hour
)

func UserKey(userId string) string {
	return fmt.Sprintf("%s%s", CacheKeyUserPrefix, userId)
}

func MerchantKey(merchantId string) string {
	return fmt.Sprintf("%s%s", CacheKeyMerchantPrefix, merchantId)
}

func ProductKey(productId string) string {
	return fmt.Sprintf("%s%s", CacheKeyProductPrefix, productId)
}

func ServiceKey(serviceId string) string {
	return fmt.Sprintf("%s%s", CacheKeyServicePrefix, serviceId)
}

func SearchKey(keyword string) string {
	return fmt.Sprintf("%s%s", CacheKeySearchPrefix, keyword)
}

func SessionKey(sessionId string) string {
	return fmt.Sprintf("%s%s", CacheKeySessionPrefix, sessionId)
}

func UserListKey() string {
	return CacheKeyUserPrefix + "list"
}

func MerchantListKey() string {
	return CacheKeyMerchantPrefix + "list"
}

func ProductListKey() string {
	return CacheKeyProductPrefix + "list"
}

func ServiceListKey() string {
	return CacheKeyServicePrefix + "list"
}
