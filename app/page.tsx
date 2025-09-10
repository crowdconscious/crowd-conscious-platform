import Link from 'next/link';
import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';
import FeatureCard from '@/components/shared/FeatureCard';
import Logo from '@/components/shared/Logo';
import { 
  UsersIcon, 
  MapIcon, 
  HeartIcon,
  SparklesIcon,
  GlobeAltIcon,
  ShieldCheckIcon 
} from '@heroicons/react/24/outline';

export default function Home() {
  return (
    <div className="main-layout">
      <Sidebar />
      <div className="content-area">
        <Header />
        <main className="max-w-6xl mx-auto p-4 md:p-8">
          {/* Hero section */}
          <section className="text-center mb-16">
            {/* Logo showcase */}
            <div className="flex justify-center mb-8">
              <Logo size="xl" showText={false} />
            </div>
            
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="gradient-text">Join Your Local Community</span>
            </h1>
            <p className="text-xl md:text-2xl text-high-contrast mb-8 max-w-3xl mx-auto">
              Discover needs, create positive change through collective action and brand partnerships.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/signup"
                className="btn btn-primary"
              >
                Get Started
              </Link>
              <Link
                href="/communities"
                className="btn btn-secondary"
              >
                Explore Communities
              </Link>
              <Link
                href="/map"
                className="btn btn-accent"
              >
                View Map
              </Link>
            </div>
          </section>

          {/* Feature cards */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12 text-high-contrast">How It Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <FeatureCard
                icon={<UsersIcon className="h-8 w-8 text-teal-600" />}
                title="Communities"
                description="Connect with like-minded neighbors organizing for local environmental and social impact."
                badge="Connect"
                badgeColor="badge-clean-air"
              />
              <FeatureCard
                icon={<MapIcon className="h-8 w-8 text-teal-600" />}
                title="Local Impact"
                description="Discover ongoing initiatives in your area and contribute to meaningful change."
                badge="Discover"
                badgeColor="badge-clean-water"
              />
              <FeatureCard
                icon={<HeartIcon className="h-8 w-8 text-teal-600" />}
                title="Collective Action"
                description="Organize events, challenges, and campaigns that create measurable community impact."
                badge="Act"
                badgeColor="badge-safe-cities"
              />
            </div>
          </section>

          {/* Core Values */}
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-center mb-12 text-high-contrast">Our Core Values</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 justify-center max-w-4xl mx-auto">
              <div className="text-center">
                <SparklesIcon className="h-12 w-12 text-teal-600 mx-auto mb-2" />
                <span className="badge badge-clean-air">Clean Air</span>
              </div>
              <div className="text-center">
                <GlobeAltIcon className="h-12 w-12 text-blue-600 mx-auto mb-2" />
                <span className="badge badge-clean-water">Clean Water</span>
              </div>
              <div className="text-center">
                <ShieldCheckIcon className="h-12 w-12 text-green-600 mx-auto mb-2" />
                <span className="badge badge-safe-cities">Safe Cities</span>
              </div>
              <div className="text-center">
                <UsersIcon className="h-12 w-12 text-amber-600 mx-auto mb-2" />
                <span className="badge badge-zero-waste">Zero Waste</span>
              </div>
              <div className="text-center">
                <HeartIcon className="h-12 w-12 text-purple-600 mx-auto mb-2" />
                <span className="badge badge-fair-trade">Fair Trade</span>
              </div>
            </div>
          </section>

          {/* Call to action */}
          <section className="text-center">
            <h2 className="text-3xl font-bold mb-6 text-high-contrast">Ready to Make a Difference?</h2>
            <p className="text-xl text-medium-contrast mb-8 max-w-2xl mx-auto">
              Join thousands of community members creating positive change every day.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/signup"
                className="btn btn-primary text-lg px-8 py-4"
              >
                Start Your Journey
              </Link>
              <Link
                href="/sponsor-demo"
                className="btn btn-outline text-lg px-8 py-4"
              >
                🎯 Try Sponsorship Demo
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}