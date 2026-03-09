# StudyHub

StudyHub ist eine kleine Fullstack Webanwendung zum Verwalten von Studienmodulen.

## Features

- Module erstellen
- Module bearbeiten
- Module löschen
- Modul-Detailseite anzeigen
- Navigation mit Vue Router

## Tech Stack

Frontend:
- Vue 3
- TypeScript
- Vue Router

Backend:
- Node.js
- Express

Database:
- PostgreSQL (Supabase)
- Prisma ORM

## Architektur

Die Anwendung besteht aus drei Teilen:

Frontend → Vue App  
Backend → Express REST API  
Database → PostgreSQL (Supabase)

Der typische Datenfluss:

User Action → Frontend (fetch) → Backend (Express Route) → Prisma → Database → Response → UI Update

## Setup

## Backend starten:

cd studyhub-api
npm install
npm run dev

## Frontend starten:

cd studyhub-web
npm install
npm run dev


