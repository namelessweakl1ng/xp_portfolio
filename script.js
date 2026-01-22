// Windows 7 Portfolio - JavaScript

// Portfolio Data
let portfolioData = {};

// Window Management
let windows = [];
let windowIdCounter = 0;
let activeWindowId = null;
let zIndexCounter = 100;

// Navigation History per Window
const windowHistory = new Map();

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    initBootScreen(); // Start with boot screen
    loadPortfolioData();
    initClock();
    initDesktopIcons();
    initStartMenu();
    initTaskbar();
});

// Boot Screen
function initBootScreen() {
    setTimeout(() => {
        const bootScreen = document.getElementById('boot-screen');
        if (bootScreen) {
            bootScreen.style.transition = 'opacity 0.5s';
            bootScreen.style.opacity = '0';
            setTimeout(() => {
                bootScreen.classList.add('hidden'); // Just hide it or remove
                bootScreen.style.display = 'none';
                openAboutWindow(); // Open About Me by default
            }, 500);
        }
    }, 4000); // 4 seconds simulated boot
}

// Load Portfolio Data
function loadPortfolioData() {
    const dataScript = document.getElementById('portfolio-data');
    if (dataScript) {
        portfolioData = JSON.parse(dataScript.textContent);
    }
}

// Clock
function initClock() {
    const clockEl = document.getElementById('clock');
    function updateClock() {
        const now = new Date();
        clockEl.textContent = now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }
    updateClock();
    setInterval(updateClock, 1000);
}

// Desktop Icons
function initDesktopIcons() {
    // External desktop links (GitHub, LinkedIn, etc.)
    document.querySelectorAll('.desktop-icon.external-link').forEach(icon => {
        icon.addEventListener('dblclick', () => {
            const url = icon.dataset.url;
            if (url) {
            window.open(url, '_blank', 'noopener,noreferrer');
            }
        });
    });
    document.querySelectorAll('.desktop-icon').forEach(icon => {
        icon.addEventListener('dblclick', () => {
            const action = icon.dataset.action;
            handleAction(action);
        });
        icon.addEventListener('click', (e) => {
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
        });
    });

    document.getElementById('desktop').addEventListener('click', (e) => {
        if (e.target.id === 'desktop') {
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
        }
    });
}



// Start Menu
function initStartMenu() {
    const startBtn = document.getElementById('start-button');
    const startMenu = document.getElementById('start-menu');
    const shutdownBtn = startMenu.querySelector('.shutdown-btn');

    // Start button toggle
    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        startMenu.classList.toggle('hidden');
        startBtn.classList.toggle('active', !startMenu.classList.contains('hidden'));
    });

    // Shutdown button
    if (shutdownBtn) {
        shutdownBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // prevent menu auto-close
            showTurnOffDialog();
        });
    }

    // Close start menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!startMenu.contains(e.target) && e.target !== startBtn) {
            startMenu.classList.add('hidden');
            startBtn.classList.remove('active');
        }
    });

    // Start menu items
    document.querySelectorAll('.start-item').forEach(item => {
        item.addEventListener('click', () => {
            const action = item.dataset.action;
            if (action) handleAction(action);
            startMenu.classList.add('hidden');
        });
    });
}

// Taskbar
function initTaskbar() {
    // Handled dynamically when windows open/close
}

// Handle Actions
function handleAction(action) {
    switch (action) {
        case 'open-computer':
            openExplorer('My Computer', null);
            break;
        case 'open-about':
            openAboutWindow();
            break;
        case 'open-contact':
            openContactWindow();
            break;
        case 'open-recycle':
            openRecycleBin();
            break;
        case 'open-skills':
            openExplorer('Skills', portfolioData.skills);
            break;
        case 'open-projects':
            openExplorer('Projects', portfolioData.projects);
            break;
        case 'open-achievements':
            openExplorer('Achievements', portfolioData.achievements);
            break;
        case 'open-education':
            openExplorer('Education', portfolioData.education);
            break;
        case 'open-documents':
            openExplorer('My Documents'); // Will use fileSystem lookup
            break;
        case 'turn-off':
            showTurnOffDialog();
            break;
    }
}

// Create Window
function createWindow(title, content, options = {}) {
    const template = document.getElementById('window-template');
    const windowEl = template.content.cloneNode(true).querySelector('.window');

    const id = ++windowIdCounter;
    windowEl.id = `window-${id}`;
    windowEl.querySelector('.window-title').textContent = title;

    // Position window
    const offset = (windows.length % 5) * 30;
    windowEl.style.left = `${100 + offset}px`;
    windowEl.style.top = `${50 + offset}px`;
    windowEl.style.width = options.width || '700px';
    windowEl.style.height = options.height || '500px';

    // Hide toolbar if not explorer
    if (!options.showToolbar) {
        windowEl.querySelector('.window-toolbar').style.display = 'none';
    }

    // Hide sidebar if not explorer
    if (!options.showSidebar) {
        windowEl.querySelector('.window-sidebar').style.display = 'none';
    }

    // Set content
    windowEl.querySelector('.window-main').innerHTML = content;

    // Add to container
    document.getElementById('windows-container').appendChild(windowEl);

    // Initialize window controls
    initWindowControls(windowEl, id, title);
    initWindowDrag(windowEl);
    initWindowResize(windowEl);

    // Add to windows list
    windows.push({ id, element: windowEl, title });

    // Add taskbar item
    addTaskbarItem(id, title);

    // Focus window
    focusWindow(id);

    return { id, element: windowEl };
}

