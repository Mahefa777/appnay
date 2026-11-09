import SuperAdminNavbar from './SuperAdminNavbar.jsx';

export default function SuperAdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <SuperAdminNavbar />
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
}
