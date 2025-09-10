'use client';

import { useSettings } from '@/contexts/SettingsContext';

export default function ColorShowcase() {
  const { t } = useSettings();
  
  return (
    <div className="p-8 space-y-8">
      <h2 className="text-3xl font-bold text-high-contrast mb-6">
        🎨 Vibrant Color System Showcase
      </h2>
      
      {/* Button Showcase */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Enhanced Buttons</h3>
        <div className="flex flex-wrap gap-4">
          <button className="btn btn-primary">Primary Action</button>
          <button className="btn btn-secondary">Secondary Action</button>
          <button className="btn btn-accent">Accent Action</button>
          <button className="btn btn-success">Success Action</button>
          <button className="btn btn-warning">Warning Action</button>
          <button className="btn btn-outline">Outline Button</button>
          <button className="btn btn-outline-secondary">Secondary Outline</button>
        </div>
      </div>

      {/* Badge Showcase */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Core Value Badges</h3>
        <div className="flex flex-wrap gap-3">
          <span className="badge badge-clean-air">Clean Air</span>
          <span className="badge badge-clean-water">Clean Water</span>
          <span className="badge badge-safe-cities">Safe Cities</span>
          <span className="badge badge-zero-waste">Zero Waste</span>
          <span className="badge badge-fair-trade">Fair Trade</span>
          <span className="badge badge-primary">Primary</span>
          <span className="badge badge-secondary">Secondary</span>
          <span className="badge badge-success">Success</span>
          <span className="badge badge-warning">Warning</span>
          <span className="badge badge-accent">Accent</span>
        </div>
      </div>

      {/* Progress Bars */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Progress Indicators</h3>
        <div className="space-y-3">
          <div>
            <p className="text-sm text-medium-contrast mb-2">Community Impact: 75%</p>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: '75%' }}></div>
            </div>
          </div>
          <div>
            <p className="text-sm text-medium-contrast mb-2">Sustainability Goals: 60%</p>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: '60%' }}></div>
            </div>
          </div>
          <div>
            <p className="text-sm text-medium-contrast mb-2">Community Engagement: 90%</p>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{ width: '90%' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Achievement Badges</h3>
        <div className="flex gap-4">
          <div className="achievement-gold p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🏆</div>
            <div className="font-semibold">Gold Level</div>
            <div className="text-sm opacity-90">Community Leader</div>
          </div>
          <div className="achievement-silver p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🥈</div>
            <div className="font-semibold">Silver Level</div>
            <div className="text-sm opacity-90">Active Member</div>
          </div>
          <div className="achievement-bronze p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🥉</div>
            <div className="font-semibold">Bronze Level</div>
            <div className="text-sm opacity-90">New Member</div>
          </div>
        </div>
      </div>

      {/* Core Value Cards */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Core Value Cards</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="core-value-clean-air p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🌬️</div>
            <div className="font-semibold">Clean Air</div>
          </div>
          <div className="core-value-clean-water p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">💧</div>
            <div className="font-semibold">Clean Water</div>
          </div>
          <div className="core-value-safe-cities p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🏙️</div>
            <div className="font-semibold">Safe Cities</div>
          </div>
          <div className="core-value-zero-waste p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">♻️</div>
            <div className="font-semibold">Zero Waste</div>
          </div>
          <div className="core-value-fair-trade p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🤝</div>
            <div className="font-semibold">Fair Trade</div>
          </div>
          <div className="core-value-sustainability p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">🌱</div>
            <div className="font-semibold">Sustainability</div>
          </div>
          <div className="core-value-community p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">👥</div>
            <div className="font-semibold">Community</div>
          </div>
          <div className="core-value-innovation p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">💡</div>
            <div className="font-semibold">Innovation</div>
          </div>
        </div>
      </div>

      {/* Gradient Text Examples */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Gradient Text Effects</h3>
        <div className="space-y-3">
          <h2 className="text-4xl font-bold gradient-text">Creating Positive Impact</h2>
          <h2 className="text-3xl font-bold gradient-text-warm">Community Action</h2>
          <h2 className="text-3xl font-bold gradient-text-cool">Environmental Change</h2>
        </div>
      </div>

      {/* Glass Effects */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Glass Effect Cards</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="glass-effect p-6 rounded-lg">
            <h4 className="font-semibold mb-2">Standard Glass</h4>
            <p className="text-sm text-medium-contrast">Beautiful glass morphism effect</p>
          </div>
          <div className="glass-effect-primary p-6 rounded-lg">
            <h4 className="font-semibold mb-2">Primary Glass</h4>
            <p className="text-sm text-medium-contrast">With primary color tint</p>
          </div>
          <div className="glass-effect-secondary p-6 rounded-lg">
            <h4 className="font-semibold mb-2">Secondary Glass</h4>
            <p className="text-sm text-medium-contrast">With secondary color tint</p>
          </div>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Status Indicators</h3>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full status-online"></div>
            <span className="text-sm">Online</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full status-busy"></div>
            <span className="text-sm">Busy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full status-offline"></div>
            <span className="text-sm">Offline</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full status-danger"></div>
            <span className="text-sm">Danger</span>
          </div>
        </div>
      </div>

      {/* Interactive Elements */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-high-contrast">Interactive Cards</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card p-6 rounded-lg border card-hover interactive-element">
            <h4 className="font-semibold mb-2">Hover Me!</h4>
            <p className="text-sm text-medium-contrast">Interactive card with lift effect</p>
          </div>
          <div className="bg-card p-6 rounded-lg border card-hover-secondary hover-glow">
            <h4 className="font-semibold mb-2">Glow Effect</h4>
            <p className="text-sm text-medium-contrast">Card with secondary hover glow</p>
          </div>
          <div className="bg-card p-6 rounded-lg border card-hover-accent hover-lift">
            <h4 className="font-semibold mb-2">Accent Hover</h4>
            <p className="text-sm text-medium-contrast">Card with accent color effects</p>
          </div>
        </div>
      </div>
    </div>
  );
}

