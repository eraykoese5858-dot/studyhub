import { createRouter, createWebHistory } from "vue-router";

import ModulesView from "../views/ModulesView.vue";
import ModuleDetailView from "../views/ModuleDetailView.vue";

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: "/",
            redirect: "/modules"
        },
        {
            path: "/modules",
            component: ModulesView
        },
        {
            path: "/modules/:id",
            component: ModuleDetailView
        }
    ]
});

export default router;