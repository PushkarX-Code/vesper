// The Code and Agent spaces on Windows: one folder the user picks, its files, and a terminal inside it.
// The web page never chooses the folder itself. Only the system folder picker can, and every path that
// comes from the page is checked to stay inside that folder.
use serde::Serialize;
use std::{
    collections::HashMap,
    fs,
    io::Read,
    path::{Component, Path, PathBuf},
    process::{Command, Stdio},
    sync::Mutex,
};
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_dialog::DialogExt;

const MAX_FILES: usize = 3000;
const MAX_READ: u64 = 1_500_000;
const SKIP: &[&str] = &[
    "node_modules", ".git", "target", "dist", "build", ".next", ".venv", "venv", "__pycache__", ".cache", ".idea", ".vs",
];

#[derive(Default)]
pub struct Workspace {
    root: Mutex<Option<PathBuf>>,
    running: Mutex<HashMap<String, u32>>,
}

#[derive(Serialize)]
pub struct Info {
    name: String,
    path: String,
}

#[derive(Serialize)]
pub struct Entry {
    name: String,
    size: u64,
}

#[derive(Serialize, Clone)]
struct Out {
    id: String,
    text: String,
}

fn info(root: &Path) -> Info {
    Info {
        name: root.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_else(|| root.display().to_string()),
        path: root.display().to_string(),
    }
}

fn saved_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("workspace.txt"))
}

fn root(ws: &Workspace) -> Result<PathBuf, String> {
    ws.root.lock().unwrap().clone().ok_or_else(|| "Open a folder first.".into())
}

// Turns a path from the page into a real path, or refuses it. Links that lead outside the folder are refused too.
fn inside(root: &Path, rel: &str) -> Result<PathBuf, String> {
    let mut path = root.to_path_buf();
    for part in Path::new(rel).components() {
        match part {
            Component::Normal(p) => {
                // A colon would reach another drive or a hidden stream on Windows.
                if p.to_string_lossy().contains(':') {
                    return Err("That name can't be used.".into());
                }
                path.push(p)
            }
            Component::CurDir => {}
            _ => return Err("That path is outside the open folder.".into()),
        }
    }
    let real_root = root.canonicalize().map_err(|e| e.to_string())?;
    let mut existing = path.as_path();
    while fs::symlink_metadata(existing).is_err() {
        existing = existing.parent().ok_or("That path is outside the open folder.")?;
    }
    if !existing.canonicalize().map_err(|e| e.to_string())?.starts_with(&real_root) {
        return Err("That path is outside the open folder.".into());
    }
    Ok(path)
}

#[tauri::command]
pub async fn ws_pick(app: AppHandle, ws: State<'_, Workspace>) -> Result<Option<Info>, String> {
    let picker = app.clone();
    let picked = tauri::async_runtime::spawn_blocking(move || picker.dialog().file().blocking_pick_folder())
        .await
        .map_err(|e| e.to_string())?;
    let Some(folder) = picked else { return Ok(None) };
    let path = folder.into_path().map_err(|e| e.to_string())?;
    let _ = fs::write(saved_file(&app)?, path.to_string_lossy().as_bytes());
    let result = info(&path);
    *ws.root.lock().unwrap() = Some(path);
    Ok(Some(result))
}

// The folder from last time, if it is still there.
#[tauri::command]
pub fn ws_info(app: AppHandle, ws: State<'_, Workspace>) -> Option<Info> {
    let mut current = ws.root.lock().unwrap();
    if current.is_none() {
        let saved = PathBuf::from(fs::read_to_string(saved_file(&app).ok()?).ok()?);
        if saved.is_dir() {
            *current = Some(saved);
        }
    }
    current.as_deref().map(info)
}

#[tauri::command]
pub fn ws_close(app: AppHandle, ws: State<'_, Workspace>) {
    *ws.root.lock().unwrap() = None;
    if let Ok(file) = saved_file(&app) {
        let _ = fs::remove_file(file);
    }
}

