import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { SettingsProvider } from '@/contexts/SettingsContext';
import { ClientProviders } from "@/components/shared/client-providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Crowd Conscious",
  description: "Join your local community, discover needs, and create positive change through collective action and brand partnerships.",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  console.log('THEME SCRIPT: Starting...');
                  
                  // Force light mode by default
                  var theme = localStorage.getItem('theme') || 'light';
                  console.log('THEME SCRIPT: Theme from storage:', theme);
                  
                  // Remove all existing theme classes
                  document.documentElement.classList.remove('dark', 'light');
                  
                  if (theme === 'dark') {
                    document.documentElement.classList.add('dark');
                    console.log('THEME SCRIPT: Applied DARK theme');
                  } else {
                    document.documentElement.classList.add('light');
                    console.log('THEME SCRIPT: Applied LIGHT theme');
                  }
                  
                  // Force background color immediately with inline styles
                  if (theme === 'dark') {
                    document.documentElement.style.backgroundColor = 'rgb(17, 24, 39)';
                    document.documentElement.style.color = 'white';
                    
                    // Force update all cards and text on page load
                    setTimeout(() => {
                      const cards = document.querySelectorAll('.feature-card, .card, .bg-card, .bg-white, .bg-gray-50, .bg-gray-100, .bg-gray-800, .bg-gray-900, .bg-muted, [class*="bg-gray"], [class*="bg-slate"], [class*="card"], [class*="Card"]');
                      cards.forEach(card => {
                        card.style.setProperty('background-color', 'rgb(31, 41, 55)', 'important');
                        card.style.setProperty('color', 'white', 'important');
                        card.style.setProperty('border-color', 'rgb(75, 85, 99)', 'important');
                      });
                      
                      const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6, .text-high-contrast, .text-foreground');
                      headings.forEach(heading => {
                        heading.style.setProperty('color', 'white', 'important');
                      });
                      
                      const mutedText = document.querySelectorAll('.text-medium-contrast, .text-muted-foreground');
                      mutedText.forEach(text => {
                        text.style.setProperty('color', 'rgb(156, 163, 175)', 'important');
                      });
                    }, 100);
                  } else {
                    document.documentElement.style.backgroundColor = 'white';
                    document.documentElement.style.color = 'black';
                    
                    // Force update all cards and text on page load - LIGHT MODE
                    setTimeout(() => {
                      const cards = document.querySelectorAll('.feature-card, .card, .bg-card, .bg-white, .bg-gray-50, .bg-gray-100, .bg-gray-800, .bg-gray-900, .bg-muted, [class*="bg-gray"], [class*="bg-slate"], [class*="card"], [class*="Card"]');
                      cards.forEach(card => {
                        card.style.setProperty('background-color', 'white', 'important');
                        card.style.setProperty('color', 'black', 'important');
                        card.style.setProperty('border-color', 'rgb(229, 231, 235)', 'important');
                      });
                      
                      const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6, .text-high-contrast, .text-foreground');
                      headings.forEach(heading => {
                        heading.style.setProperty('color', 'black', 'important');
                      });
                      
                      const mutedText = document.querySelectorAll('.text-medium-contrast, .text-muted-foreground');
                      mutedText.forEach(text => {
                        text.style.setProperty('color', 'rgb(75, 85, 99)', 'important');
                      });
                      
                      console.log('THEME SCRIPT: Applied LIGHT MODE styles to all elements');
                    }, 100);
                  }
                  
                  console.log('THEME SCRIPT: Completed successfully');
                } catch (e) {
                  console.error('THEME SCRIPT ERROR:', e);
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SettingsProvider>
            <ClientProviders>
              {/* Skip link for keyboard navigation */}
              <a href="#main-content" className="skip-link">
                Skip to main content
              </a>
              <div id="main-content" tabIndex={-1}>
                {children}
              </div>
            </ClientProviders>
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

