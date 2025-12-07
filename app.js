// State management
let state = {
    directoryHandle: null,
    files: [],
    typeGroups: [],
    needsOrganizedFolder: false,
    organizedFolderHandle: null,
    destinationHandles: {} // Store custom destination directories per type
};

// UI Elements
const sections = {
    selectFolder: document.getElementById('selectFolder'),
    scanning: document.getElementById('scanning'),
    grouping: document.getElementById('grouping'),
    organizing: document.getElementById('organizing'),
    complete: document.getElementById('complete')
};

// Initialize
document.getElementById('pickFolderBtn').addEventListener('click', selectFolder);
document.getElementById('organizeBtn').addEventListener('click', organizeFiles);
document.getElementById('cancelBtn').addEventListener('click', () => showSection('selectFolder'));
document.getElementById('startOverBtn').addEventListener('click', () => {
    state = { 
        directoryHandle: null, 
        files: [], 
        typeGroups: [], 
        needsOrganizedFolder: false,
        organizedFolderHandle: null,
        destinationHandles: {}
    };
    showSection('selectFolder');
});

// Check File System Access API support
if (!('showDirectoryPicker' in window)) {
    alert('Your browser does not support the File System Access API. Please use Chrome, Edge, or another Chromium-based browser.');
}

function showSection(sectionName) {
    Object.values(sections).forEach(section => section.classList.add('hidden'));
    sections[sectionName].classList.remove('hidden');
}

async function selectFolder() {
    try {
        state.directoryHandle = await window.showDirectoryPicker({
            mode: 'readwrite'
        });
        
        showSection('scanning');
        await scanFiles();
    } catch (err) {
        if (err.name !== 'AbortError') {
            let errorMsg = 'Error accessing folder: ' + err.message;
            
            // Check for common restricted folder errors
            if (err.message.includes('system files') || 
                err.name === 'SecurityError' ||
                err.name === 'NotAllowedError') {
                errorMsg = `Cannot access this folder due to browser security restrictions.\n\n` +
                          `The following folders are typically restricted:\n` +
                          `• Downloads\n` +
                          `• Desktop\n` +
                          `• Documents\n` +
                          `• System folders\n\n` +
                          `Solution: Create a new folder (e.g., "MyFiles") in a different location ` +
                          `and copy your files there first, then select that folder.`;
            }
            
            alert(errorMsg);
        }
        showSection('selectFolder');
    }
}

async function scanFiles() {
    state.files = [];
    let hasSubdirectories = false;
    
    // Scan all files in the directory
    for await (const entry of state.directoryHandle.values()) {
        if (entry.kind === 'file') {
            const file = await entry.getFile();
            state.files.push({
                name: entry.name,
                handle: entry,
                file: file,
                timestamp: file.lastModified,
                date: new Date(file.lastModified),
                type: getFileType(entry.name),
                size: file.size
            });
        } else if (entry.kind === 'directory') {
            hasSubdirectories = true;
        }
    }
    
    if (state.files.length === 0) {
        alert('No files found in this folder.');
        showSection('selectFolder');
        return;
    }
    
    // Store whether we need to create an organized folder
    state.needsOrganizedFolder = hasSubdirectories;
    
    groupFilesByDate();
    displayGroups();
    
    // Update UI message if organizing into subfolder
    const infoElement = document.getElementById('groupingInfo');
    if (state.needsOrganizedFolder) {
        infoElement.textContent = 'Files will be organized in a new "Organized_Files" folder to keep existing folders safe';
        infoElement.style.color = '#667eea';
        infoElement.style.fontWeight = '600';
    } else {
        infoElement.textContent = 'Review and rename groups before organizing';
        infoElement.style.color = '';
        infoElement.style.fontWeight = '';
    }
    
    showSection('grouping');
}

