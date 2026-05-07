import { createRouter, createWebHistory } from "vue-router";
import TodoList from "../views/TodoList.vue";
import TodoDetail from "../views/TodoDetail.vue";

const routes = [
  { path: "/", component: TodoList },
  { path: "/todo/:id", component: TodoDetail },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});