#[tauri::command]
pub async fn ws_list(ws: State<'_, Workspace>) -> Result<Vec<Entry>, String> {
    let root = root(&ws)?;
    let mut found = Vec::new();
    let mut dirs = vec![root.clone()];
    while let Some(dir) = dirs.pop() {
        let Ok(items) = fs::read_dir(&dir) else { continue };
        for item in items.flatten() {
            let Ok(kind) = item.file_type() else { continue };
            let name = item.file_name().to_string_lossy().into_owned();
            if kind.is_dir() {
                if !SKIP.contains(&name.as_str()) {
                    dirs.push(item.path());
                }
            } else if kind.is_file() {
                if let Ok(rel) = item.path().strip_prefix(&root) {
                    found.push(Entry {
                        name: rel.to_string_lossy().replace('\\', "/"),
                        size: item.metadata().map(|m| m.len()).unwrap_or(0),
                    });
                }
            }
            if found.len() >= MAX_FILES {
                return Ok(found);
            }
        }
    }
    Ok(found)
}

#[tauri::command]
pub async fn ws_read(ws: State<'_, Workspace>, path: String) -> Result<String, String> {
    let file = inside(&root(&ws)?, &path)?;
    let size = fs::metadata(&file).map_err(|_| "That file doesn't exist.".to_string())?.len();
    if size > MAX_READ {
        return Err("That file is too large to open here.".into());
    }
    let bytes = fs::read(&file).map_err(|e| e.to_string())?;
    if bytes.contains(&0) {
        return Err("That file isn't text.".into());
    }
    String::from_utf8(bytes).map_err(|_| "That file isn't UTF 8 text.".into())
}

#[tauri::command]
pub async fn ws_write(ws: State<'_, Workspace>, path: String, content: String) -> Result<(), String> {
    let root = root(&ws)?;
    let file = inside(&root, &path)?;
    if file == root {
        return Err("Give the file a name.".into());
    }
    if let Some(dir) = file.parent() {
        fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    }
    fs::write(&file, content).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn ws_rename(ws: State<'_, Workspace>, from: String, to: String) -> Result<(), String> {
    let root = root(&ws)?;
    let (a, b) = (inside(&root, &from)?, inside(&root, &to)?);
    if b.exists() {
        return Err("That file already exists.".into());
    }
    if let Some(dir) = b.parent() {
        fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    }
    fs::rename(a, b).map_err(|e| e.to_string())
}

// Files only, never folders.
#[tauri::command]
pub async fn ws_delete(ws: State<'_, Workspace>, path: String) -> Result<(), String> {
    let file = inside(&root(&ws)?, &path)?;
    if !file.is_file() {
        return Err("Only files can be deleted here.".into());
    }
    fs::remove_file(file).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn ws_is_dir(ws: State<'_, Workspace>, path: String) -> bool {
    root(&ws).and_then(|r| inside(&r, &path)).map(|p| p.is_dir()).unwrap_or(false)
}

fn shell(command: &str) -> Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let mut cmd = Command::new("cmd.exe");
        // The first step switches the output to UTF 8. /S keeps the quotes in the command as typed.
        cmd.raw_arg(format!("/D /S /C \"chcp 65001>nul & {command}\""));
        cmd.creation_flags(0x0800_0000); // no console window
        cmd
    }
    #[cfg(not(windows))]
    {
        use std::os::unix::process::CommandExt;
        let mut cmd = Command::new("sh");
        cmd.arg("-c").arg(command).process_group(0);
        cmd
    }
}

fn pump(app: AppHandle, id: String, mut from: impl Read + Send + 'static) -> std::thread::JoinHandle<()> {
    std::thread::spawn(move || {
        let mut buf = [0u8; 8192];
        let mut rest: Vec<u8> = Vec::new();
        while let Ok(n) = from.read(&mut buf) {
            if n == 0 {
                break;
            }
            rest.extend_from_slice(&buf[..n]);
            // Keep a letter that was cut in half for the next round.
            let cut = match std::str::from_utf8(&rest) {
                Ok(_) => rest.len(),
                Err(e) if e.error_len().is_none() => e.valid_up_to(),
                Err(_) => rest.len(),
            };
            let text = String::from_utf8_lossy(&rest[..cut]).into_owned();
            rest.drain(..cut);
            let _ = app.emit("term-out", Out { id: id.clone(), text });
        }
    })
}