// Window Controls
function initWindowControls(windowEl, id, title) {
    windowEl.querySelector('.minimize').addEventListener('click', () => minimizeWindow(id));
    windowEl.querySelector('.maximize').addEventListener('click', () => toggleMaximize(windowEl));
    windowEl.querySelector('.close').addEventListener('click', () => closeWindow(id));

    windowEl.addEventListener('mousedown', () => focusWindow(id));
}

// Window Dragging
function initWindowDrag(windowEl) {
    const titlebar = windowEl.querySelector('.window-titlebar');
    let isDragging = false;
    let startX, startY, startLeft, startTop;

    titlebar.addEventListener('mousedown', (e) => {
        if (windowEl.classList.contains('maximized')) return;
        if (e.target.closest('.window-controls')) return;

        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        startLeft = windowEl.offsetLeft;
        startTop = windowEl.offsetTop;

        document.body.style.cursor = 'move';
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        windowEl.style.left = `${startLeft + dx}px`;
        windowEl.style.top = `${startTop + dy}px`;
    });

    document.addEventListener('mouseup', () => {
        isDragging = false;
        document.body.style.cursor = '';
    });
}

// Focus Window
function focusWindow(id) {
    windows.forEach(w => w.element.classList.remove('focused'));
    const win = windows.find(w => w.id === id);
    if (win) {
        win.element.classList.remove('minimized');
        win.element.classList.add('focused');
        win.element.style.zIndex = ++zIndexCounter;
        activeWindowId = id;
        updateTaskbarItems();
    }
}

// Minimize Window
function minimizeWindow(id) {
    const win = windows.find(w => w.id === id);
    if (win) {
        win.element.classList.add('minimized');
        updateTaskbarItems();
    }
}

// Toggle Maximize
function toggleMaximize(windowEl) {
    windowEl.classList.toggle('maximized');
}

// Close Window
function closeWindow(id) {
    const winIndex = windows.findIndex(w => w.id === id);
    if (winIndex > -1) {
        windows[winIndex].element.remove();
        windows.splice(winIndex, 1);
        removeTaskbarItem(id);
        windowHistory.delete(id);
    }
}

// Taskbar Items
function addTaskbarItem(id, title) {
    const taskbarItems = document.getElementById('taskbar-items');
    const item = document.createElement('div');
    item.className = 'taskbar-item active';
    item.id = `taskbar-item-${id}`;
    item.innerHTML = `
        <div class="item-icon"></div>
        <span class="item-title">${title}</span>
    `;
    item.addEventListener('click', () => {
        const win = windows.find(w => w.id === id);
        if (win) {
            if (win.element.classList.contains('minimized')) {
                focusWindow(id);
            } else if (activeWindowId === id) {
                minimizeWindow(id);
            } else {
                focusWindow(id);
            }
        }
    });
    taskbarItems.appendChild(item);
}

function removeTaskbarItem(id) {
    const item = document.getElementById(`taskbar-item-${id}`);
    if (item) item.remove();
}

function updateTaskbarItems() {
    windows.forEach(w => {
        const item = document.getElementById(`taskbar-item-${w.id}`);
        if (item) {
            item.classList.toggle('active', !w.element.classList.contains('minimized') && activeWindowId === w.id);
        }
    });
}


