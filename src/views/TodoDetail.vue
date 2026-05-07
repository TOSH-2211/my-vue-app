<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

// ================= TYPES =================
interface Todo {
  id: string;
  name: string;
  description?: string;
  priority?: string;
  status: "DONE" | "PENDING" | string;
}

// ================= ROUTER =================
const route = useRoute();
const router = useRouter();
const id = route.params.id as string;

// ================= STATE =================
const todo = ref<Todo | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

// ================= FETCH =================
const fetchTodo = async () => {
  try {
    loading.value = true;

    if (!id) throw new Error("No ID provided");

    const response = await fetch(`/tasks/${id}`);
    if (!response.ok) throw new Error("Todo not found");

    todo.value = (await response.json()) as Todo;
    error.value = null;
  } catch (err) {
    console.error(err);
    error.value = "Todo not found";
  } finally {
    loading.value = false;
  }
};

onMounted(fetchTodo);

// ================= NAVIGATION =================
const goBack = () => {
  router.push("/");
};
</script>

<template>
  <!-- Loading -->
  <div v-if="loading" class="text-center mt-10 text-gray-500">
    Loading task...
  </div>

  <!-- Error -->
  <div v-else-if="error || !todo" class="text-center mt-10">
    <p class="text-red-500 font-semibold">{{ error }}</p>
    <button
      @click="goBack"
      class="mt-4 px-5 py-2 bg-blue-500 text-white rounded"
    >
      Go Back
    </button>
  </div>

  <!-- Content -->
  <div
    v-else
    class="max-w-xl mx-auto mt-10 p-6 bg-white rounded shadow"
  >
    <h1 class="text-2xl font-bold mb-4">{{ todo.name }}</h1>

    <p class="mb-2"><strong>ID:</strong> {{ todo.id }}</p>

    <p class="mb-2">
      <strong>Description:</strong>
      {{ todo.description || "No description" }}
    </p>

    <p class="mb-2">
      <strong>Priority:</strong>
      {{ todo.priority || "MEDIUM" }}
    </p>

    <p class="mb-4">
      <strong>Status:</strong>
      <span
        :class="todo.status === 'DONE'
          ? 'text-green-600 font-semibold'
          : 'text-yellow-600 font-semibold'"
      >
        {{ todo.status === "DONE" ? "Completed" : "Pending" }}
      </span>
    </p>

    <button
      @click="goBack"
      class="px-5 py-2 bg-blue-500 text-white rounded"
    >
      ← Back to Tasks
    </button>
  </div>
</template>