<template>
  <div class="realtime-dashboard">
    <Card class="header-card">
      <CardContent class="p-6">
        <div class="header-content">
          <div class="title-section">
            <h2>实时数据监控</h2>
            <Badge :variant="connectionStatus === 'connected' ? 'default' : 'destructive'">
              {{ connectionStatus === 'connected' ? '实时连接中' : '连接断开' }}
            </Badge>
          </div>
          <div class="action-section">
            <Button variant="outline" @click="toggleAutoRefresh">
              <RefreshCw :class="['h-4 w-4 mr-2', isAutoRefresh && 'animate-spin']" />
              {{ isAutoRefresh ? '自动刷新中' : '自动刷新已暂停' }}
            </Button>
            <Button @click="refreshData" :disabled="refreshing">
              <Loader2 v-if="refreshing" class="h-4 w-4 mr-2 animate-spin" />
              立即刷新
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <div class="metrics-row">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card class="metric-card hover:shadow-lg transition-shadow">
          <CardContent class="pt-6">
            <div class="metric-content">