// Runs one command in the open folder and sends its output as it comes. Returns the exit code.
#[tauri::command]
pub async fn run_command(app: AppHandle, ws: State<'_, Workspace>, id: String, command: String, cwd: String) -> Result<i32, String> {
    let dir = inside(&root(&ws)?, &cwd)?;
    let mut child = shell(&command)
        .current_dir(dir)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .map_err(|e| e.to_string())?;
    ws.running.lock().unwrap().insert(id.clone(), child.id());
    let out = child.stdout.take().map(|s| pump(app.clone(), id.clone(), s));
    let err = child.stderr.take().map(|s| pump(app.clone(), id.clone(), s));
    let status = tauri::async_runtime::spawn_blocking(move || {
        let status = child.wait();
        // A server left in the background keeps the pipes open, so only wait a moment for the last lines.
        for _ in 0..20 {
            if out.as_ref().map_or(true, |t| t.is_finished()) && err.as_ref().map_or(true, |t| t.is_finished()) {
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(50));
        }
        status
    })
    .await
    .map_err(|e| e.to_string());
    ws.running.lock().unwrap().remove(&id);
    Ok(status?.map_err(|e| e.to_string())?.code().unwrap_or(-1))
}

fn kill_tree(pid: u32) {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let _ = Command::new("taskkill").args(["/T", "/F", "/PID", &pid.to_string()]).creation_flags(0x0800_0000).status();
    }
    #[cfg(not(windows))]
    {
        let _ = Command::new("kill").args(["-9", &format!("-{pid}")]).status();
    }
}

#[tauri::command]
pub async fn stop_command(ws: State<'_, Workspace>, id: String) -> Result<(), String> {
    let pid = ws.running.lock().unwrap().get(&id).copied();
    if let Some(pid) = pid {
        kill_tree(pid);
    }
    Ok(())
}

pub fn stop_all(ws: &Workspace) {
    for (_, pid) in ws.running.lock().unwrap().drain() {
        kill_tree(pid);
    }
}

// Opens a web page in the user's own browser.
#[tauri::command]
pub fn open_url(url: String) -> Result<(), String> {
    let ok = (url.starts_with("https://") || url.starts_with("mailto:"))
        && !url.chars().any(|c| c.is_whitespace() || c.is_control() || c == '"');
    if !ok {
        return Err("Only web links can be opened.".into());
    }
    #[cfg(windows)]
    let result = Command::new("rundll32.exe").args(["url.dll,FileProtocolHandler", &url]).spawn();
    #[cfg(not(windows))]
    let result = Command::new("xdg-open").arg(&url).spawn();
    result.map(|_| ()).map_err(|e| e.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn paths_stay_inside() {
        let base = std::env::temp_dir().join(format!("vesper-ws-{}", std::process::id()));
        let root = base.join("project");
        fs::create_dir_all(root.join("src")).unwrap();
        fs::write(base.join("secret.txt"), "no").unwrap();
        assert!(inside(&root, "src/new/file.js").is_ok());
        assert!(inside(&root, "").is_ok());
        assert!(inside(&root, "../secret.txt").is_err());
        assert!(inside(&root, "src/../../secret.txt").is_err());
        assert!(inside(&root, "/etc/passwd").is_err());
        assert!(inside(&root, "a.txt:hidden").is_err());
        #[cfg(unix)]
        {
            std::os::unix::fs::symlink(&base, root.join("link")).unwrap();
            assert!(inside(&root, "link/secret.txt").is_err());
            std::os::unix::fs::symlink(base.join("gone"), root.join("dangling")).unwrap();
            assert!(inside(&root, "dangling").is_err());
        }
        fs::remove_dir_all(&base).unwrap();
    }
}
