# Technology Stack

## Tech Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **APIs**: File System Access API (Chromium-based browsers)
- **Architecture**: Static web application, no backend required
- **Dependencies**: None - zero external libraries

## Browser Requirements

- Chrome 86+ or Edge 86+ (Chromium-based browsers)
- File System Access API support required
- Not compatible with Firefox or Safari (API limitations)

## Common Commands

### Run Locally
```bash
# Open index.html in Chrome/Edge browser
# Or use a simple HTTP server:
python -m http.server 8000
# Then navigate to http://localhost:8000
```

### Development
No build process required. Edit files and refresh browser.

## Key Technologies

- **File System Access API**: For reading/writing files locally
- **Blob API**: For handling all file types
- **CSS Grid/Flexbox**: For responsive layouts
- **CSS Animations**: For smooth transitions
- **File Type Detection**: Extension-based categorization system

## Code Style

- Use modern ES6+ features (async/await, arrow functions, template literals)
- No semicolons required but used for clarity
- Prefer const/let over var
- Use async/await over promise chains
- Keep functions small and focused
