#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

function createDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createFile(file, content = "") {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, content);
  }
}

const projectName = process.argv[2] || "boilerplate-tauri";
const root = path.join(process.cwd(), projectName);

console.log("Creation du projet :", projectName);

// Dossiers
const dirs = [
  "src",
  "src/components",
  "src/assets/images",
  "backend",          // vide, backend libre
  "src-tauri/src"
];

dirs.forEach(d => createDir(path.join(root, d)));

// Fichiers frontend
createFile(path.join(root, "src/index.html"), "<!-- HTML de base -->");
createFile(path.join(root, "src/input.css"), "");
createFile(path.join(root, "src/renderer.js"), "// JS principal");

// Composants
[
  "Modal.js",
  "Logger.js",
  "Header.js",
  "Footer.js",
  "Layout.js"
].forEach(f => createFile(path.join(root, "src/components", f), "// composant"));

// Backend (vide)
createFile(path.join(root, "backend/README.md"), "Backend libre (Rust, Go, Python, etc.)");

// Tauri
createFile(path.join(root, "src-tauri/src/main.rs"), "// main.rs");
createFile(path.join(root, "src-tauri/src/backend.rs"), "// backend.rs");
createFile(path.join(root, "src-tauri/tauri.conf.json"), "{}");
createFile(path.join(root, "src-tauri/Cargo.toml"), "[package]");

// Racine
createFile(path.join(root, "package.json"), "{}");
createFile(path.join(root, "vite.config.js"), "// vite config");
createFile(path.join(root, "tailwind.config.js"), "// tailwind config");
createFile(path.join(root, "postcss.config.cjs"), "// postcss config");

console.log("Structure generee avec succes.");
console.log("Projet cree dans :", root);