// Filesystem Structure
const fileSystem = {
    "My Computer": {
        type: "root",
        items: [
            { name: "Local Disk (C:)", type: "drive", icon: "drive" },
        ]
    },

    "Local Disk (C:)": {
        type: "folder",
        items: [
            {
                name: "Computer Science",
                type: "folder",
                icon: "folder",
                content: [
                    {
                        name: "Resume.pdf",
                        type: "file",
                        icon: "pdf",
                        src: "assets/documents/resumeforcs.pdf",
                        description: "Manjunatha P - Resume"
                    },
                    {
                        name: "Projects",
                        type: "folder",
                        icon: "folder-projects",
                        content: [
                            {
                                name: "Lost & Found Item Tracker",
                                type: "file",
                                icon: "project",
                                description: "Tracks and recovers lost items"
                            },
                            {
                                name: "Railway Reservation System",
                                type: "file",
                                icon: "project",
                                description: "Railway booking & management system"
                            },
                            {
                                name: "Habit Tracker App",
                                type: "file",
                                icon: "project",
                                description: "Daily habit tracking application"
                            }
                        ]
                    },
                    {
                        name: "Skills",
                        type: "folder",
                        icon: "folder-skills",
                        content: [
                            { name: "DSA", type: "file", icon: "code" },
                            { name: "OOPS", type: "file", icon: "code" },
                            { name: "C", type: "file", icon: "code" },
                            { name: "C++", type: "file", icon: "code" },
                            { name: "Python", type: "file", icon: "code" },
                            { name: "Java", type: "file", icon: "code" },
                            { name: "HTML", type: "file", icon: "file" },
                            { name: "CSS", type: "file", icon: "file" },
                            { name: "JavaScript", type: "file", icon: "file" },
                            { name: "React", type: "file", icon: "tool" }
                        ]
                    }
                ]
            },
            { name: "My Documents", type: "folder", icon: "folder" },

            {
                name: "Cyber Security",
                type: "folder",
                icon: "folder-security",
                content: [
                    {
                        name: "Resume.pdf",
                        type: "file",
                        icon: "pdf",
                        src: "assets/documents/resumeforcyber.pdf",
                        description: "Manjunatha P - Resume"
                    },
                    {
                        name: "Certifications",
                        type: "folder",
                        icon: "folder",
                        content: [
                            {
                                name: "Google Cybersecurity Professional Certificate.pdf",
                                type: "file",
                                icon: "pdf",
                                src: "assets/certifications/Google Cybersecurity Professional Certificate.pdf"
                            }
                        ]
                    },
                    {
                        name: "Learnings",
                        type: "folder",
                        icon: "folder",
                        content: [
                            {
                                name: "Cybersecurity Skills",
                                type: "file",
                                icon: "project",
                                description: `
                                <div style="font-family:Tahoma; font-size:11px;">
                                    <b>Operating Systems & Environments</b>
                                    <ul>
                                        <li>Linux (Ubuntu / Debian-based)</li>
                                        <li>Windows Operating System</li>
                                        <li>Command Line Interface (CLI)</li>
                                    </ul>

                                    <b>Networking & Traffic Analysis</b>
                                    <ul>
                                        <li>Wireshark</li>
                                        <li>tcpdump</li>
                                    </ul>

                                    <b>SIEM & Log Analysis</b>
                                    <ul>
                                        <li>Splunk</li>
                                        <li>Google Chronicle</li>
                                    </ul>

                                    <b>Incident Response</b>
                                    <ul>
                                        <li>Event logs</li>
                                        <li>Incident playbooks</li>
                                    </ul>

                                    <b>Frameworks</b>
                                    <ul>
                                        <li>NIST CSF</li>
                                        <li>MITRE ATT&CK</li>
                                        <li>CIA Triad</li>
                                    </ul>
                                </div>`
                            }
                        ]
                    }
                ]
            }
        ]
    }
};

/* ============================= */
/* My Documents (TOP-LEVEL)      */
/* ============================= */

fileSystem["My Documents"] = {
    type: "folder",
    items: [
        {
            name: "My Pictures",
            type: "folder",
            icon: "folder-image",
            content: [
                { name: "profile.jpg", type: "file", icon: "image", src: "assets/me/profile.jpeg" },
                { name: "hilltop.jpg", type: "file", icon: "image", src: "assets/me/hilltop.jpeg" },
                { name: "beach.jpg", type: "file", icon: "image", src: "assets/me/beach.jpeg" },
                { name: "working.jpg", type: "file", icon: "image", src: "assets/me/working.jpeg" }
            ]
        },
        {
            name: "Windows Media Player",
            type: "file",
            icon: "music",
            action: "open-music-player"
        }
    ]
};
fileSystem["Recycle Bin"] = {
    type: "folder",
    items: [
        {
            name: "system32",
            type: "file",
            icon: "danger",
            description: "Critical system files (deleted accidentally 👀)"
        },
        {
            name: "useless_assignments",
            type: "file",
            icon: "trash",
            description: "College assignments that served no purpose."
        },
        {
            name: "genz_malware",
            type: "file",
            icon: "virus",
            description: "Uninstalling this causes emotional damage."
        }
    ]
};






// Handle special folder opening
const originalOpenExplorer = openExplorer; // If we wanted to hook, but let's just modify the click handler

function openPdfWindow(fileName, src) {
    const content = `
        <div style="width:100%; height:100%; background:#808080;">
            <iframe 
                src="${src}" 
                style="
                    width:100%;
                    height:100%;
                    border:none;
                    background:#fff;
                ">
            </iframe>
        </div>
    `;

    createWindow(
        fileName,
        content,
        { width: '800px', height: '600px' }
    );
}

