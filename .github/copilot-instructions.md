<!-- Generated guidance for AI coding agents working on the WinterCamp Cocos Creator project -->
# Copilot instructions — WinterCamp (Cocos Creator)

This file gives concise, actionable guidance for AI coding agents editing this repository. Keep changes minimal, respect Cocos Creator conventions, and reference concrete files below when making edits.

- **Project type:** Cocos Creator 3.x TypeScript project (creator: v3.8.7). Key project root: repository root contains `package.json`, `tsconfig.json`, `assets/`, `build/`, `library/`, `temp/`.
- **Where gameplay logic lives:** `assets/scripts/` (example: `PlayerController.ts`, `UIManager.ts`, `ShopMenu.ts`). Use the Cocos decorators (`@ccclass`, `@property`) and Node/component APIs.
- **Scenes:** `assets/scenes/*.scene` — do not change scene UUIDs in `assets/` or `library/` unless intentionally modifying scenes inside the editor.
- **TypeScript config:** `tsconfig.json` extends `temp/tsconfig.cocos.json`. The editor controls compilation; avoid editing the `temp/` config unless you understand Cocos build pipeline.

Guidelines for edits
- Use the same decorator and export patterns found in `assets/scripts/*.ts` (e.g. `@ccclass('UIManager') export class UIManager extends Component { ... }`).
- When accessing other components, prefer `getComponent(...)` (see `UIManager.ts` lazy getter for `ShopMenu`).
- Use `@property({type: Node})` for Node references bound in the editor, and do not replace these with raw query selectors unless necessary.
- Preserve physics and input usage patterns: `PlayerController.ts` uses `input.on(Input.EventType.TOUCH_MOVE, ...)` and `RigidBody2D` linearVelocity — keep event registration and cleanup patterns consistent.
- Toggle node visibility via `node.active` (example: `UIManager.toggleShopMenu()` toggles `shopMenuNode.active`).

Build / run / debug
- This repo relies on the Cocos Creator editor for building and previewing. To build or preview, open the project folder in Cocos Creator (v3.8.7) and use the Editor's Preview / Build panel.
- There are no `npm` build scripts in `package.json`. Do not assume an npm-based build pipeline unless you add one and document it here.

Repository-specific constraints
- Avoid editing `assets/*.meta`, `library/`, or `temp/` files by hand — these are generated and managed by the editor. Manual edits can break asset linking.
- Scenes and prefab UUIDs are significant; moving or renaming script classes without updating scene bindings in the editor will break references.

Examples to reference when modifying code
- Lazy component lookup (UIManager): `assets/scripts/UIManager.ts` — shows pattern for editor-assigned `Node` and `getComponent` caching.
- Input + physics (PlayerController): `assets/scripts/PlayerController.ts` — shows registering `input.on(...)`, velocity clamping and usage of `RigidBody2D`.

When making PRs or automated edits
- Keep changes small and focused; prefer one logical change per PR.
- If you rename a script class or decorator name, include instructions for updating scene bindings in the PR description (which scene/prefab needs manual rebind in the editor).

If something is not discoverable from files
- For build/release steps that require the editor or native toolchains (Android/iOS), ask a human — the repository does not contain scripts to perform these without the Cocos Creator GUI or CI helpers.

Contact for follow-up
- If any guidance is unclear or you need examples for a specific change (e.g., adding a new Node property or wiring up a scene), ask for the target file and intended behavior so the next patch can include concrete code edits.

-- End of file
