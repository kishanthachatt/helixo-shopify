# Helixo - Shopify Countdown Timer App

A powerful countdown timer app for Shopify stores that helps create urgency and boost conversions. Built with React, Node.js, and MongoDB.

## Features

### Timer Types
- **Fixed Timers** - Set specific start and end dates for sales or promotions
- **Evergreen Timers** - Create recurring timers that reset automatically

### Targeting Options
- Display on all products
- Target specific products
- Target entire collections

### Customization
- Choose timer position (top, bottom, inline)
- Customize colors, fonts, and text
- Add prefix/suffix messages
- Set urgency thresholds with color changes
- Control which time units to display

### Analytics Dashboard
- Track timer impressions
- Monitor performance metrics
- View top performing timers
- Analyze conversion impact

## Tech Stack

- **Frontend**: React 19 with TypeScript, Shopify Polaris
- **Backend**: Node.js with Express (JavaScript)
- **Database**: MongoDB with Mongoose
- **Storefront Widget**: Preact (lightweight)
- **Build Tools**: Vite, npm workspaces

## Project Structure

```
helixo-shopify/
├── apps/
│   ├── backend/          # Express API server
│   ├── frontend/         # React admin interface
│   └── widget/          # Preact storefront widget
├── extensions/
│   └── timer-theme-extension/  # Shopify theme blocks
└── package.json         # Monorepo configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Shopify Partner account
- Shopify development store

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/helixo-shopify.git
cd helixo-shopify
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```
SHOPIFY_API_KEY=your_api_key
SHOPIFY_API_SECRET=your_api_secret
SCOPES=write_products,read_products
HOST=https://your-ngrok-url.ngrok.io
MONGODB_URI=mongodb://localhost:27017/helixo
```

4. Run the development server:
```bash
npm run dev
```

This starts both the backend (port 3000) and frontend (port 5173).

## Development

### Running Tests

```bash
# Run all tests
npm test

# Backend tests only
cd apps/backend && npm test

# Frontend tests only
cd apps/frontend && npm test

# Watch mode
npm run test:watch
```

### Building for Production

```bash
# Build all packages
npm run build

# Deploy to Shopify
shopify app deploy
```

## Adding Timers to Your Store

### Method 1: Theme App Extension

1. Go to your Shopify admin
2. Navigate to Online Store > Themes
3. Click "Customize" on your theme
4. Add the "Countdown Timer" block to any page
5. Configure the timer ID and settings

### Method 2: Manual Integration

Add this to your product template:

```liquid
<div data-helixo-timer
     data-timer-id="YOUR_TIMER_ID"
     data-product-id="{{ product.id }}">
</div>

<script src="/apps/helixo/widget/timer-widget.js"></script>
```

## API Endpoints

### Timers
- `GET /api/timers` - List all timers
- `POST /api/timers` - Create new timer
- `PUT /api/timers/:id` - Update timer
- `DELETE /api/timers/:id` - Delete timer
- `POST /api/timers/:id/toggle` - Pause/resume timer
- `POST /api/timers/:id/duplicate` - Clone timer

### Analytics
- `GET /api/analytics/overview` - Dashboard metrics
- `GET /api/analytics/timer/:id` - Timer-specific analytics

### Widget (Public)
- `GET /api/widget/timer` - Get timer configuration
- `POST /api/widget/impression` - Track impression

## Configuration

### Timer Settings

```javascript
{
  name: "Black Friday Sale",
  type: "fixed",
  targeting: {
    scope: "all",
    resourceIds: []
  },
  settings: {
    startDate: "2024-11-24T00:00:00Z",
    endDate: "2024-11-30T23:59:59Z"
  },
  appearance: {
    position: "top",
    backgroundColor: "#000000",
    textColor: "#FFFFFF",
    fontSize: "large",
    text: {
      prefix: "Black Friday ends in",
      suffix: "🔥",
      expiredMessage: "Sale has ended"
    },
    urgencyThreshold: 24,
    urgencyColor: "#FF0000",
    showDays: true,
    showHours: true,
    showMinutes: true,
    showSeconds: true
  }
}
```

## Deployment

### Using Shopify CLI

```bash
# Deploy the app
shopify app deploy

# Push theme extension
cd extensions/timer-theme-extension
shopify extension push
```

### Manual Deployment

1. Build the frontend:
```bash
cd apps/frontend && npm run build
```

2. Set up your production MongoDB
3. Configure production environment variables
4. Deploy backend to your hosting service
5. Update app URLs in Shopify Partner dashboard

## Troubleshooting

### Timer not showing up?
- Check if timer is active
- Verify targeting settings match your products
- Ensure widget script is loaded

### MongoDB connection issues?
- Verify MongoDB is running
- Check connection string in .env
- Ensure network access if using Atlas

### Widget not updating?
- Clear browser cache
- Check console for errors
- Verify API endpoints are accessible

## Contributing

Feel free to submit issues and pull requests. Make sure to:

1. Write tests for new features
2. Keep files under 200 lines
3. Follow the existing code structure
4. Update documentation

## License

MIT

## Support

For questions or support, please open an issue on GitHub.