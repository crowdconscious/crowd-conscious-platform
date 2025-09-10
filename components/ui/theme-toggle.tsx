"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // useEffect only runs on the client, so now we can safely show the UI
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <button className="btn btn-outline">
        <Sun className="h-4 w-4" />
      </button>
    )
  }

  return (
    <button
      className="btn btn-outline"
      onClick={() => {
        const newTheme = theme === "light" ? "dark" : "light";
        console.log(`THEME TOGGLE: Changing from ${theme} to ${newTheme}`);
        
        // Update next-themes
        setTheme(newTheme);
        
        // Force update localStorage immediately
        localStorage.setItem('theme', newTheme);
        
        // Force update HTML classes immediately
        document.documentElement.classList.remove('dark', 'light');
        document.documentElement.classList.add(newTheme);
        
        // Force update background color immediately with inline styles
        if (newTheme === 'dark') {
          document.documentElement.style.backgroundColor = 'rgb(17, 24, 39)';
          document.documentElement.style.color = 'white';
          document.body.style.backgroundColor = 'rgb(17, 24, 39)';
          document.body.style.color = 'white';
          
          // Force update all cards and text - DARK MODE
          const cards = document.querySelectorAll('.feature-card, .card, .bg-card, .bg-white, .bg-gray-50, .bg-gray-100, .bg-gray-800, .bg-gray-900, .bg-muted, [class*="bg-gray"], [class*="bg-slate"], [class*="card"], [class*="Card"]');
          cards.forEach(card => {
            const element = card as HTMLElement;
            element.style.setProperty('background-color', 'rgb(31, 41, 55)', 'important');
            element.style.setProperty('color', 'white', 'important');
            element.style.setProperty('border-color', 'rgb(75, 85, 99)', 'important');
          });
          
          const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6, .text-high-contrast, .text-foreground, .text-white');
          headings.forEach(heading => {
            (heading as HTMLElement).style.setProperty('color', 'white', 'important');
          });
          
          const mutedText = document.querySelectorAll('.text-medium-contrast, .text-muted-foreground, .text-gray-500, .text-gray-600, .text-gray-700');
          mutedText.forEach(text => {
            (text as HTMLElement).style.setProperty('color', 'rgb(156, 163, 175)', 'important');
          });
        } else {
          document.documentElement.style.backgroundColor = 'white';
          document.documentElement.style.color = 'black';
          document.body.style.backgroundColor = 'white';
          document.body.style.color = 'black';
          
          // Force update all cards and text - LIGHT MODE
          const cards = document.querySelectorAll('.feature-card, .card, .bg-card, .bg-white, .bg-gray-50, .bg-gray-100, .bg-gray-800, .bg-gray-900, .bg-muted, [class*="bg-gray"], [class*="bg-slate"], [class*="card"], [class*="Card"]');
          cards.forEach(card => {
            const element = card as HTMLElement;
            element.style.setProperty('background-color', 'white', 'important');
            element.style.setProperty('color', 'black', 'important');
            element.style.setProperty('border-color', 'rgb(229, 231, 235)', 'important');
          });
          
          const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6, .text-high-contrast, .text-foreground, .text-white');
          headings.forEach(heading => {
            (heading as HTMLElement).style.setProperty('color', 'black', 'important');
          });
          
          const mutedText = document.querySelectorAll('.text-medium-contrast, .text-muted-foreground, .text-gray-500, .text-gray-600, .text-gray-700');
          mutedText.forEach(text => {
            (text as HTMLElement).style.setProperty('color', 'rgb(75, 85, 99)', 'important');
          });
        }
        
        console.log(`THEME TOGGLE: Applied ${newTheme} theme forcefully`);
      }}
      aria-label="Toggle theme"
    >
      {theme === "light" ? (
        <Moon className="h-4 w-4" />
      ) : (
        <Sun className="h-4 w-4" />
      )}
    </button>
  )
}
