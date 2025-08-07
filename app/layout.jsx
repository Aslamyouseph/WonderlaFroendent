"use client";
import { Inter } from 'next/font/google';
import './globals.css';
import { UserProvider } from './context/UserContext';
import { Toaster } from 'react-hot-toast';
import LayoutWithContext from './LayoutWithContext';

const inter = Inter({ subsets: ['latin'] });

// export const metadata = {
//   title: 'Tool Management System',
//   description: 'Role-based access control system for tool management',
// };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/images/WonderlaLogo.webp" type="image/webp" />
      </head>
      <body className={inter.className} style={{ margin: 0, padding: 0 }}>
        <UserProvider>
          <LayoutWithContext>{children}</LayoutWithContext>
        </UserProvider>
        <Toaster 
          position="top-center"
  reverseOrder={false}
         />
      </body>
    </html>
  );
}