// Open Explorer Window (Refactored)
function openExplorer(path, customData = null) {
    // path can be "My Computer" or "C:\..." or "My Computer > Local Disk (C:)..."
    // Let's stick to name-based navigation for simplicity, treating names as unique keys if possible,
    // or we'll need a proper path parser.
    // For now, let's keep the existing "History" logic but map it to our new structure.

    let folderName = path.split(' > ').pop() || path; // Get last segment
    if (folderName === 'My Computer') folderName = 'My Computer';

    let items = [];

    if (customData) {
        items = customData.items;
    } else if (fileSystem[folderName]) {
        items = fileSystem[folderName].items;
    } else if (portfolioData[folderName.toLowerCase()]) {
        // Fallback to legacy portfolio data if not in filesystem
        items = portfolioData[folderName.toLowerCase()].items;
    }

    // Sidebar Content (Dynamic based on context?)
    const sidebarHTML = `
    <div class="sidebar-section">
        <div class="sidebar-title">Other Places</div>

        <div class="sidebar-item" data-nav="My Computer">
            <div class="sidebar-item-icon my-computer-icon"></div>
            <span class="sidebar-item-text">My Computer</span>
        </div>

        <div class="sidebar-item" data-nav="My Documents">
            <div class="sidebar-item-icon my-documents-icon"></div>
            <span class="sidebar-item-text">My Documents</span>
        </div>

        <div class="sidebar-item" data-nav="Recycle Bin">
            <div class="sidebar-item-icon recycle-bin-icon"></div>
            <span class="sidebar-item-text">Recycle Bin</span>
        </div>
    </div>
`;


    const mainContent = renderFolderContent(items);

    const { id, element } = createWindow(folderName, mainContent, {
        showToolbar: true,
        showSidebar: true
    });

    element.querySelector('.window-sidebar').innerHTML = sidebarHTML;

    // Address Bar Update
    // Simplistic path builder
    let displayPath = folderName;
    if (folderName === 'Local Disk (C:)') displayPath = 'C:\\';
    else if (folderName === 'My Documents') displayPath = 'C:\\Documents and Settings\\Owner\\My Documents';
    // ... add more mappings if needed

    element.querySelector('.address-path').textContent = displayPath;

windowHistory.set(id, {
  stack: [
    {
      title: folderName,
      data: { items },
      path: displayPath
    }
  ],
  index: 0
});
    updateNavigationButtons(element, id);

    initFolderNavigation(element, id);
    initSidebarNavigation(element, id); // Need to update this to handle new nav items
    initToolbarNavigation(element, id);
}

// Updated InitSidebarNavigation to handle special paths
function initSidebarNavigation(windowEl, windowId) {
    windowEl.querySelector('.window-sidebar').addEventListener('click', (e) => {
        const sidebarItem = e.target.closest('.sidebar-item');
        if (!sidebarItem) return;

        const nav = sidebarItem.dataset.nav; // "My Computer", "My Documents", etc.

        if (nav === 'Recycle Bin') {
            openRecycleBin();
            return;
        }

        if (nav) {
            // Navigate current window to this location
            navigateToFolder(windowEl, windowId, nav, { items: fileSystem[nav]?.items || portfolioData[nav.toLowerCase()]?.items });
        }
    });
}


// Render folder content
function renderFolderContent(items) {
    if (!items || items.length === 0) {
        return `
            <div class="empty-folder">
                <div class="empty-folder-icon">📁</div>
                <div class="empty-folder-text">This folder is empty</div>
            </div>
        `;
    }

    let html = '<div class="folder-grid">';

    items.forEach(item => {
        const iconClass = item.icon
            ? item.icon
            : (item.type === 'folder' ? 'folder' : 'file');

        html += `
            <div class="folder-item"
                data-type="${item.type}"
                data-name="${item.name}"
                ${item.src ? `data-src="${item.src}"` : ''}
                ${item.action ? `data-action="${item.action}"` : ''}
            >
                <div class="folder-icon ${iconClass}"></div>
                <span class="folder-name">${item.name}</span>
            </div>
        `;
    });

    html += '</div>';
    return html;
}




// Initialize folder navigation
function initFolderNavigation(windowEl, windowId) {
    windowEl.querySelector('.window-main').addEventListener('dblclick', (e) => {
        const folderItem = e.target.closest('.folder-item');
        if (!folderItem) return;

        const name = folderItem.dataset.name;
        const type = folderItem.dataset.type;
        const src = folderItem.dataset.src;
        const action = folderItem.dataset.action;

        let description = '';

        const history = windowHistory.get(windowId);
if (!history) return;

const currentEntry = history.stack[history.index];
const currentItems = currentEntry?.data?.items || [];


        const foundItem = currentItems.find(i => i.name === name);
        if (foundItem?.description) {
            description = foundItem.description;
        }

        /* ========================= */
        /* FILE HANDLING */
        /* ========================= */
        if (type === 'file') {

            // 🎵 Music Player launcher (ONLY when explicitly clicked)
            if (action === 'open-music-player') {
                openMusicPlayer();
                return;
            }

            // 🖼️ Image files
            if (src && /\.(jpg|jpeg|png|webp)$/i.test(src)) {
                showFileContent(windowEl, name, description, {
                    type: 'image',
                    src
                });
                return;
            }

            // 📄 PDF files
            if (src && /\.pdf$/i.test(src)) {
                openPdfWindow(name, src);
                return;
            }

            // 📘 Text / description-only files
            if (description) {
                showFileContent(windowEl, name, description);
                return;
            }

            return;
        }

        /* ========================= */
        /* FOLDER HANDLING */
        /* ========================= */
        let targetData = null;

        // 1️⃣ ABSOLUTE filesystem (My Computer, C:, Recycle Bin, My Documents)
        if (fileSystem[name]) {
            targetData = fileSystem[name];
        }

        // 2️⃣ Portfolio root folders (skills, projects, etc.)
        else if (portfolioData[name.toLowerCase()]) {
            targetData = portfolioData[name.toLowerCase()];
        }

        // 3️⃣ Contextual subfolders (inside current folder)
        else if (foundItem?.content) {
            targetData = { items: foundItem.content };
        }

        if (targetData) {
            navigateToFolder(windowEl, windowId, name, targetData);
        }
    });
}


