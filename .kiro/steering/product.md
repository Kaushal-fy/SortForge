# Product Overview

FileOrganiser is a browser-based static web application that organizes any type of file locally on the user's device by date, without any uploads or backend services.

## Purpose

Helps users organize messy folders by automatically grouping files by their last modified date, creating organized folder structures with renamed files - all without leaving their browser or uploading data.

## Key Features

- **Local-First**: All processing happens in the browser using File System Access API
- **Date-Based Grouping**: Automatically groups files by last modified timestamp
- **Interactive Renaming**: Users can rename groups before organizing
- **Folder Creation**: Creates date-based subfolders and moves files automatically
- **Bulk Renaming**: Renames files with folder name + sequence number
- **Universal File Support**: Works with images, videos, audio, documents, PDFs, executables, archives, code files, and more
- **Privacy-Focused**: No uploads, no tracking, no external dependencies

## Target Users

- Anyone with messy download folders
- Users organizing camera uploads or media files
- People preparing files for archival or backup
- Privacy-conscious users who don't want cloud uploads
- Professionals organizing project files by date

## User Workflow

1. Open app in browser
2. Select folder with files
3. Review auto-grouped files by date
4. Rename groups as desired
5. Confirm organization
6. Files are organized into date-based folders

## Technical Constraints

- Requires Chromium-based browser (Chrome, Edge)
- File System Access API not available in Firefox/Safari
- Works on Windows, macOS, and Linux
- No installation or server required
- Cannot access system folders (Downloads, Desktop, Documents) due to browser security
