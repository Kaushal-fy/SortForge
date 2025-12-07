# Project Structure

## Organization

Static web application with minimal file structure. All files are in the root directory for simplicity.

## Folder Layout

```
FileOrganiser/
├── .kiro/              # Kiro configuration and steering files
│   └── steering/       # AI assistant guidance documents
├── index.html          # Main application entry point
├── app.js              # Core application logic
├── styles.css          # All styling
└── README.md           # Documentation
```

## File Responsibilities

- **index.html**: UI structure, sections for each workflow step
- **app.js**: State management, File System API interactions, file grouping logic, file type detection
- **styles.css**: All visual styling, animations, responsive design

## Architecture Patterns

- **State Management**: Single global state object tracking directory handle, files, and groups
- **UI Sections**: Show/hide sections based on workflow step (select → scan → group → organize → complete)
- **Async Operations**: Heavy use of async/await for file system operations
- **No Framework**: Vanilla JavaScript for zero dependencies and maximum compatibility
- **File Type Detection**: Extension-based categorization with icon mapping

## Conventions

- Keep all code in root directory (no src/ folder needed)
- Single responsibility per file
- Use semantic HTML5 elements
- CSS uses BEM-like naming for components
- JavaScript uses camelCase for variables and functions
- File type detection uses lowercase extension matching