// Navigate to folder
function navigateToFolder(windowEl, windowId, title, data) {
    const history = windowHistory.get(windowId);
    if (!history) return;

    // Cut forward history
    history.stack = history.stack.slice(0, history.index + 1);

    // Build path
    const prevPath = history.stack[history.index]?.path || '';
    let newPath = '';

    if (title === 'Local Disk (C:)') newPath = 'C:\\';
    else if (prevPath === '' || prevPath.endsWith('\\')) newPath = prevPath + title;
    else newPath = prevPath + '\\' + title;

    history.stack.push({
        title,
        data,
        path: newPath
    });

    history.index++;

    windowEl.querySelector('.window-main').innerHTML =
        renderFolderContent(data.items);

    windowEl.querySelector('.window-title').textContent = title;
    windowEl.querySelector('.address-path').textContent = newPath;

    updateNavigationButtons(windowEl, windowId);
}



// Show file content
function showFileContent(windowEl, name, description, itemData = null) {
    let content = '';

    if (itemData && itemData.type === 'image') {
        content = `
            <div class="image-viewer">
                <div class="image-container">
                    <img src="${itemData.src}" alt="${name}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                </div>
                <div class="image-info">
                    <strong>${name}</strong><br>
                    <span>${itemData.title || name}</span>
                </div>
            </div>
        `;
        createWindow(`${name} - Picture Viewer`, content, { width: '800px', height: '600px' });
        return;
    }

    content = `
        <div class="content-panel">
            <h3 class="content-title">${name}</h3>
            <p class="content-description">${description}</p>
        </div>
    `;
    windowEl.querySelector('.window-main').innerHTML = content;
}

// Sidebar navigation is now defined earlier to handle file system links.
/* 
// Old initSidebarNavigation removed.
*/

// Toolbar navigation
function initToolbarNavigation(windowEl, windowId) {
    const backBtn = windowEl.querySelector('.toolbar-btn.back');
    const forwardBtn = windowEl.querySelector('.toolbar-btn.forward');

    backBtn.addEventListener('click', () => {
    const history = windowHistory.get(windowId);
    if (!history || history.index <= 0) return;

    history.index--;

    const entry = history.stack[history.index];

    windowEl.querySelector('.window-main').innerHTML =
        renderFolderContent(entry.data.items);

    windowEl.querySelector('.window-title').textContent = entry.title;
    windowEl.querySelector('.address-path').textContent = entry.path;

    updateNavigationButtons(windowEl, windowId);
});
forwardBtn.addEventListener('click', () => {
    const history = windowHistory.get(windowId);
    if (!history || history.index >= history.stack.length - 1) return;

    history.index++;

    const entry = history.stack[history.index];

    windowEl.querySelector('.window-main').innerHTML =
        renderFolderContent(entry.data.items);

    windowEl.querySelector('.window-title').textContent = entry.title;
    windowEl.querySelector('.address-path').textContent = entry.path;

    updateNavigationButtons(windowEl, windowId);
});


}

function getMyComputerItems() {
    return [
        { name: 'Skills', type: 'folder' },
        { name: 'Achievements', type: 'folder' },
        { name: 'Projects', type: 'folder' },
        { name: 'Education', type: 'folder' }
    ];
}

// Update navigation buttons state
function updateNavigationButtons(windowEl, windowId) {
    const history = windowHistory.get(windowId);
    if (!history) return;

    const backBtn = windowEl.querySelector('.toolbar-btn.back');
    const forwardBtn = windowEl.querySelector('.toolbar-btn.forward');

    backBtn.disabled = history.index <= 0;
    forwardBtn.disabled = history.index >= history.stack.length - 1;
}


// About Window
function openAboutWindow() {
    const content = `
        <div class="about-content" style="font-family:Tahoma; font-size:12px; line-height:1.6;">
            
            <h2 style="margin-bottom:8px;"> Hi, I'm Manjunatha P</h2>
            <p>
                I am a <strong>passionate Cybersecurity and Computer Science enthusiast</strong>
                with a strong interest in building secure systems, understanding how technology works
                at a deeper level, and solving real-world problems through code.
            </p>

            <hr>

            <h3>💻 Computer Science Skills</h3>
            <ul>
                <li><strong>Programming:</strong> C, C++, Python, Java</li>
                <li><strong>Web:</strong> HTML, CSS, JavaScript, React</li>
                <li><strong>Databases:</strong> MySQL, MongoDB</li>
                <li><strong>Core CS:</strong> Data Structures & Algorithms (DSA), OOPS</li>
                <li><strong>Tools:</strong> Git, GitHub</li>
            </ul>

            <h3>🛡️ Cybersecurity</h3>
            <p>
                I have completed the <strong>Google Cybersecurity Professional Certificate</strong>
                (9-course specialization on Coursera), where I gained hands-on experience with:
            </p>
            <ul>
                <li>Linux & Command Line</li>
                <li>SQL for security analysis</li>
                <li>Network security fundamentals</li>
                <li>SIEM concepts & log analysis</li>
                <li>Incident detection & response</li>
                <li>Risk management & security frameworks</li>
            </ul>

            <h3>🧪 Projects</h3>
            <ul>
                <li><strong>Lost & Found Item Tracker</strong></li>
                <li><strong>Railway Reservation System</strong></li>
                <li><strong>Habit Tracker Application</strong></li>
            </ul>

            <h3>📜 Certifications</h3>
            <ul>
                <li>Google Cybersecurity Certificate – Coursera</li>
                <li>Algorithms & Design Thinking – Udemy</li>
                <li>Design Thinking – Wadhwani Foundation</li>
            </ul>

            <h3>🎓 Education</h3>
            <ul>
                <li>
                    <strong>12th Grade:</strong> Government PU College – <strong>89%</strong>
                </li>
                <li>
                    <strong>B.E. Computer Science (Ongoing)</strong><br>
                    Maharaja Institute of Technology, Thandavapura, Mysore
                </li>
            </ul>

            <h3>🌟 Strengths</h3>
            <ul>
                <li>Strong communication skills (English, Hindi, Kannada)</li>
                <li>Fast learner</li>
                <li>Problem-solving mindset</li>
            </ul>

            <p style="margin-top:10px;">
                This Windows XP–style portfolio reflects my creativity, attention to detail,
                and love for classic systems combined with modern technology.
            </p>

            <p><strong>Feel free to explore using “My Computer” on the desktop.</strong></p>

        </div>
    `;

    createWindow('About Me', content, { width: '600px', height: '520px' });
}


