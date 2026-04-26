<template>
  <RouterView />
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router'
import { Button, Cell, NavBar, Tabbar, TabbarItem, Field, Form, Search, Grid, GridItem, Card, CellGroup, Empty, PullRefresh, Loading, Toast } from 'vant'

const components = [
  Button,
  Cell,
  NavBar,
  Tabbar,
  TabbarItem,
  Field,
  Form,
  Search,
  Grid,
  GridItem,
  Card,
  CellGroup,
  Empty,
  PullRefresh,
  Loading,
  Toast
]
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: #F5F5F5;
}

#app {
  width: 100%;
  max-width: 100%;
  margin: 0;
  padding: 0;
}
</style>