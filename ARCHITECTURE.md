# Web PDF Editor Technical Architecture Specification

## 🏛️ Dual-Layer Canvas Engine

Web PDF Editor decouples document background rendering from interactive annotations using two layered `<canvas>` elements:

1. **Base PDF Layer (`pdfCanvasRef`):**
   - Renders the underlying vector PDF document at high resolution.
   - Scaled with device pixel ratio (DPI) to prevent pixelation during deep zoom.
   - Remains static during mouse gestures to avoid expensive re-renders.

2. **Annotation Layer (`drawCanvasRef`):**
   - Positioned absolutely above the base canvas.
   - Captures high-frequency mouse and stylus pointer events at 60 FPS.
   - Renders vector stroke paths, highlighter translucency (`rgba`), text overlays, and PNG signature stamps.

```mermaid
sequenceDiagram
    autonumber
    actor User as Signer / Editor
    participant Toolbar as Toolbar Component
    participant Canvas as PDFCanvas (Dual Layer)
    participant State as History & State Engine
    participant Engine as pdf-lib Serializer

    User->>Toolbar: Click "Sign"
    Toolbar->>User: Display Signature Drawing Modal
    User->>Toolbar: Draw Signature & Confirm
    Toolbar->>Canvas: Set active stamp to Signature PNG
    User->>Canvas: Click on Page 2 (Target Coordinate)
    Canvas->>State: Append AnnotationItem (type="signature", x, y, width, height)
    Canvas->>Canvas: Redraw Vector Annotation Layer
    User->>Toolbar: Click "Export PDF"
    Toolbar->>Engine: Pass Original ArrayBuffer + Annotation List
    Engine->>Engine: Embed PNG Signatures & Vector Text Lines into PDF
    Engine->>User: Trigger Binary File Download
```
