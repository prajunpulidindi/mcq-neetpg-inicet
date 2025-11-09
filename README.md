# NEET-PG & INICET MCQ Platform

An interactive learning platform with performance tracking for medical entrance exams.

## Features

- 📝 **Interactive Quiz** - MCQs with 60-second timer
- 📊 **Performance Tracking** - Track all test results
- 📈 **Analytics Dashboard** - View trends over time
- 🔧 **Question Management** - Add/delete unlimited questions
- 💾 **Data Persistence** - Auto-save to browser
- 📥 **Export/Import** - Backup your data as JSON
- 📱 **Responsive Design** - Works on all devices
- 🚀 **No Backend** - Standalone, no server needed

## Setup

1. Clone this repository:
   ```bash
   git clone https://github.com/prajunpulidindi/mcq-neetpg-inicet.git
   cd mcq-neetpg-inicet
   ```

2. Open `index.html` in your browser

3. Or deploy on GitHub Pages:
   - Go to Settings → Pages
   - Select "main" branch
   - Your site will be live at: `https://prajunpulidindi.github.io/mcq-neetpg-inicet/`

## File Structure

```
mcq-neetpg-inicet/
├── index.html              # Main application
├── assets/
│   ├── css/
│   │   └── style.css      # Styling
│   └── js/
│       └── app.js         # Application logic
├── README.md              # This file
└── schema.sql            # Database schema (optional)
```

## Usage

1. **Settings Tab** - Enter your name, email, and study goal
2. **Manage Questions Tab** - Add unlimited questions with options
3. **Quiz Tab** - Take timed quizzes with immediate feedback
4. **Analytics Tab** - Track your performance over time

## Features in Detail

### Quiz Module
- 60-second timer per question
- Multiple choice format (A, B, C, D)
- Immediate feedback (correct/wrong)
- Next question automatically after feedback

### Performance Tracking
- Every test result saved with timestamp
- Track scores over 7 days, 30 days, or all-time
- Average score calculation
- Best score tracking

### Data Management
- Auto-save to browser localStorage
- Export data as JSON for backup
- Import previous data from JSON
- Clear all data option

### Analytics
- Performance charts (line graph)
- Statistics (total tests, average score, best score)
- Recent test results display
- Multiple time range filters

## Browser Compatibility

- Chrome/Edge ✅
- Firefox ✅
- Safari ✅
- Mobile Browsers ✅

## Storage

- Uses browser's localStorage (no server needed)
- Data persists across sessions
- Each browser stores separate data
- Export to backup on other devices

## Customization

Edit `assets/css/style.css` to:
- Change colors
- Modify fonts
- Adjust layout

Edit `assets/js/app.js` to:
- Change timer duration
- Add more default questions
- Modify analytics features

## Deployment Options

### Option 1: Local
- Download files
- Open `index.html` in browser
- Works offline

### Option 2: GitHub Pages (Free)
- Push to GitHub repository
- Enable GitHub Pages in settings
- Get public URL instantly

### Option 3: Web Server
- Upload to any web server
- Share public URL
- Supports multiple users

## Data Privacy

- All data stored in browser
- No data sent to servers
- No tracking or analytics
- Completely private

## Features

✅ Free forever
✅ No login required
✅ No registration needed
✅ Works offline
✅ Mobile responsive
✅ Data export/import
✅ Unlimited questions
✅ Unlimited users

## Tips

1. **Backup Often** - Export data monthly
2. **Regular Review** - Check analytics weekly
3. **Mobile Study** - Use on phone for on-the-go learning
4. **Share Progress** - Export and share with teachers
5. **Customize Questions** - Add your own question bank

## Troubleshooting

**Data Not Saving?**
- Check if localStorage is enabled
- Try different browser
- Clear browser cache

**Platform Not Loading?**
- Check JavaScript is enabled
- Try different browser
- Check file paths are correct

**Questions Not Showing?**
- Ensure at least 2 options per question
- Refresh the page
- Check browser console for errors

## Support

For issues:
1. Check browser console (F12)
2. Try clearing browser cache
3. Reload the page
4. Try different browser

## License

Free to use and modify.

## Author

Created for medical students preparing for NEET-PG and INICET exams.

---

**Happy Learning! 📚✨**
