"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthProtection({ children, allowedRoles = [] }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (!token || !storedUser) {
        router.replace('/login');
        return;
      }

      try {
        const user = JSON.parse(storedUser);
        
        // If specific roles are required, check if user has access
        if (allowedRoles.length > 0 && !allowedRoles.includes(user.RoleID)) {
          // Redirect to appropriate page based on role
          if (user?.Username?.toLowerCase() === "superadmin") {
            router.replace('/superadminModule');
          } else {
            router.replace('/dashboard');
          }
          return;
        }

        setIsAuthenticated(true);
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.clear();
        router.replace('/login');
        return;
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [router, allowedRoles]);

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#f5f5f5'
      }}>
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return children;
} 