function getFileType(filename) {
    const ext = filename.substring(filename.lastIndexOf('.')).toLowerCase();
    
    // Images
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.heic', '.svg', '.ico'].includes(ext)) {
        return 'image';
    }
    // Videos
    if (['.mp4', '.avi', '.mov', '.wmv', '.flv', '.mkv', '.webm', '.m4v'].includes(ext)) {
        return 'video';
    }
    // Audio
    if (['.mp3', '.wav', '.flac', '.aac', '.ogg', '.wma', '.m4a'].includes(ext)) {
        return 'audio';
    }
    // Documents
    if (['.pdf', '.doc', '.docx', '.txt', '.rtf', '.odt'].includes(ext)) {
        return 'document';
    }
    // Spreadsheets
    if (['.xls', '.xlsx', '.csv', '.ods'].includes(ext)) {
        return 'spreadsheet';
    }
    // Presentations
    if (['.ppt', '.pptx', '.odp'].includes(ext)) {
        return 'presentation';
    }
    // Archives
    if (['.zip', '.rar', '.7z', '.tar', '.gz'].includes(ext)) {
        return 'archive';
    }
    // Executables
    if (['.exe', '.msi', '.app', '.dmg', '.deb', '.rpm'].includes(ext)) {
        return 'executable';
    }
    // Code
    if (['.js', '.py', '.java', '.cpp', '.c', '.html', '.css', '.json', '.xml'].includes(ext)) {
        return 'code';
    }
    
    return 'other';
}

function getFileTypeIcon(type) {
    const icons = {
        image: '🖼️',
        video: '🎬',
        audio: '🎵',
        document: '📄',
        spreadsheet: '📊',
        presentation: '📽️',
        archive: '📦',
        executable: '⚙️',
        code: '💻',
        other: '📁'
    };
    return icons[type] || '📁';
}

function groupFilesByDate() {
    // Sort files by type first, then by date
    state.files.sort((a, b) => {
        if (a.type !== b.type) {
            return a.type.localeCompare(b.type);
        }
        return a.timestamp - b.timestamp;
    });
    
    const typeGroups = {};
    
    // Group by file type first
    state.files.forEach(file => {
        if (!typeGroups[file.type]) {
            typeGroups[file.type] = {
                type: file.type,
                typeName: file.type.charAt(0).toUpperCase() + file.type.slice(1) + '_Files',
                dateGroups: {}
            };
        }
        
        const dateKey = file.date.toISOString().split('T')[0]; // YYYY-MM-DD
        if (!typeGroups[file.type].dateGroups[dateKey]) {
            typeGroups[file.type].dateGroups[dateKey] = {
                date: dateKey,
                dateName: formatDateForFolder(file.date),
                files: []
            };
        }
        
        typeGroups[file.type].dateGroups[dateKey].files.push(file);
    });
    
    // Convert to array format
    state.typeGroups = Object.values(typeGroups).map(typeGroup => ({
        type: typeGroup.type,
        typeName: typeGroup.typeName,
        dateGroups: Object.values(typeGroup.dateGroups)
    }));
}

