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

const projectName = process.argv[2] || "electron-boilerplate";
const root = path.join(process.cwd(), projectName);

console.log("Creation du projet Electron :", projectName);

// Dossiers principaux
const dirs = [
  "electron",
  "electron/src",
  "backend",
  "src",
  "src/components",
  "src/assets/images"
];

dirs.forEach(d => createDir(path.join(root, d)));

// Fichiers Electron
createFile(path.join(root, "electron/main.js"), "// main electron");
createFile(path.join(root, "electron/preload.js"), "// preload");
createFile(path.join(root, "electron/package.json"), JSON.stringify({
  name: projectName,
  version: "1.0.0",
  main: "main.js"
}, null, 2));
createFile(path.join(root, "electron/tailwind.config.js"), "// tailwind config");

// Fichiers frontend
createFile(path.join(root, "src/index.html"), "<!-- HTML -->");
createFile(path.join(root, "src/input.css"), "");
createFile(path.join(root, "src/renderer.js"), "// renderer");

// Composants
[
  "Modal.js",
  "Logger.js",
  "Header.js",
  "Footer.js",
  "Layout.js"
].forEach(f => createFile(path.join(root, "src/components", f), "// composant"));

// Backend libre
createFile(path.join(root, "backend/README.md"), "Backend libre (Rust, Go, Python, etc.)");

// Racine
createFile(path.join(root, "package.json"), JSON.stringify({
  name: projectName,
  version: "1.0.0",
  private: true
}, null, 2));

createFile(path.join(root, "vite.config.js"), "// vite config");

console.log("Structure Electron generee avec succes.");
console.log("Projet cree dans :", root);
