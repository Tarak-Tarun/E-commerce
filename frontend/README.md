# E-Commerce Frontend

A modern, production-ready React e-commerce frontend built with Vite, React Router, Zustand, TanStack React Query, Tailwind CSS, and shadcn UI.

## Features

- ✅ Fully responsive design with dark/light mode
- ✅ JWT authentication with token refresh
- ✅ Product browsing with advanced search & filters
- ✅ Shopping cart management with Redis integration
- ✅ Secure checkout with discount codes
- ✅ Order history and tracking
- ✅ User profile management
- ✅ Admin dashboard with order & discount management
- ✅ Seller dashboard with product management
- ✅ Real-time order status with WebSocket (ready)
- ✅ Toast notifications
- ✅ Protected routes with role-based access

## Tech Stack

- **Framework**: React 18
- **Build Tool**: Vite
- **Routing**: React Router DOM v6
- **State Management**: Zustand
- **API & Caching**: TanStack React Query (Axios)
- **Styling**: Tailwind CSS
- **Components**: shadcn UI + Radix UI
- **Form Handling**: React Hook Form
- **Validation**: Zod
- **Icons**: Lucide React

## Project Structure

```
src/
├── api/           # API client & endpoints
├── components/    # Reusable UI components
│   ├── ui/       # Base UI components
│   ├── layouts/  # Header, Footer
│   ├── products/ # Product components
│   ├── common/   # Common components
│   └── routes/   # Route protection
├── hooks/         # Custom React hooks
├── lib/          # Utilities & validations
├── pages/        # Page components
│   ├── auth/     # Login, Register
│   ├── admin/    # Admin pages
│   └── seller/   # Seller pages
├── store/        # Zustand stores
├── styles/       # Global styles
├── types/        # TypeScript types (if using TS)
└── App.jsx       # Main app component
```

## Getting Started

### Prerequisites

- Node.js 16+
- npm or yarn

### Installation

1. Clone the repository
```bash
cd frontend
npm install
```

2. Create environment file
```bash
cp .env.example .env.local
```

3. Update API endpoints in `.env.local`
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000
```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## API Integration

All API calls are handled through the centralized API client:

- **Location**: `src/api/client.js` - Axios instance with JWT interceptors
- **Endpoints**: `src/api/endpoints.js` - All API endpoint definitions
- **Custom Hooks**: `src/hooks/useAPI.js` - React Query hooks for data fetching

The API client automatically:
- Adds JWT token to requests
- Refreshes expired tokens
- Handles authentication errors
- Redirects to login when needed

## Authentication Flow

1. User logs in with email/password
2. Backend returns `access_token` and `refresh_token`
3. Tokens stored in Zustand store (persisted to localStorage)
4. JWT added to all API requests via interceptor
5. When token expires, interceptor automatically refreshes it
6. On refresh failure, user is logged out and redirected to login

## State Management

### Auth Store (`src/store/authStore.js`)
- Manages user authentication state
- Persisted to localStorage
- Methods: `setAuth()`, `logout()`, `setToken()`

### Cart Store (`src/store/cartStore.js`)
- Manages shopping cart
- Persisted to localStorage
- Methods: `addItem()`, `removeItem()`, `updateQuantity()`, `applyDiscount()`

### Theme Store (`src/store/themeStore.js`)
- Manages dark/light mode
- Methods: `toggleTheme()`, `setTheme()`

## Protected Routes

Routes are protected using the `ProtectedRoute` component:

```jsx
<Route
  path="/cart"
  element={
    <ProtectedRoute>
      <CartPage />
    </ProtectedRoute>
  }
/>
```

Role-based access can be implemented using `useRequireRole()` hook:

```js
const isAllowed = useRequireRole(['admin', 'seller'])
```

## Component Library

### UI Components
- `Button` - Primary button component
- `Input` - Form input with validation
- `Card` - Container component
- `Badge` - Status/tag component
- `Dialog` - Modal component
- `Alert` - Alert/notification component
- `Skeleton` - Loading skeleton

### Layout Components
- `Header` - Navigation header with auth menu
- `Footer` - Footer with links
- `Toaster` - Toast notification container

### Feature Components
- `ProductCard` - Product display card
- `ProductFilters` - Search & filter interface
- `EmptyState` - Empty state placeholder
- `Loading` - Loading indicator
- `ProtectedRoute` - Route protection wrapper

## Utilities

### Formatting
- `formatCurrency()` - Format numbers as currency
- `formatDate()` - Format dates
- `formatDateTime()` - Format date and time
- `truncateText()` - Truncate long text
- `cn()` - Class name merge utility

### Status Management
- `getStatusColor()` - Get color for order/product status
- `getInitials()` - Get initials from name
- `slugify()` - Convert text to URL slug

## Form Validation

All forms use React Hook Form + Zod validation:

```jsx
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(loginSchema)
})
```

Validation schemas available:
- `loginSchema`
- `registerSchema`
- `profileSchema`
- `addressSchema`
- `productSchema`
- `discountSchema`
- `orderSchema`

## Styling

### Tailwind CSS
- Custom color system via CSS variables
- Dark mode support via `dark` class
- Responsive design with mobile-first approach

### Theme Colors
- Primary, Secondary, Destructive, Muted, Accent
- Customizable in `tailwind.config.js`

## Development Tips

1. **Use React Query for data**: Avoid manual state for API data
2. **Use Zustand for app state**: For auth, cart, theme
3. **Create custom hooks**: Encapsulate logic in `src/hooks/`
4. **Keep components small**: Single responsibility principle
5. **Use utility functions**: Centralized in `src/lib/`
6. **Add error boundaries**: For better error handling
7. **Use loading states**: For better UX during API calls

## Common Tasks

### Add a New Page
1. Create file in `src/pages/`
2. Add route in `App.jsx`
3. Import and use components

### Add a New Component
1. Create file in `src/components/`
2. Export component
3. Import in pages/other components

### Add API Endpoint
1. Add function in `src/api/endpoints.js`
2. Create custom hook in `src/hooks/useAPI.js`
3. Use hook in component with `useQuery`/`useMutation`

### Add Form Validation
1. Add schema in `src/lib/validations.js`
2. Use with `useForm` and `zodResolver`
3. Show errors on inputs

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations

- Code splitting via React Router
- Lazy loading with `React.lazy()`
- Image optimization
- Query caching with React Query
- localStorage persistence
- CSS-in-JS minification

## Deployment

### Build
```bash
npm run build
```

### Deploy Options
- Vercel (recommended for Vite)
- Netlify
- AWS S3 + CloudFront
- Docker container

### Environment Setup
Update `.env.production` with production API URLs

## Troubleshooting

### Blank page after build
- Check `.env` API URLs
- Verify backend is running
- Check browser console for errors

### CORS errors
- Ensure backend allows requests from frontend URL
- Check API client proxy configuration

### Authentication issues
- Verify tokens in localStorage
- Check token expiration
- Verify JWT refresh endpoint

### Styling not working
- Rebuild Tailwind: `npm run build`
- Check browser cache
- Verify CSS imports

## Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## License

MIT

## Support

For issues and questions, please refer to the backend documentation or create an issue in the repository.

---

Built with ❤️ using React, Vite, and Tailwind CSS
