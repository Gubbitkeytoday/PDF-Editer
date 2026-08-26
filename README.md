# Web PDF Editor 📄✍️

<div align="center">

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![PDF-Lib](https://img.shields.io/badge/PDF--Lib-Embedded_Export-EC1C24?style=for-the-badge)](https://pdf-lib.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

**Enterprise-grade, client-side PDF document editor, markup engine, and electronic signature platform.**

[Overview](#-executive-summary) • [Visual Gallery](#-visual-gallery) • [System Architecture](#-system-architecture) • [Key Capabilities](#-key-features--engineering-highlights) • [Getting Started](#-getting-started--local-development) • [PDF Engine Design](#-pdf-rendering--vector-export-engine)

</div>

---

## 📖 Executive Summary

**Web PDF Editor** is a fast, secure, browser-native document editing suite. It eliminates the need for heavyweight desktop software or privacy-compromising cloud servers by executing all PDF rendering, vector annotations, freehand drawings, text insertions, electronic signature stamping, and document reconstruction **100% client-side**.

---

## 📸 Visual Gallery

<details open>
<summary><b>Click to expand document editor interface previews</b></summary>
<br>

| 📄 Document Overview & Annotation Canvas | ✍️ Electronic Signature Pad & Drawing |
| :---: | :---: |
| [![Document Overview](docs/screenshots/1_editor_overview.png)](docs/screenshots/1_editor_overview.png)<br>**Main Workspace.** Multi-page thumbnail navigator, vector annotation layer, and precision zoom. | [![Electronic Signature](docs/screenshots/3_signature_drawing.png)](docs/screenshots/3_signature_drawing.png)<br>**E-Signature Pad.** High-precision smoothing, signature stamping, and vector pen markup. |

| 📝 Text Insertion & Highlight Markup |
| :---: |
| [![Text Annotations](docs/screenshots/2_annotations_text.png)](docs/screenshots/2_annotations_text.png)<br>**Text & Highlight Tool.** Inline dynamic text entry boxes, highlighter overlay, and rotation controls. |

</details>

---

## ⚡ Key Features & Engineering Highlights

| Feature | Technology | Engineering Highlights |
| :--- | :--- | :--- |
| **🛡️ 100% Client-Side Privacy** | HTML5 Canvas + `pdf-lib` | Documents never leave the browser; zero server transmission of confidential agreements. |
| **✍️ Electronic Signature Pad** | Vector Canvas Smoothing | Smooth quadratic curve rendering, transparent PNG export, and scalable stamp placement. |
| **🖍️ Multi-Layer Markup Engine** | Dual-Canvas Overlay Architecture | Isolates raw PDF rendering from active vector annotations, ensuring 60fps interaction. |
| **↩️ Full Undo / Redo Stack** | Immutable History State Array | Complete state snapshots for drawing paths, text insertions, and signature placements. |
| **🔍 High-DPI Zoom & Rotation** | Subpixel Vector Transformation | Crisp text and line rendering across any zoom level from 50% to 250%. |
| **📦 Pure Client PDF Export** | `pdf-lib` Serialization | Generates immutable, standard-compliant PDF files containing embedded vector fonts and raster signatures. |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph UI["1. React 18 / Tailwind UI Layer"]
        Toolbar["Toolbar (Pen, Highlight, Text, Sign, Zoom, Rotate, Export)"]
        Sidebar["ThumbnailSidebar (Page Navigation & Previews)"]
        SigModal["SignatureModal (Canvas Vector Signature Pad)"]
    end

    subgraph CanvasViewport["2. Dual-Layer Canvas Viewport"]
        BaseCanvas["Base PDF Render Layer (PDF.js / Vector Canvas)"]
        OverlayCanvas["Vector Annotation Overlay Layer (Draw, Highlight, Stamp)"]
        DynamicInput["Inline Dynamic Text Entry Node"]
    end

    subgraph StateEngine["3. State & History Engine"]
        AnnotationState["Annotation State Array [{ id, page, type, points, text, sig }]"]
        UndoRedoStack["Undo / Redo Stack (Snapshot History)"]
    end

    subgraph ExportEngine["4. Client-Side PDF Generation"]
        PDFLibLoader["pdf-lib PDFDocument Loader"]
        VectorEmbedder["Draw Line, Text & Signature PNG Image Embedder"]
        BlobDownloader["Uint8Array Binary Stream -> Browser Download"]
    end

    Toolbar --> CanvasViewport
    Sidebar --> CanvasViewport
    SigModal --> OverlayCanvas

    OverlayCanvas --> AnnotationState
    DynamicInput --> AnnotationState
    AnnotationState --> UndoRedoStack

    Toolbar -->|Export Clicked| ExportEngine
    AnnotationState --> VectorEmbedder
    PDFLibLoader --> VectorEmbedder --> BlobDownloader
```

---

## 📂 Project Structure

```text
pdf-editer/
├── .github/                      # GitHub Issue & PR Templates
│   ├── ISSUE_TEMPLATE/           # Standardized Bug & Feature templates
│   ├── PULL_REQUEST_TEMPLATE.md  # PR Quality assurance checklist
│   ├── CODEOWNERS                # Repository Maintainer Directives
│   └── dependabot.yml            # Automated Dependency Security
│
├── docs/                         # Architecture & Documentation
│   ├── ARCHITECTURE.md           # Deep Technical Design & Canvas Layering
│   ├── DEPLOYMENT.md             # Production Deployment Runbook
│   └── screenshots/              # High-Resolution UI Showcase Images
│       ├── 1_editor_overview.png # Document Editor Viewport
│       ├── 2_annotations_text.png# Text Insertion & Highlight
│       └── 3_signature_drawing.png# Electronic Signature Pad
│
├── src/                          # TypeScript React Application Source
│   ├── components/               # Modular UI Components
│   │   ├── Toolbar.tsx           # Top Ribbon & Annotation Action Bar
│   │   ├── PDFCanvas.tsx         # Dual-Layer PDF & Markup Canvas Viewport
│   │   ├── ThumbnailSidebar.tsx  # Multi-Page Thumbnail Navigation
│   │   └── SignatureModal.tsx    # Electronic Signature Drawing Pad
│   ├── lib/                      # Core PDF & Export Engines
│   │   ├── types.ts              # Annotation & Document TypeScript Interfaces
│   │   └── pdf-engine.ts         # pdf-lib Vector Document Serializer
│   ├── App.tsx                   # Master Application State & Viewport Shell
│   ├── main.tsx                  # React DOM Entry Point
│   └── index.css                 # Tailwind CSS Directives & Custom Scrollbars
│
├── index.html                    # HTML5 Application Shell
├── package.json                  # Dependencies & Build Scripts
├── tsconfig.json                 # Strict TypeScript Configuration
├── tailwind.config.js            # Tailwind Theme Extensions
├── postcss.config.js             # PostCSS Configuration
├── vite.config.ts                # Vite Bundler & Optimizer Config
└── README.md                     # Executive Documentation
```

---

## 💻 Getting Started & Local Development

### Prerequisites
- **Node.js** `>= 18.x`
- **npm** or **pnpm**

### 1. Clone the Repository
```bash
git clone https://github.com/Gubbitkeytoday/PDF-Editer.git
cd PDF-Editer
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development Server
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 🤝 Contributing

Contributions are welcome! Please read our **[CONTRIBUTING.md](CONTRIBUTING.md)** and **[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)** before submitting pull requests.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for complete terms.

<div align="center">
Built with ❤️ for privacy-first electronic document workflows.
</div>
