<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { useRouter } from "vue-router";

const api = {
  async get<T>(url: string) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Network response was not ok");
    const data = await res.json();
    return { data } as { data: T };
  },
  async post<T>(url: string, body: unknown) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Network response was not ok");
    const data = await res.json();
    return { data } as { data: T };
  },
  async patch<T>(url: string, body: unknown) {
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error("Network response was not ok");
    const data = await res.json();
    return { data } as { data: T };
  },
  async delete(url: string) {
    const res = await fetch(url, { method: "DELETE" });
    if (!res.ok) throw new Error("Network response was not ok");
    return res;
  },
};

// ================= TYPES =================
interface Todo {
  id: string;
  name: string;
  description?: string;
  status: "TODO" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH";
}

interface ApiResponse {
  data: Todo[];
  meta?: {
    total: number;
  };
}

// ================= STATE =================
const todos = ref<Todo[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const title = ref("");
const page = ref(1);
const total = ref(0);
const search = ref("");
const status = ref<"all" | "TODO" | "DONE">("all");

const totalPages = () => Math.ceil(total.value / 10) || 1;

const router = useRouter();

// ================= FETCH =================
const fetchTodos = async () => {
  loading.value = true;
  try {
    let query = `/tasks?page=${page.value}&limit=10&search=${search.value}`;
    if (status.value !== "all") query += `&status=${status.value}`;

    const response = await api.get<ApiResponse>(query);

    todos.value = response.data.data || [];
    total.value = response.data.meta?.total || 0;
    error.value = null;
  } catch {
    error.value = "Failed to fetch tasks.";
  } finally {
    loading.value = false;
  }
};

// Watch like useEffect
watch([page, search, status], () => {
  setTimeout(fetchTodos, 300);
});

onMounted(fetchTodos);

// ================= ADD =================
const handleAddTodo = async (e: Event) => {
  e.preventDefault();
  if (!title.value.trim()) return;

  try {
    const response = await api.post<Todo>("/tasks", {
      name: title.value,
      status: "TODO",
      priority: "MEDIUM",
      description: "Task added via Todo App",
    });

    todos.value = [response.data, ...todos.value];
    title.value = "";
  } catch {
    error.value = "Failed to add task.";
  }
};

// ================= UPDATE =================
const handleUpdateStatus = async (id: string, currentStatus: "TODO" | "DONE") => {
  try {
    const newStatus = currentStatus === "DONE" ? "TODO" : "DONE";

    const response = await api.patch<Todo>(`/tasks/${id}`, {
      status: newStatus,
    });

    todos.value = todos.value.map((t) =>
      t.id === id ? response.data : t
    );
  } catch {
    error.value = "Failed to update status.";
  }
};

// ================= DELETE =================
const handleDeleteTodo = async (id: string) => {
  if (!confirm("Are you sure?")) return;

  try {
    await api.delete(`/tasks/${id}`);
    todos.value = todos.value.filter((t) => t.id !== id);
  } catch {
    error.value = "Could not delete.";
  }
};

// ================= NAVIGATION =================
const goToDetail = (id: string) => {
  router.push(`/tasks/${id}`);
};
</script>

<template>
  <div class="p-4">
    <h1 class="text-xl font-bold mb-4">Todo List</h1>

    <!-- Add Todo -->
    <form @submit="handleAddTodo" class="mb-4">
      <input
        type="text"
        v-model="title"
        placeholder="Enter task..."
        class="border p-2 mr-2"
      />
      <button type="submit" class="bg-blue-500 text-white px-3 py-2">
        Add
      </button>
    </form>

    <!-- Error -->
    <p v-if="error" class="text-red-500">{{ error }}</p>

    <!-- Loading -->
    <p v-if="loading">Loading...</p>

    <div v-else>
      <!-- List -->
      <ul>
        <li
          v-for="todo in todos"
          :key="todo.id"
          class="mb-2 border p-2"
        >
          <div class="flex justify-between items-center">
            <div>
              <strong>{{ todo.name }}</strong> ({{ todo.status }})
            </div>

            <div class="flex gap-2">
              <button
                @click="handleUpdateStatus(todo.id, todo.status)"
                class="bg-yellow-400 px-2"
              >
                Toggle
              </button>

              <button
                @click="handleDeleteTodo(todo.id)"
                class="bg-red-500 text-white px-2"
              >
                Delete
              </button>

              <button
                @click="goToDetail(todo.id)"
                class="text-blue-500"
              >
                View
              </button>
            </div>
          </div>
        </li>
      </ul>

      <!-- Pagination -->
      <div class="mt-4">
        <button
          :disabled="page === 1"
          @click="page--"
          class="mr-2"
        >
          Prev
        </button>

        <span>
          Page {{ page }} of {{ totalPages() }}
        </span>

        <button
          :disabled="page === totalPages()"
          @click="page++"
          class="ml-2"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>