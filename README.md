# BigQuery Release Hub 🚀

A modern web application to stay updated with the latest Google Cloud BigQuery release notes and share them directly to Twitter/X.

## Features ✨

- 📰 **Real-time Feed** - Fetches latest BigQuery release notes from Google Cloud official feed
- 🐦 **Tweet Composer** - Compose and share updates to Twitter/X with one click
- 🌙 **Dark Mode** - Toggle between light and dark themes
- ✨ **Modern UI** - Glass-morphism design with smooth animations
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎨 **Beautiful Animations** - Glowing orbs, shimmer loading states, and smooth transitions

## Tech Stack 🛠️

- **Backend**: Python Flask
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Icons**: FontAwesome 6.4
- **Fonts**: Google Fonts (Outfit, Plus Jakarta Sans)
- **Data Source**: Google Cloud BigQuery Release Notes XML Feed

## Setup & Installation 📦

### Prerequisites
- Python 3.9+
- pip (Python package manager)
- Virtual environment (recommended)

### Installation Steps

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/bigquery-release-notes-app.git
cd bigquery-release-notes-app
```

2. **Create virtual environment**
```bash
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Setup environment variables**
```bash
cp .env.example .env
# Edit .env with your settings (if needed)
```

5. **Run the application**
```bash
python app.py
```

6. **Open in browser**
Visit `http://127.0.0.1:5000` in your web browser

## Usage 🎯

1. **Refresh Feed** - Click the "Refresh Feed" button to load latest BigQuery updates
2. **Select Update** - Click on any release card to view full details
3. **Compose Tweet** - The Tweet Composer auto-fills with the selected update
4. **Highlight Text** - Select any text to create a custom tweet using the floating button
5. **Share** - Click "Post to X" to share directly to Twitter/X
6. **Toggle Theme** - Use the theme toggle button for dark/light mode

## Project Structure 📁

```
bigquery-release-notes-app/
├── app.py                    # Flask application & API routes
├── requirements.txt          # Python dependencies
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore file (protects secrets)
├── README.md                # This file
├── static/
│   ├── main.js              # Frontend JavaScript
│   └── style.css            # Styling & animations
└── templates/
    └── index.html           # HTML template
```

## Security 🔒

⚠️ **IMPORTANT SECURITY NOTES:**

- **Never commit `.env` file** - It's protected by `.gitignore`
- **Never commit credentials** - Use environment variables instead
- **API keys are NOT in repo** - Keep credentials in local `.env` file only
- **Use `.env.example`** - For reference of required variables

### Environment Variables

Copy `.env.example` to `.env` and configure as needed:
```bash
cp .env.example .env
```

The `.env` file is in `.gitignore` and will never be committed to GitHub.

## Development 💻

### Add new dependencies
```bash
pip install package-name
pip freeze > requirements.txt
```

### Run in debug mode
```bash
FLASK_ENV=development python app.py
```

### Run tests (when available)
```bash
pytest
```

## Deployment 🚀

This is a development application. For production deployment:

1. Use production WSGI server (e.g., Gunicorn, uWSGI)
2. Set `FLASK_DEBUG=False`
3. Use strong `SECRET_KEY`
4. Set proper CORS headers
5. Use HTTPS
6. Deploy to cloud platform (Heroku, Google Cloud, AWS, etc.)

Example with Gunicorn:
```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## API Endpoints 📡

### GET `/`
Returns the main HTML page

### GET `/api/releases`
Returns list of BigQuery release notes as JSON
```json
{
  "success": true,
  "releases": [
    {
      "id": "unique-id",
      "title": "Release Title",
      "date": "2026-06-03",
      "content": "Release description...",
      "link": "https://..."
    }
  ]
}
```

## Troubleshooting 🔧

### Port already in use
```bash
# Change port in app.py or use:
python app.py --port 5001
```

### Feed not loading
- Check internet connection
- Verify Google Cloud RSS feed is accessible
- Check browser console for errors (F12)

### Styling issues
- Clear browser cache (Ctrl+Shift+Del)
- Verify CSS file is loaded (check Network tab in DevTools)

## Contributing 🤝

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push and create a Pull Request

## License 📄

MIT License - Feel free to use this project

## Author ✍️

Created with ❤️ by Your Name

## Support 💬

If you encounter any issues:
1. Check the Troubleshooting section
2. Review GitHub Issues
3. Create a new issue with details

---

**Happy tweeting! 🐦**
