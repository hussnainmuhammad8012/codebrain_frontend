# CodeBrain Desktop

CodeBrain is a desktop application for exploring a software project as a connected system rather than a collection of unrelated files. It combines a React interface, an interactive graph canvas, contextual code inspection, AI chat, and perspective-based views, backed by a local Node.js analysis service.

## Main interface

- Load a project into the analysis backend
- Explore code entities and their relationships in an interactive graph
- Inspect selected nodes and source code
- Switch between analytical perspectives
- Ask questions about the loaded project through the chat panel
- Receive live client updates over WebSockets

## Architecture

This repository contains the desktop-facing application:

- `src/components/` — toolbar, graph canvas, node details, chat, project loading, code modal, and perspective controls
- `src/store/` — shared client state
- `src/hooks/` — client-side integrations such as WebSocket updates
- `electron/` — Electron main and preload processes
- Vite builds the React renderer; Electron packages it as a desktop application

The companion service is maintained separately in [CodeBrain Backend](https://github.com/hussnainmuhammad8012/codebrain_backend).

## Technology

- React 18 and Vite 5
- Electron 30
- Zustand for client state
- Cytoscape and Dagre layout for graph visualization
- React Markdown and syntax highlighting
- Lucide React icons

## Requirements

- Node.js and npm
- The CodeBrain backend repository
- Windows, macOS, or Linux for the corresponding Electron build target

## Run in development

Start the backend first, following its README. Then install frontend dependencies:

```bash
npm ci
```

Start the Vite interface:

```bash
npm run dev
```

For the combined Electron development workflow:

```bash
npm run electron:dev
```

## Build

Create the web renderer bundle:

```bash
npm run build
```

Package the desktop application using the configured Electron Builder target:

```bash
npm run electron:build
```

The Electron build configuration expects the backend repository beside this repository at the relative path configured in `package.json`. Keep generated build output and installed dependencies out of Git.

## Project status

CodeBrain is a personal project exploring graph-based codebase understanding and AI-assisted software analysis. The UI is a desktop client; project scanning, parsing, graph persistence, and AI provider calls are handled by the backend service.
