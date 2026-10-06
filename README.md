# PhyTracker (Open Core)

> A local-first, AI-organized cross-platform work tracker. No backend. No cloud. No tracking.

*This repository contains the **Open Source (Free)** version of PhyTracker. It is designed with an extensible Plugin Architecture to allow the proprietary `phytracker-pro` wrapper to inject features without modifying this codebase.*

---

## 🎯 What it is

PhyTracker is a private, local-first productivity app that automatically understands and groups your work sessions using local semantic AI. Available on the Web and as a lightning-fast native Tauri desktop application for Windows, macOS, Linux, and Android.

**Workflow:**
1. Open the app
2. Type what you're working on in the floating chat-style input (e.g. *"Debugging the temperature API"*)
3. Click **Start** (or press Enter)
4. Work (the active session minimizes into a sleek floating pill timer)
5. Click **Stop**
6. The app uses a local ML model and a K-Nearest Neighbors (KNN) algorithm to assign the session to an existing project or flag it if it's completely novel or ambiguous.

---

## ✨ Core Features & UI

- ✅ **Local ML Inference:** Semantic embeddings generated directly inside your browser using Web Workers (`Xenova/all-MiniLM-L6-v2`).
- ✅ **Local Privacy & Portability:** Data is stored in IndexedDB. Your work data never leaves the device. Full JSON export functionality ensures zero vendor lock-in.
- ✅ **Smart Clustering:** Uncategorized tasks are mathematically grouped into "clusters" of similar work, allowing you to name and convert them into Projects all at once.
- ✅ **Premium UI/UX:** 
  - **Dynamic Feed:** Choose between "Today's Work" (grouped by project), chronological "Timeline", or a side-by-side "Both" layout with independent scrolling.
  - **Floating Inputs:** A dynamic auto-expanding textarea for quick data entry that stays out of the way of your feed.
  - **Responsive Sidebars:** Desktop features collapsible side strips (Left: Projects/Menu, Right: Bento-box Stats & Heatmap Calendar). Mobile seamlessly converts these into gesture-ready sliding drawers.
  - **Theme-Adaptive:** Flawless Light and Dark modes with translucent custom scrollbars and intelligent contrast.

---

## 🧠 Machine Learning Engine

Phase 2 replaces rigid rigid mathematical bounds with a highly customized **K-Nearest Neighbors (KNN)** architecture. 

The ML pipeline (`src/ml/`) handles:
- **`embeddingWorker.ts`**: Offloads the heavy Transformer embedding generation to a background Web Worker so the UI never freezes.
- **`scoring.ts` & `similarity.ts`**: Calculates cosine similarities between your current task and historical task embeddings.
- **`signals.ts`**: Merges time-based heuristics and semantic similarity to confidently auto-assign tasks.
- **`clustering.ts`**: Groups orphan tasks into proposed new projects.

*Note: The repository includes a `benchmark.ts` script in `src/scripts/` to test classification accuracy locally.*

---

## 🏗️ Architecture

### 1. Data Layer (Repository Pattern)
The `src/data/` folder implements a strict Repository pattern over IndexedDB (`database.ts`).
- `sessionRepository`, `projectRepository`, `clusterRepository`, and `feedbackRepository`.
- **Data Abstraction (`adapter.ts`)**: All IndexedDB calls are routed through a global Storage Adapter. External wrappers can register a custom proxy adapter to intercept database writes (e.g., to implement Pro Cloud Sync) without changing the core React Hooks.

### 2. State Management (Custom Hooks)
Global state is managed via specialized React hooks in `src/hooks/` (e.g., `useSession.ts`, `useDashboard.ts`, `useClusters.ts`) rather than relying on heavy external libraries like Redux.

### 3. Open Core Plugin System
PhyTracker is designed to be easily extensible:
- **UI Extensions (`ExtensionContext.tsx`)**: The UI contains `<ExtensionPoint />` markers (e.g., inside the Subscription Tab or Navbar). External wrappers can inject new React components into these points without touching core files.

---

## 🚀 How to Run

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
