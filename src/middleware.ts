import { withAuth } from 'next-auth/middleware';

export default withAuth(
  function middleware(req) {
    // Add any additional middleware logic here
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        // Allow access to admin routes only for admin users
        if (req.nextUrl.pathname.startsWith('/admin')) {
          return token?.role === 'admin';
        }
        // Allow access to protected routes for authenticated users
        if (req.nextUrl.pathname.startsWith('/dashboard') || 
            req.nextUrl.pathname.startsWith('/expenses') ||
            req.nextUrl.pathname.startsWith('/income') ||
            req.nextUrl.pathname.startsWith('/budgets') ||
            req.nextUrl.pathname.startsWith('/settings')) {
          return !!token;
        }
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/expenses/:path*',
    '/income/:path*',
    '/budgets/:path*',
    '/settings/:path*',
    '/admin/:path*',
  ],
};