function formatDateForFolder(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function displayGroups() {
    const groupsList = document.getElementById('groupsList');
    groupsList.innerHTML = '';
    
    for (const typeGroup of state.typeGroups) {
        // Create type group container
        const typeGroupDiv = document.createElement('div');
        typeGroupDiv.className = 'type-group';
        
        // Type header (parent folder)
        const typeHeaderDiv = document.createElement('div');
        typeHeaderDiv.className = 'type-header';
        
        const typeInput = document.createElement('input');
        typeInput.type = 'text';
        typeInput.value = typeGroup.typeName;
        typeInput.className = 'type-name-input';
        typeInput.dataset.groupType = typeGroup.type;
        
        const totalFiles = typeGroup.dateGroups.reduce((sum, dg) => sum + dg.files.length, 0);
        const typeCountSpan = document.createElement('span');
        typeCountSpan.className = 'type-count';
        typeCountSpan.textContent = `${getFileTypeIcon(typeGroup.type)} ${totalFiles} files`;
        
        typeHeaderDiv.appendChild(typeInput);
        typeHeaderDiv.appendChild(typeCountSpan);
        
        // Type options (destination and merge)
        const typeOptionsDiv = document.createElement('div');
        typeOptionsDiv.className = 'type-options';
        
        const destBtn = document.createElement('button');
        destBtn.className = 'option-btn';
        destBtn.textContent = '📁 Change Destination';
        destBtn.onclick = () => selectDestination(typeGroup.type);
        
        const destLabel = document.createElement('span');
        destLabel.className = 'dest-label';
        destLabel.id = `dest-label-${typeGroup.type}`;
        destLabel.textContent = 'Default location';
        
        const mergeCheckbox = document.createElement('input');
        mergeCheckbox.type = 'checkbox';
        mergeCheckbox.id = `merge-${typeGroup.type}`;
        mergeCheckbox.dataset.groupType = typeGroup.type;
        
        const mergeLabel = document.createElement('label');
        mergeLabel.htmlFor = `merge-${typeGroup.type}`;
        mergeLabel.textContent = 'Merge all dates into one folder';
        mergeLabel.style.marginLeft = '5px';
        
        const mergeSelectedBtn = document.createElement('button');
        mergeSelectedBtn.className = 'option-btn merge-selected-btn';
        mergeSelectedBtn.textContent = '🔗 Merge Selected Dates';
        mergeSelectedBtn.dataset.groupType = typeGroup.type;
        mergeSelectedBtn.onclick = () => mergeSelectedDates(typeGroup.type);
        mergeSelectedBtn.style.marginLeft = '10px';
        
        typeOptionsDiv.appendChild(destBtn);
        typeOptionsDiv.appendChild(destLabel);
        typeOptionsDiv.appendChild(document.createElement('br'));
        typeOptionsDiv.appendChild(mergeCheckbox);
        typeOptionsDiv.appendChild(mergeLabel);
        typeOptionsDiv.appendChild(mergeSelectedBtn);
        
        typeGroupDiv.appendChild(typeHeaderDiv);
        typeGroupDiv.appendChild(typeOptionsDiv);
        
        // Date subgroups
        const dateGroupsContainer = document.createElement('div');
        dateGroupsContainer.className = 'date-groups-container';
        dateGroupsContainer.id = `date-container-${typeGroup.type}`;
        
        for (const dateGroup of typeGroup.dateGroups) {
            const dateGroupDiv = document.createElement('div');
            dateGroupDiv.className = 'date-group-item';
            
            const dateHeaderDiv = document.createElement('div');
            dateHeaderDiv.className = 'date-group-header';
            
            // Checkbox for selecting this date group
            const selectCheckbox = document.createElement('input');
            selectCheckbox.type = 'checkbox';
            selectCheckbox.className = 'date-select-checkbox';
            selectCheckbox.dataset.groupType = typeGroup.type;
            selectCheckbox.dataset.groupDate = dateGroup.date;
            selectCheckbox.title = 'Select to merge with other selected dates';
            
            const dateInput = document.createElement('input');
            dateInput.type = 'text';
            dateInput.value = dateGroup.dateName;
            dateInput.dataset.groupType = typeGroup.type;
            dateInput.dataset.groupDate = dateGroup.date;
            
            const dateCountSpan = document.createElement('span');
            dateCountSpan.className = 'date-count';
            dateCountSpan.textContent = `${dateGroup.files.length} files`;
            
            dateHeaderDiv.appendChild(selectCheckbox);
            dateHeaderDiv.appendChild(dateInput);
            dateHeaderDiv.appendChild(dateCountSpan);
            
            // File list
            const fileListDiv = document.createElement('div');
            fileListDiv.className = 'file-list';
            
            dateGroup.files.forEach(file => {
                const fileItem = document.createElement('div');
                fileItem.className = 'file-item';
                fileItem.textContent = `${getFileTypeIcon(file.type)} ${file.name}`;
                fileListDiv.appendChild(fileItem);
            });
            
            dateGroupDiv.appendChild(dateHeaderDiv);
            dateGroupDiv.appendChild(fileListDiv);
            dateGroupsContainer.appendChild(dateGroupDiv);
        }
        
        // Handle merge checkbox toggle
        mergeCheckbox.addEventListener('change', (e) => {
            const container = document.getElementById(`date-container-${typeGroup.type}`);
            if (e.target.checked) {
                container.style.display = 'none';
            } else {
                container.style.display = 'flex';
            }
        });
        
        typeGroupDiv.appendChild(dateGroupsContainer);
        groupsList.appendChild(typeGroupDiv);
    }
}

async function selectDestination(fileType) {
    try {
        const dirHandle = await window.showDirectoryPicker({
            mode: 'readwrite'
        });
        
        state.destinationHandles[fileType] = dirHandle;
        
        const label = document.getElementById(`dest-label-${fileType}`);
        label.textContent = `📂 ${dirHandle.name}`;
        label.style.color = '#667eea';
        label.style.fontWeight = '600';
    } catch (err) {
        if (err.name !== 'AbortError') {
            alert('Error selecting destination: ' + err.message);
        }
    }
}

function mergeSelectedDates(fileType) {
    const checkboxes = document.querySelectorAll(`.date-select-checkbox[data-group-type="${fileType}"]:checked`);
    
    if (checkboxes.length < 2) {
        alert('Please select at least 2 date groups to merge.');
        return;
    }
    
    const selectedDates = Array.from(checkboxes).map(cb => cb.dataset.groupDate);
    
    // Find the type group
    const typeGroup = state.typeGroups.find(tg => tg.type === fileType);
    if (!typeGroup) return;
    
    // Get the first selected date group name for the merged folder
    const firstDateGroup = typeGroup.dateGroups.find(dg => dg.date === selectedDates[0]);
    const mergedName = prompt('Enter name for merged folder:', firstDateGroup.dateName + '_merged');
    
    if (!mergedName) return;
    
    // Collect all files from selected dates
    const mergedFiles = [];
    const remainingDateGroups = [];
    
    typeGroup.dateGroups.forEach(dateGroup => {
        if (selectedDates.includes(dateGroup.date)) {
            mergedFiles.push(...dateGroup.files);
        } else {
            remainingDateGroups.push(dateGroup);
        }
    });
    
    // Create new merged date group
    const mergedDateGroup = {
        date: selectedDates.join('_'), // Combined date key
        dateName: mergedName,
        files: mergedFiles,
        isMerged: true
    };
    
    // Update the type group with merged dates
    typeGroup.dateGroups = [mergedDateGroup, ...remainingDateGroups];
    
    // Refresh display
    displayGroups();
    
    alert(`Merged ${selectedDates.length} date groups into "${mergedName}"`);
}

async function organizeFiles() {
    showSection('organizing');
    
    // Update type folder names from inputs
    const typeInputs = document.querySelectorAll('.type-name-input');
    typeInputs.forEach(input => {
        const typeGroup = state.typeGroups.find(tg => tg.type === input.dataset.groupType);
        if (typeGroup) {
            typeGroup.typeName = input.value.trim() || typeGroup.typeName;
        }
    });
    
    // Update date folder names from inputs
    const dateInputs = document.querySelectorAll('.date-group-header input');
    dateInputs.forEach(input => {
        const typeGroup = state.typeGroups.find(tg => tg.type === input.dataset.groupType);
        if (typeGroup) {
            const dateGroup = typeGroup.dateGroups.find(dg => dg.date === input.dataset.groupDate);
            if (dateGroup) {
                dateGroup.dateName = input.value.trim() || dateGroup.dateName;
            }
        }
    });
    
    try {
        let totalMoved = 0;
        let workingDirectory = state.directoryHandle;
        
        // If folder has subdirectories, create "Organized_Files" folder first
        if (state.needsOrganizedFolder) {
            document.getElementById('progressText').textContent = 
                'Creating Organized_Files folder...';
            
            state.organizedFolderHandle = await state.directoryHandle.getDirectoryHandle(
                'Organized_Files', 
                { create: true }
            );
            
            // Copy all files to Organized_Files folder first
            for (const file of state.files) {
                document.getElementById('progressText').textContent = 
                    `Copying ${file.name} to Organized_Files...`;
                
                const fileData = await file.handle.getFile();
                const newFileHandle = await state.organizedFolderHandle.getFileHandle(
                    file.name, 
                    { create: true }
                );
                const writable = await newFileHandle.createWritable();
                await writable.write(fileData);
                await writable.close();
                
                // Update file handle to point to new location
                file.handle = newFileHandle;
            }
            
            // Delete originals from root
            for (const file of state.files) {
                await state.directoryHandle.removeEntry(file.name);
            }
            
            // Now work within the Organized_Files folder
            workingDirectory = state.organizedFolderHandle;
        }
        
        // Create type folders and organize within them
        for (const typeGroup of state.typeGroups) {
            // Check if merge is enabled for this type
            const mergeCheckbox = document.getElementById(`merge-${typeGroup.type}`);
            const shouldMerge = mergeCheckbox && mergeCheckbox.checked;
            
            // Determine destination directory
            const destinationDir = state.destinationHandles[typeGroup.type] || workingDirectory;
            
            document.getElementById('progressText').textContent = 
                `Creating ${typeGroup.typeName} folder...`;
            
            const typeFolderHandle = await destinationDir.getDirectoryHandle(
                typeGroup.typeName, 
                { create: true }
            );
            
            if (shouldMerge) {
                // Merge all files into the type folder directly
                let fileIndex = 0;
                for (const dateGroup of typeGroup.dateGroups) {
                    for (const fileItem of dateGroup.files) {
                        const ext = fileItem.name.substring(fileItem.name.lastIndexOf('.'));
                        const newName = `${typeGroup.typeName}_${String(fileIndex + 1).padStart(3, '0')}${ext}`;
                        
                        document.getElementById('progressText').textContent = 
                            `Moving ${fileItem.name}...`;
                        
                        // Read file from current location
                        const file = await fileItem.handle.getFile();
                        
                        // Write to type folder directly
                        const newFileHandle = await typeFolderHandle.getFileHandle(newName, { create: true });
                        const writable = await newFileHandle.createWritable();
                        await writable.write(file);
                        await writable.close();
                        
                        // Delete from working directory
                        await workingDirectory.removeEntry(fileItem.name);
                        
                        totalMoved++;
                        fileIndex++;
                    }
                }
            } else {
                // Create date subfolders within type folder
                for (const dateGroup of typeGroup.dateGroups) {
                    document.getElementById('progressText').textContent = 
                        `Creating folder: ${dateGroup.dateName}...`;
                    
                    // Create date subfolder inside type folder
                    const dateFolderHandle = await typeFolderHandle.getDirectoryHandle(
                        dateGroup.dateName, 
                        { create: true }
                    );
                    
                    // Move and rename files
                    for (let i = 0; i < dateGroup.files.length; i++) {
                        const fileItem = dateGroup.files[i];
                        const ext = fileItem.name.substring(fileItem.name.lastIndexOf('.'));
                        const newName = `${dateGroup.dateName}_${String(i + 1).padStart(3, '0')}${ext}`;
                        
                        document.getElementById('progressText').textContent = 
                            `Moving ${fileItem.name}...`;
                        
                        // Read file from current location
                        const file = await fileItem.handle.getFile();
                        
                        // Write to new location
                        const newFileHandle = await dateFolderHandle.getFileHandle(newName, { create: true });
                        const writable = await newFileHandle.createWritable();
                        await writable.write(file);
                        await writable.close();
                        
                        // Delete from working directory
                        await workingDirectory.removeEntry(fileItem.name);
                        
                        totalMoved++;
                    }
                }
            }
        }
        
        const locationMsg = state.needsOrganizedFolder 
            ? ` in the Organized_Files folder` 
            : '';
        document.getElementById('summaryText').textContent = 
            `Successfully organized ${totalMoved} files into ${state.typeGroups.length} type folders${locationMsg}.`;
        showSection('complete');
        
    } catch (err) {
        alert('Error organizing files: ' + err.message);
        showSection('grouping');
    }
}


