<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";

type Module = {
  id: string;
  title: string;
  semester: number | null;
  createdAt: string;
  updatedAt: string;
};

const route = useRoute(); // brauchen wir um auf route.params.id zugreifen zu können (was wir dann in id speichern)
const moduleItem = ref<Module | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

async function loadModule() {
  loading.value = true;
  error.value = null;

  try {
    const id = route.params.id;
    const res = await fetch(`http://localhost:3000/modules/${id}`);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    moduleItem.value = await res.json();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Unknown error";
  } finally {
    loading.value = false;
  }
}

// Datum schöner anzeigen lassen
function formatDate(dateString: string) {
  const date = new Date(dateString) // Datenbank String in ein Date Objekt umwandeln
  return date.toLocaleString() // Formatiert Datum passend zur lokalen Sprache/Region des Browsers
}

onMounted(() => {
  loadModule();
});
</script>

<template>
  <main class="container">

    <router-link to="/modules">
      <button class="button">Zurück</button>
    </router-link>

    <p v-if="loading">Lade Modul...</p>
    <p v-else-if="error" class="error">Fehler: {{ error }}</p>

    <div v-else-if="moduleItem" class="detail-card">
      <h1>{{ moduleItem.title }}</h1>

      <p v-if="moduleItem.semester !== null">
        <strong>Semester:</strong> {{ moduleItem.semester }}
      </p>
      <p v-else>
        <strong>Semester:</strong> -
      </p>

      <p>
        <strong>ID:</strong> {{ moduleItem.id }}
      </p>
      <p>
        <strong>Erstellt:</strong> {{ formatDate(moduleItem.createdAt) }}
      </p>
      <p>
        <strong>Aktualisiert:</strong> {{ formatDate(moduleItem.updatedAt) }}
      </p>
    </div>
  </main>
</template>

<style scoped>
.container {
  max-width: 720px;
  margin: 40px auto;
  font-family: system-ui;
}

.button {
  justify-content: center;
  align-items: center;
  height: 50px;
  width: 100px;
  background: blue;
  color: white;
  cursor: pointer;
}

.error {
  color: red;
}

.detail-card {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
}

.detail-card h1 {
  margin-top: 0;
  margin-bottom: 16px;
}

</style>