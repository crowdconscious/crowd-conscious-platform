module.exports=[64433,a=>{a.v({className:"inter_5972bc34-module__OU16Qa__className"})},52263,a=>{"use strict";a.s(["ThemeProvider",()=>b]);let b=(0,a.i(11857).registerClientReference)(function(){throw Error("Attempted to call ThemeProvider() from the server but ThemeProvider is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/components/shared/theme-provider.tsx <module evaluation>","ThemeProvider")},26824,a=>{"use strict";a.s(["ThemeProvider",()=>b]);let b=(0,a.i(11857).registerClientReference)(function(){throw Error("Attempted to call ThemeProvider() from the server but ThemeProvider is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/components/shared/theme-provider.tsx","ThemeProvider")},70155,a=>{"use strict";a.i(52263);var b=a.i(26824);a.n(b)},49289,a=>{"use strict";a.s(["SettingsProvider",()=>c,"useSettings",()=>d]);var b=a.i(11857);let c=(0,b.registerClientReference)(function(){throw Error("Attempted to call SettingsProvider() from the server but SettingsProvider is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/contexts/SettingsContext.tsx <module evaluation>","SettingsProvider"),d=(0,b.registerClientReference)(function(){throw Error("Attempted to call useSettings() from the server but useSettings is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/contexts/SettingsContext.tsx <module evaluation>","useSettings")},39636,a=>{"use strict";a.s(["SettingsProvider",()=>c,"useSettings",()=>d]);var b=a.i(11857);let c=(0,b.registerClientReference)(function(){throw Error("Attempted to call SettingsProvider() from the server but SettingsProvider is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/contexts/SettingsContext.tsx","SettingsProvider"),d=(0,b.registerClientReference)(function(){throw Error("Attempted to call useSettings() from the server but useSettings is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/contexts/SettingsContext.tsx","useSettings")},54863,a=>{"use strict";a.i(49289);var b=a.i(39636);a.n(b)},91997,a=>{"use strict";a.s(["ClientProviders",()=>b]);let b=(0,a.i(11857).registerClientReference)(function(){throw Error("Attempted to call ClientProviders() from the server but ClientProviders is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/components/shared/client-providers.tsx <module evaluation>","ClientProviders")},89209,a=>{"use strict";a.s(["ClientProviders",()=>b]);let b=(0,a.i(11857).registerClientReference)(function(){throw Error("Attempted to call ClientProviders() from the server but ClientProviders is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"[project]/components/shared/client-providers.tsx","ClientProviders")},3055,a=>{"use strict";a.i(91997);var b=a.i(89209);a.n(b)},33290,a=>{"use strict";a.s(["default",()=>j,"metadata",()=>h,"viewport",()=>i],33290);var b=a.i(7997),c=a.i(64433);let d={className:c.default.className,style:{fontFamily:"'Inter', 'Inter Fallback'",fontStyle:"normal"}};null!=c.default.variable&&(d.variable=c.default.variable);var e=a.i(70155),f=a.i(54863),g=a.i(3055);let h={title:"Crowd Conscious",description:"Join your local community, discover needs, and create positive change through collective action and brand partnerships."},i={width:"device-width",initialScale:1,maximumScale:1};function j({children:a}){return(0,b.jsxs)("html",{lang:"en",suppressHydrationWarning:!0,children:[(0,b.jsx)("head",{children:(0,b.jsx)("script",{dangerouslySetInnerHTML:{__html:`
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
            `}})}),(0,b.jsx)("body",{className:`${d.className} antialiased`,children:(0,b.jsx)(e.ThemeProvider,{attribute:"class",defaultTheme:"light",enableSystem:!1,disableTransitionOnChange:!0,children:(0,b.jsx)(f.SettingsProvider,{children:(0,b.jsxs)(g.ClientProviders,{children:[(0,b.jsx)("a",{href:"#main-content",className:"skip-link",children:"Skip to main content"}),(0,b.jsx)("div",{id:"main-content",tabIndex:-1,children:a})]})})})})]})}}];

//# sourceMappingURL=%5Broot-of-the-server%5D__989726aa._.js.map