// Music Player Logic
let currentTrackIndex = 0;
let isPlaying = false;
let audioPlayer = new Audio();
const playlist = [
    { title: "Living Mice", src: "music/1-05.%20Living%20Mice.mp3" },
    { title: "Mice on Venus", src: "music/1-11.%20Mice%20on%20Venus.mp3" },
    { title: "Dry Hands", src: "music/1-12.%20Dry%20Hands.mp3" },
    { title: "Wet Hands", src: "music/1-13.%20Wet%20Hands.mp3" },
    { title: "Dog", src: "music/1-20.%20Dog.mp3" },
    { title: "Creator", src: "music/10.%20Creator.mp3" }
];

function openMusicPlayer() {
    const content = `
        <div class="wmp-minimal">

            <div class="wmp-now-playing">
                <div class="wmp-icon"></div>
                <div class="wmp-track-info">
                    <div class="wmp-title">Now Playing</div>
                    <div class="wmp-track" id="wmp-track-name">Ready</div>
                </div>
            </div>

            <div class="wmp-controls">
                <button class="wmp-btn prev" title="Previous">⏮</button>
                <button class="wmp-btn play" title="Play / Pause">▶</button>
                <button class="wmp-btn next" title="Next">⏭</button>
            </div>

        </div>
    `;

    const { element } = createWindow(
        'Windows Media Player',
        content,
        { width: '300px', height: '160px' }
    );

    // Controls
    element.querySelector('.play').onclick = togglePlay;
    element.querySelector('.prev').onclick = playPrev;
    element.querySelector('.next').onclick = playNext;

    // Update song name
    const trackName = element.querySelector('#wmp-track-name');
    if (playlist[currentTrackIndex]) {
        trackName.textContent = playlist[currentTrackIndex].title;
    }

    audioPlayer.onplay = () => {
        trackName.textContent = playlist[currentTrackIndex].title;
        element.querySelector('.play').textContent = '⏸';
    };

    audioPlayer.onpause = () => {
        element.querySelector('.play').textContent = '▶';
    };

    audioPlayer.onended = playNext;
}

function playTrack(index) {
    currentTrackIndex = index;
    audioPlayer.src = playlist[currentTrackIndex].src;
    audioPlayer.play();
    isPlaying = true;
    updatePlayerUI();
}

function togglePlay() {
    if (isPlaying) {
        audioPlayer.pause();
    } else {
        if (!audioPlayer.src) {
            playTrack(currentTrackIndex);
            return;
        }
        audioPlayer.play();
    }
    isPlaying = !isPlaying;
    updatePlayerUI();
}

function stopMusic() {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
    isPlaying = false;
    updatePlayerUI();
}

function playNext() {
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    playTrack(currentTrackIndex);
}

function playPrev() {
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    playTrack(currentTrackIndex);
}

function updatePlayerUI(windowEl) {
    const players = windowEl ? [windowEl] : Array.from(document.querySelectorAll('.wmp-skin')).map(p => p.closest('.window'));

    players.forEach(p => {
        if (!p) return;
        const playBtn = p.querySelector('.play-big');
        const titleEl = p.querySelector('#track-title');
        const statusEl = p.querySelector('.wmp-status');

        if (playBtn) {
            playBtn.textContent = isPlaying ? '||' : '▶';
            playBtn.classList.toggle('paused', !isPlaying);
        }

        if (titleEl) {
            titleEl.textContent = isPlaying || audioPlayer.src ? `${playlist[currentTrackIndex].title}` : 'Ready';
        }

        if (statusEl) {
            statusEl.textContent = isPlaying ? 'Playing' : 'Stopped';
        }

        p.querySelectorAll('.wmp-playlist-item').forEach(item => {
            item.classList.toggle('active', parseInt(item.dataset.index) === currentTrackIndex);
        });

        // Visualizer toggle
        const bars = p.querySelectorAll('.wmp-bar');
        bars.forEach(bar => {
            bar.style.animationPlayState = isPlaying ? 'running' : 'paused';
        });
    });
}


