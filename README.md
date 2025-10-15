# Flipkart Spending Tracker Chrome Extension

A Chrome extension that automatically tracks and analyzes your Flipkart spending when you visit your orders page.

## Features

- 📊 **Automatic Activation**: Activates when you visit `https://www.flipkart.com/orders*`
- 💰 **Spending Analytics**: Shows total amount spent and number of orders
- 📂 **Category Breakdown**: Displays spending by product categories
- 🏆 **Top Items**: Lists your 10 highest spending items
- 📅 **Date Filters**: Filter by 1 week, 1 month, 3 months, or all time
- 🎨 **Modern UI**: Flipkart-themed design with smooth animations

## Installation

1. **Download the Extension**:
   - Download all the files in this folder
   - Keep the folder structure intact

2. **Load in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select the folder containing the extension files

3. **Usage**:
   - Visit your Flipkart orders page: `https://www.flipkart.com/orders`
   - The spending tracker popup will automatically appear
   - Use the filter buttons to analyze different time periods
   - Click the × button to close the popup

## Files Structure

```
Flipkart Spending Tracker/
├── manifest.json          # Extension configuration
├── content.js            # Main logic and data extraction
├── styles.css            # Modern UI styling
├── icons/                # Extension icons (placeholder)
└── README.md            # This file
```

## How It Works

1. **Data Extraction**: The extension scans the Flipkart orders page for order information
2. **Smart Parsing**: Extracts product names, prices, dates, and categories
3. **Analytics**: Calculates totals, category breakdowns, and top items
4. **Filtering**: Allows filtering by different time periods
5. **Display**: Shows results in a modern, non-intrusive popup

## Technical Details

- **Manifest Version**: 3 (latest Chrome extension standard)
- **Permissions**: Only requires `activeTab` permission
- **Compatibility**: Works with modern Chrome browsers
- **Performance**: Lightweight and fast loading

## Troubleshooting

### Common Issues and Solutions

#### **Extension Not Working on Other Accounts**

The extension has been enhanced to work across different Flipkart account types. If it's not working:

1. **Check Account Type**: The extension now detects:
   - Personal accounts (blue button)
   - Business/B2B accounts (green button) 
   - Seller accounts (red button)

2. **Manual Trigger**: Look for the colored button in the top-left corner:
   - Click it to manually activate the tracker
   - The button color indicates your account type

3. **Debug Mode**: Open browser console (F12) and run:
   ```javascript
   debugSpendingTracker()
   ```

#### **Popup Not Appearing**
- Make sure you're on a Flipkart orders page
- Try the manual trigger button (top-left corner)
- Check browser console for error messages

#### **No Data Shown**
- The extension includes sample data for demonstration
- Real data extraction depends on page structure
- Try different time period filters

#### **Styling Issues**
- Ensure all CSS files are loaded properly
- Try refreshing the page
- Check if other extensions are interfering

### Advanced Troubleshooting

#### **Console Commands**
Open browser console (F12) and try these commands:

```javascript
// Show spending tracker
showSpendingTracker()

// Debug information
debugSpendingTracker()

// Force data extraction
forceExtraction()

// Test account type detection
testAccountType()
```

#### **Account-Specific Issues**

**Personal Accounts**: Should work on standard order pages
**Business Accounts**: May have different page layouts
**Seller Accounts**: Different data structure for sales vs purchases

#### **Page Compatibility**
The extension checks compatibility and shows a score:
- 6/6 = Perfect compatibility
- 4-5/6 = Good compatibility  
- 3/6 = Limited compatibility
- <3/6 = May not work properly

## Privacy

- The extension only runs on Flipkart orders pages
- No data is sent to external servers
- All processing happens locally in your browser
- No personal information is collected or stored

## Recent Improvements

### **Multi-Account Support**
- **Account Type Detection**: Automatically detects Personal, Business, and Seller accounts
- **Adaptive UI**: Different button colors and messages for each account type
- **Account-Specific Data**: Tailored sample data and extraction strategies

### **Enhanced Compatibility**
- **Universal URL Detection**: Works with various Flipkart URL patterns
- **Robust Data Extraction**: 8 different extraction strategies with fallbacks
- **Page Structure Analysis**: Analyzes page content to determine compatibility
- **Error Handling**: Comprehensive error handling and debugging tools

### **Better User Experience**
- **Manual Trigger**: Always-visible button for manual activation
- **Debug Mode**: Console commands for troubleshooting
- **Compatibility Scoring**: Shows how well the extension works on each page
- **Account-Specific Styling**: Visual indicators for different account types

### **Technical Enhancements**
- **Dynamic Selectors**: Adapts to different page layouts
- **Fallback Mechanisms**: Multiple strategies to extract data
- **Sample Data**: Provides demonstration data when real data isn't available
- **Global Functions**: Console commands for testing and debugging

## Development

This extension is built with:
- Vanilla JavaScript (no frameworks)
- Modern CSS with Flexbox and Grid
- Chrome Extension Manifest V3
- Responsive design principles
- Multi-account compatibility system
- Advanced error handling and debugging

## License

This project is for educational and personal use.

