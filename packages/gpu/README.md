# @dojo-ng/gpu

Use a single `GpuController` per component. It manages a shadow canvas, sizing, visibility, reduced motion and migration to an optional shared host.

Part of [Dojo NG](../../README.md), a framework-agnostic web component library. BSD-3-Clause.

## Install

```bash
npm install @dojo-ng/gpu
```

## Controller API

`new GpuController(element, client, mount?)` registers a Lit controller. Supply a client without its canvas. The optional mount function returns a dedicated container, or null to disable drawing. The default is the shadow root. Call `invalidate()` after data changes and `setAnimating(on)` for continuous frames. Read `canvas` and `host` while attached. The default pixel ratio cap is 2. Set `max-pixel-ratio` to override it. Reserve `ignore-reduced-motion` for essential updates.

Observe `gpu-state` (pending, ready, lost or unsupported), `dj-gpu-ready` and `dj-gpu-error` with `detail.reason`. Parts are `canvas` and `fallback`. Supply a role, an accessible name and a fallback slot.

## Host protocol

Import `gpuHostKey` and types from `@dojo-ng/gpu/protocol`. Protocol 1 hosts implement `attach(client)` and `supports(name)`. The returned attachment provides `ready` (a promise of the chosen backend), `invalidate()`, `setVisible(on)`, `setAnimating(on)` and `detach()`. The built-in `standaloneHost` is a singleton. Use `new StandaloneHost()` only for isolation.

A client lists `backends` in order. In `init(resources)`, build buffers for the selected backend. In `render(frame)`, use time and delta in milliseconds and width and height in device pixels. WebGL 2 provides gl and viewport. WebGPU provides device, context and format. In `release()`, free private resources and keep CPU data for recovery. Never delete a shared cache entry on detach.

[Authoring guide and measured results](../../docs/gpu-components.md)