// Contact Window
// Contact Window
function openContactWindow() {
    const content = `
        <div class="contact-content">

            <h2>Contact Information</h2>

            <div class="contact-list">

                <div class="contact-row">
                    <div class="contact-icon email"></div>
                    <div class="contact-text">
                        <div class="contact-title">E-mail</div>
                        <a href="mailto:manjunathashivas0p@gmail.com">
                            manjunathashivas0p@gmail.com
                        </a>
                    </div>
                </div>

                <div class="contact-row">
                    <div class="contact-icon linkedin"></div>
                    <div class="contact-text">
                        <div class="contact-title">LinkedIn</div>
                        <a href="https://www.linkedin.com/in/manjunatha67p/" target="_blank" rel="noopener">
                            linkedin.com/in/manjunatha67p
                        </a>
                    </div>
                </div>

                <div class="contact-row">
                    <div class="contact-icon github"></div>
                    <div class="contact-text">
                        <div class="contact-title">GitHub</div>
                        <a href="https://github.com/namelessweakl1ng" target="_blank" rel="noopener">
                            github.com/namelessweakl1ng
                        </a>
                    </div>
                </div>

                <div class="contact-row">
                    <div class="contact-icon phone"></div>
                    <div class="contact-text">
                        <div class="contact-title">Phone</div>
                        <span>+91 84319 73539</span>
                    </div>
                </div>

            </div>

            <div class="contact-footer">
                Double-click links to open in your web browser.
            </div>

        </div>
    `;

    createWindow('Contact', content, { width: '460px', height: '400px' });
}


// Recycle Bin
function openRecycleBin() {
    const recycleData = fileSystem["Recycle Bin"];
    const items = recycleData?.items || [];

    const mainContent = items.length
        ? renderFolderContent(items)
        : `
            <div class="recycle-empty">
                <div class="recycle-empty-icon">🗑️</div>
                <div class="recycle-empty-text">The Recycle Bin is empty.</div>
            </div>
        `;

    const sidebarHTML = `
        <div class="sidebar-section">
            <div class="sidebar-title">Recycle Bin Tasks</div>
            <div class="sidebar-item">Empty Recycle Bin</div>
            <div class="sidebar-item">Restore All Items</div>
        </div>

        <div class="sidebar-section">
            <div class="sidebar-title">Other Places</div>
            <div class="sidebar-item" data-nav="My Computer">My Computer</div>
            <div class="sidebar-item" data-nav="My Documents">My Documents</div>
        </div>
    `;

    const { id, element } = createWindow(
        'Recycle Bin',
        mainContent,
        {
            showToolbar: true,
            showSidebar: true,
            width: '520px',
            height: '360px'
        }
    );

    element.querySelector('.window-sidebar').innerHTML = sidebarHTML;
    element.querySelector('.address-path').textContent = 'Recycle Bin';

    windowHistory.set(id, {
    stack: [
        {
            title: 'Recycle Bin',
            data: recycleData,
            path: 'Recycle Bin'
        }
    ],
    index: 0
});


    initFolderNavigation(element, id);
    initSidebarNavigation(element, id);
    initToolbarNavigation(element, id);
}


// Window Resizing
function initWindowResize(windowEl) {
    const handles = windowEl.querySelectorAll('.resize-handle');
    let isResizing = false;
    let startX, startY, startWidth, startHeight, startLeft, startTop;
    let currentHandle = null;

    handles.forEach(handle => {
        handle.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            isResizing = true;
            currentHandle = handle;
            startX = e.clientX;
            startY = e.clientY;
            startWidth = parseInt(window.getComputedStyle(windowEl).width, 10);
            startHeight = parseInt(window.getComputedStyle(windowEl).height, 10);
            startLeft = windowEl.offsetLeft;
            startTop = windowEl.offsetTop;

            document.body.style.cursor = window.getComputedStyle(handle).cursor;

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
    });

    const onMouseMove = (e) => {
        if (!isResizing) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        let newWidth = startWidth;
        let newHeight = startHeight;
        let newLeft = startLeft;
        let newTop = startTop;

        const handleType = currentHandle.className.replace('resize-handle ', '');

        if (handleType.includes('e')) {
            newWidth = startWidth + dx;
        }
        if (handleType.includes('s')) {
            newHeight = startHeight + dy;
        }
        if (handleType.includes('w')) {
            newWidth = startWidth - dx;
            newLeft = startLeft + dx;
        }
        if (handleType.includes('n')) {
            newHeight = startHeight - dy;
            newTop = startTop + dy;
        }

        // Constraints
        if (newWidth < 300) {
            if (handleType.includes('w')) newLeft = startLeft + (startWidth - 300);
            newWidth = 300;
        }
        if (newHeight < 200) {
            if (handleType.includes('n')) newTop = startTop + (startHeight - 200);
            newHeight = 200;
        }

        windowEl.style.width = `${newWidth}px`;
        windowEl.style.height = `${newHeight}px`;
        if (handleType.includes('w')) windowEl.style.left = `${newLeft}px`;
        if (handleType.includes('n')) windowEl.style.top = `${newTop}px`;
    };

    const onMouseUp = () => {
        isResizing = false;
        currentHandle = null;
        document.body.style.cursor = '';
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
    };
}

