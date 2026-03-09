<script setup lang="ts">
import {onMounted, ref} from "vue";

type Module = {
  id: string;
  title: string;
  semester: number | null;
  createdAt: string;
  updatedAt: string;
}

const modules = ref<Module[]>([]); // Startet leer, wird später mit DB Daten gefüllt
const loading = ref(false);  // steuert "lade module..."
const error = ref<string | null>(null); // error enthält eine Fehlermeldung oder null

// Formular State
const newTitle = ref(""); // Was der user eintippt
const newSemester = ref<number | "">(""); // Zahl oder leerer String (freiwilliges feld deswegen leerer String erlaubt)
const creating = ref(false);

// Editieren (PUT)
const editingId = ref<string | null>(null);
const editTitle = ref("");
const editSemester = ref<number | "">("");
const saving = ref(false);


async function loadModules() { // Daten holen (GET)
  loading.value = true; // Da geladen wird loading auf true setzen
  error.value = null; // Alte fehler entfernen also vergessen lassen

  try {
    const res = await fetch("http://localhost:3000/modules"); // Wie Postman (await = auf antwort warten)
    if (!res.ok) throw new Error(`HTTP ${res.status}`); // Auf fehler prüfen. res.ok ist true bei 200-299 und wenn nicht: Fehler werfen
    modules.value = await res.json(); // Liest den Body als JSON (Das Array) und wird in der Variable modules gespeichert.
  } catch (e) { // Fehler fangen, falls etwas schief geht
    error.value = e instanceof Error ? e.message : "Unknown error";
  } finally {
    loading.value = false; // Ladezustand auf beendet setzen in jedem fall
  }
}

async function createModule() {
  if (!newTitle.value.trim()) { // trim() verhindert "nur Leerzeichen". Fehler, falls kein Titel vorhanden ist
    error.value = "Bitte einen Titel eingeben.";
    return;
  }

  // Button wird disabled. Text kann zu "Speichere..." wechseln
  creating.value = true;
  error.value = null;

  // POST Request
  try {
    const res = await fetch("http://localhost:3000/modules", {
      method: "POST", //erstellen
      headers: { "Content-Type": "application/json" }, // Header sagt: Ich sende json
      body: JSON.stringify({ // body ist unser json
        title: newTitle.value.trim(),
        semester: newSemester.value === "" ? null : Number(newSemester.value), // semester zeile kann leer sein daher senden wir null
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`); // Wieder erfolg prüfen und Fehler werden wenn res.ok false ist

    // Formular leeren nach Erfolg
    newTitle.value = "";
    newSemester.value = "";

    // Liste neu laden
    await loadModules();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Unknown error";
  } finally {
    creating.value = false;
  }
}

async function deleteModule(id: string) { // id als Übergabeparameter
  try {
    const res = await fetch(`http://localhost:3000/modules/${id}`, { // Mit der übergebenen id delete ausführen
      method: "DELETE",
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`); // Fehler werfen falls vorhanden

    await loadModules(); // Liste neu laden
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Unknown error";
  }
}

// startEdit(m) merkt sich welches Modul bearbeitet wird
function startEdit(m: Module) {
  editingId.value = m.id;
  editTitle.value = m.title;
  editSemester.value = m.semester ?? "";
}

// cancelEdit() schließt das Formular und räumt auf
function cancelEdit() {
  editingId.value = null;
  editTitle.value = "";
  editSemester.value = "";
}

async function saveEdit() {
  if (!editingId.value) return;

  if (!editTitle.value.trim()) {
    error.value = "Titel darf nicht leer sein.";
    return;
  }

  saving.value = true;
  error.value = null;

  try {
    const res = await fetch(`http://localhost:3000/modules/${editingId.value}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle.value.trim(),
        semester: editSemester.value === "" ? null : Number(editSemester.value),
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    cancelEdit();
    await loadModules();
  } catch (e) {
    error.value = e instanceof Error ? e.message : "Unknown error";
  } finally {
    saving.value = false;
  }
}

// Wenn die Seite erscheint wird automatisch einmal geladen
onMounted(() => {
  loadModules();
});


</script>

<template>
  <main class="container">
    <h1>StudyHub</h1>

    <!-- @submit = Wenn abgeschickt wird: rufe die Funktion createModule auf (.prevent = Page reload wird verhindert) -->
    <form class="form" @submit.prevent="createModule">
      <label class="field">
        <span>Titel</span>
        <!-- v-model = Zweiseitig. Tippen -> Variable ändert sich -->
        <input v-model="newTitle" type="text" placeholder="z.B. Web Engineering" class="text-input"/>
      </label>

      <label class="field">
        <span>Semester (optional)</span>
        <input v-model="newSemester" type="number" min="1" placeholder="z.B. 4" class="text-input"/>
      </label>

      <!-- Wenn creating true ist: button disabled machen -->
      <button type="submit" :disabled="creating">
        {{ creating ? "Speichere..." : "Hinzufügen" }}
      </button>
    </form>

    <p v-if="loading">Lade Module…</p> <!-- Wenn Ladezustand "loading" ist dann soll "Lade Module..." ausgegeben werden -->
    <p v-else-if="error" class="error">Fehler: {{ error }}</p> <!-- Falls fehler auftaucht error ausgeben -->

    <!-- Sonst alle Module ausgeben id als key damit vue effizienter rendern kann -->
    <ul v-else>
      <li v-for="m in modules" :key="m.id" class="module-item">
        <div v-if="editingId === m.id" class="edit-row">
          <input v-model="editTitle" type="text" class="text-input"/>
          <input v-model="editSemester" type="number" min="1" placeholder="Semester" class="text-input" />

          <button @click="saveEdit" :disabled="saving">
            {{ saving ? "Speichern..." : "Speichern" }}
          </button>
          <button @click="cancelEdit" :disabled="saving">
            Abbrechen
          </button>
        </div>

        <div v-else class="view-row">
          <div>
            <router-link :to="`/modules/${m.id}`" class="module-link">
              <strong>{{ m.title }}</strong>
            </router-link>
            <span v-if="m.semester !== null">
              (Semester {{ m.semester }})
            </span>
          </div>

          <div class="actions">
            <button @click="startEdit(m)">Edit</button>
            <button @click="deleteModule(m.id)">Delete</button>
          </div>
        </div>
      </li>
    </ul>

    <button @click="loadModules">
      Neu laden
    </button>
  </main>
</template>

<style scoped>
.container {
  max-width: 860px;
  margin: 40px auto;
  font-family: system-ui;
  padding: 0 16px;
}

h1 {
  margin-bottom: 20px;
}

.form {
  display: grid;
  gap: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
}

.field {
  display: grid;
  gap: 8px;
}

.text-input {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font: inherit;
}

.text-input:focus {
  outline: none;
  border-color: #9ca3af;
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.module-item {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
}

.view-row,
.edit-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.actions {
  display: flex;
  gap: 8px;
}

button {
  padding: 8px 12px;
  cursor: pointer;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: white;
  font: inherit;
}

button:hover {
  background: #f3f4f6;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.module-link {
  color: #111827;
  text-decoration: none;
}

.module-link:hover {
  text-decoration: underline;
}

.error {
  color: #b91c1c;
  margin-bottom: 16px;
}
</style>
