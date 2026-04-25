#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::io::{BufRead, BufReader};
use std::process::{Command, Stdio};
use std::sync::{Arc, Mutex};
use std::path::PathBuf;
use tauri::{AppHandle, Emitter, Manager, State,WindowEvent};
use tauri_plugin_dialog;
use tauri_plugin_opener::OpenerExt;
use std::os::windows::process::CommandExt;

struct BackendProcess {
    child: Arc<Mutex<Option<std::process::Child>>>,
}

fn resolve_backend_path(app: &AppHandle) -> Result<PathBuf, String> {
    // --- DEV ---
    if cfg!(debug_assertions) {
        return Ok(PathBuf::from("../backend/dist/forege_backend.exe"));
    }

    // --- 1️⃣ À côté de l'exe ---
    if let Ok(exe_path) = std::env::current_exe() {
        if let Some(dir) = exe_path.parent() {
            let direct = dir.join("forege_backend.exe");
            if direct.exists() {
                return Ok(direct);
            }

            let in_resources = dir.join("resources").join("forege_backend.exe");
            if in_resources.exists() {
                return Ok(in_resources);
            }
        }
    }

    // --- 2️⃣ resource_dir Tauri (fallback) ---
    if let Ok(resource_dir) = app.path().resource_dir() {
        let candidate = resource_dir.join("forege_backend.exe");
        if candidate.exists() {
            return Ok(candidate);
        }
    }

    Err("forege_backend.exe introuvable (portable)".to_string())
}


#[tauri::command]
fn run_backend(
    app_handle: AppHandle,
    state: State<BackendProcess>,
    agence: String,
    path_rdf: String,
    path_in: String,
    path_out: String,
) -> Result<(), String> {
    let exe_path = resolve_backend_path(&app_handle)?;

    let mut child = Command::new(exe_path)
        .args([
            "--agence", &agence,
            "--path-rdf", &path_rdf,
            "--path-in", &path_in,
            "--path-out", &path_out,
        ])
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .creation_flags(0x08000000)
        .spawn()
        .map_err(|e| e.to_string())?;

    let stdout = child.stdout.take().ok_or("stdout error")?;
    let stderr = child.stderr.take().ok_or("stderr error")?;

    let child_arc = state.child.clone();
    *child_arc.lock().unwrap() = Some(child);

    let app_log = app_handle.clone();
    std::thread::spawn(move || {
        let reader = BufReader::new(stdout);
        for line in reader.lines().flatten() {
            let _ = app_log.emit("backend-log", line);
        }
    });

    let app_err = app_handle.clone();
    std::thread::spawn(move || {
        let reader = BufReader::new(stderr);
        for line in reader.lines().flatten() {
            let _ = app_err.emit("backend-error", line);
        }
    });

    let child_arc_wait = child_arc.clone();
    let app_exit = app_handle.clone();
    std::thread::spawn(move || {
        let mut guard = child_arc_wait.lock().unwrap();
        if let Some(child) = guard.as_mut() {
            let _ = child.wait();
        }
        *guard = None;
        let _ = app_exit.emit("backend-exit", "finished");
    });

    Ok(())
}

#[tauri::command]
fn cancel_backend(path_out: String) {
    let flag = std::path::Path::new(&path_out).join("CANCEL.FLAG");
    let _ = std::fs::write(flag, "1");
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .manage(BackendProcess {
            child: Arc::new(Mutex::new(None)),
        })
        .invoke_handler(tauri::generate_handler![run_backend, cancel_backend])

        // ✅ 2. ENSUITE on_window_event
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { .. } = event {
                let _ = window.app_handle().emit("ui-close-requested", ());
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}