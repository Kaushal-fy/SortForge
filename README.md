# FileOrganiser

A browser-based file organization tool that works entirely locally on your device. Organizes any file type by date. No uploads, no backend, no installation required.

## Features

- 📁 Select any folder containing files
- 📅 Automatically group files by date (last modified)
- ✏️ Rename groups interactively
- 🗂️ Create subfolders and move files automatically
- 🔢 Bulk rename files with sequence numbers
- 📊 Supports all file types: images, videos, audio, documents, PDFs, executables, and more
- 🔒 100% local - no data leaves your device

## Supported File Types

- **Images**: JPG, PNG, GIF, WebP, BMP, HEIC, SVG, ICO
- **Videos**: MP4, AVI, MOV, WMV, FLV, MKV, WebM, M4V
- **Audio**: MP3, WAV, FLAC, AAC, OGG, WMA, M4A
- **Documents**: PDF, DOC, DOCX, TXT, RTF, ODT
- **Spreadsheets**: XLS, XLSX, CSV, ODS
- **Presentations**: PPT, PPTX, ODP
- **Archives**: ZIP, RAR, 7Z, TAR, GZ
- **Executables**: EXE, MSI, APP, DMG, DEB, RPM
- **Code**: JS, PY, Java, CPP, C, HTML, CSS, JSON, XML
- **And more**: Any file type can be organized

## How to Use

1. Open `index.html` in a modern browser (Chrome, Edge, or Chromium-based)
2. Click "Select Folder to Organize"
3. Choose a folder containing your files
4. Review the automatically grouped files (grouped by type and date)
5. **Customize organization:**
   - Edit parent folder names (e.g., "Image_Files")
   - Edit date subfolder names (e.g., "2024-12-01")
   - Click "Change Destination" to move a file type to a different location
   - Check "Merge all dates" to combine all dates into one folder
6. Click "Organize Files"

## Organization Options

### Default Structure
```
Your_Folder/
├── Image_Files/              ← Editable parent folder name
│   ├── 2024-12-01/          ← Editable date folder name
│   │   ├── 2024-12-01_001.jpg
│   │   └── 2024-12-01_002.png
│   └── 2024-12-05/
│       └── 2024-12-05_001.jpg
└── Audio_Files/
    └── 2024-12-02/
        └── 2024-12-02_001.mp3
```

### Merge All Dates
Check "Merge all dates into one folder" to combine everything:
```
Your_Folder/
├── Image_Files/              ← All images in one folder
│   ├── Image_Files_001.jpg
│   ├── Image_Files_002.png
│   └── Image_Files_003.jpg
└── Audio_Files/
    ├── Audio_Files_001.mp3
    └── Audio_Files_002.mp3
```

### Merge Specific Dates
1. Check the boxes next to specific date groups you want to merge
2. Click "🔗 Merge Selected Dates"
3. Enter a name for the merged folder
4. Example: Merge 2024-12-01 and 2024-12-05 into "December_Week1"

```
Your_Folder/
└── Image_Files/
    ├── December_Week1/       ← Merged from 2024-12-01 and 2024-12-05
    │   ├── December_Week1_001.jpg
    │   ├── December_Week1_002.png
    │   └── December_Week1_003.jpg
    └── 2024-12-10/          ← Not merged, stays separate
        └── 2024-12-10_001.jpg
```

### Custom Destination
Move any file type folder to a different location:
- Source: `C:\Downloads\test_directory1\`
- Audio files → `C:\Users\Desktop\test_directory2\Audio_Files\`
- Image files → Default (stays in source folder)

**Note:** If the selected folder contains subdirectories, the app will automatically create an "Organized_Files" folder and perform all organization within it, keeping your existing folder structure safe.

## Browser Requirements

- Chrome 86+
- Edge 86+
- Any Chromium-based browser with File System Access API support

**Note:** Firefox and Safari do not currently support the File System Access API.

## Folder Restrictions

Due to browser security policies, you **cannot** select these folders:
- Downloads
- Desktop
- Documents
- System folders (Program Files, Windows, etc.)

**Workaround:** Create a new folder in a different location (e.g., `C:\MyFiles` or `D:\Organize`) and copy your files there first, then select that folder in the app.

## Privacy & Security

- All processing happens in your browser
- No data is uploaded to any server
- Files remain on your local device
- No tracking or analytics

## Technical Stack

- Vanilla JavaScript (ES6+)
- File System Access API
- CSS3 with animations
- No dependencies or frameworks

## Use Cases

- Organize downloaded files by date
- Sort camera uploads chronologically
- Clean up messy project folders
- Archive files by time period
- Prepare files for backup

## Safety

The app requests read/write permissions to organize your files. It will:
- Only access the folder you explicitly select
- Create subfolders within that folder (or within "Organized_Files" if subdirectories detected)
- Move files within that folder
- Never delete originals until successfully copied
- Automatically protect existing folder structures by organizing files separately

## License

MIT