// Desktop Interactions
const initDesktop = () => {
    const desktop = document.getElementById('desktop');
    const icons = document.querySelectorAll('.desktop-icon');
    const contextMenu = document.getElementById('context-menu');
    const desktopIconsContainer = document.querySelector('.desktop-icons');

    // Grid details
    const gridSizeX = 75;
    const gridSizeY = 75;
    const padding = 10;
    const startX = 10;
    const startY = 10;

    // Initial Layout (Grid Alignment)
    icons.forEach((icon, index) => {
        // Simple vertical column layout (XP default)
        const gridCol = 0;
        const gridRow = index;

        // Only set initial position if not already set (e.g. by previous drag)
        if (!icon.style.left) {
            icon.style.left = `${startX + gridCol * gridSizeX}px`;
            icon.style.top = `${startY + gridRow * gridSizeY}px`;
        }

        // Drag Logic
        icon.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return; // Only left click
            e.preventDefault(); // Prevent text selection
            e.stopPropagation(); // Prevent desktop click

            // Selection logic
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');

            const initialLeft = icon.offsetLeft;
            const initialTop = icon.offsetTop;
            const mouseStartX = e.clientX;
            const mouseStartY = e.clientY;

            icon.classList.add('dragging');

            const onMouseMove = (moveEvent) => {
                const dx = moveEvent.clientX - mouseStartX;
                const dy = moveEvent.clientY - mouseStartY;

                icon.style.left = `${initialLeft + dx}px`;
                icon.style.top = `${initialTop + dy}px`;
            };

            const onMouseUp = () => {
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
                icon.classList.remove('dragging');

                // Snap to Grid
                const currentLeft = icon.offsetLeft;
                const currentTop = icon.offsetTop;

                const snappedLeft = Math.round((currentLeft - startX) / gridSizeX) * gridSizeX + startX;
                const snappedTop = Math.round((currentTop - startY) / gridSizeY) * gridSizeY + startY;

                // Ensure bounds
                const maxLeft = window.innerWidth - gridSizeX;
                const maxTop = window.innerHeight - gridSizeY - 30; // Minus taskbar

                icon.style.left = `${Math.max(0, Math.min(snappedLeft, maxLeft))}px`;
                icon.style.top = `${Math.max(0, Math.min(snappedTop, maxTop))}px`;
            };

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
    });

    // Context Menu Logic
    desktop.addEventListener('contextmenu', (e) => {
        e.preventDefault();

        const menuWidth = contextMenu.offsetWidth;
        const menuHeight = contextMenu.offsetHeight;

        let x = e.clientX;
        let y = e.clientY;

        // Bounds check
        if (x + menuWidth > window.innerWidth) x -= menuWidth;
        if (y + menuHeight > window.innerHeight) y -= menuHeight;

        contextMenu.style.left = `${x}px`;
        contextMenu.style.top = `${y}px`;
        contextMenu.classList.remove('hidden');
    });

    // Hide context menu on click elsewhere
    document.addEventListener('click', (e) => {
        if (contextMenu && !contextMenu.contains(e.target)) {
            contextMenu.classList.add('hidden');
        }
    });

    // Handle Context Menu Actions
    document.querySelectorAll('.context-item').forEach(item => {
        item.addEventListener('click', () => {
            const action = item.dataset.action;
            if (action === 'refresh') {
                desktopIconsContainer.style.opacity = '0.5';
                setTimeout(() => desktopIconsContainer.style.opacity = '1', 100);
            }
            if (action === 'sort') {
                // Re-sort icons to original vertical alignment
                icons.forEach((icon, index) => {
                    const gridCol = 0;
                    const gridRow = index;
                    icon.style.left = `${startX + gridCol * gridSizeX}px`;
                    icon.style.top = `${startY + gridRow * gridSizeY}px`;
                });
            }
            contextMenu.classList.add('hidden');
        });
    });
};

// Initialize Desktop Interactions
// We need to call this after DOMContentLoaded, but we already have a listener for that.
// Let's add it to the existing listener or just add a new one.
// Since we are appending, a new listener is safe.
document.addEventListener('DOMContentLoaded', () => {
    initDesktop();
});

// Turn Off Computer Logic
function showTurnOffDialog() {
    const overlay = document.getElementById('turn-off-overlay');
    if (!overlay) return;

    overlay.style.display = 'flex';
    document.body.classList.add('shutdown-mode');
    // slight delay to allow display flex to apply before opacity transition
    setTimeout(() => overlay.classList.add('active'), 10);

    const closeDialog = () => {
        overlay.classList.remove('active');
        document.body.classList.remove('shutdown-mode');
        setTimeout(() => overlay.style.display = 'none', 500);
    };

    const cancelBtn = overlay.querySelector('.turn-off-cancel');
    if (cancelBtn) cancelBtn.onclick = closeDialog;

    overlay.querySelectorAll('.turn-off-btn').forEach(btn => {
        btn.onclick = () => {
            const action = btn.dataset.action;
            if (action === 'shutdown') {
                document.body.innerHTML = '<div style="background:black;width:100vw;height:100vh;display:flex;align-items:center;justify-content:center;color:white;font-family:Tahoma;font-size:24px;">It is now safe to turn off your computer.</div>';
            } else {
                closeDialog();
                if (action === 'restart') {
                    setTimeout(() => location.reload(), 500);
                }
            }
        };
    });
}

