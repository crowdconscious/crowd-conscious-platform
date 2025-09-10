import Sidebar from '@/components/shared/Sidebar';
import Header from '@/components/shared/Header';

export default function ProfilePage() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 md:ml-64">
        <Header />
        <main className="px-4 py-8 md:px-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Profile</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Account</h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Name</label>
                  <input className="input w-full" placeholder="Your name" />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Email</label>
                  <input className="input w-full" placeholder="you@example.com" />
                </div>
                <button className="btn btn-primary text-sm">Save</button>
              </div>
            </div>
            <div className="card p-6 lg:col-span-2">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Communities</h2>
              <div className="text-gray-600 text-sm">Your joined communities will appear here.</div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
