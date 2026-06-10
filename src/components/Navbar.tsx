export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-6 border-b border-white/10">
      <h1 className="text-2xl font-bold tracking-widest">
        CERBERUS
      </h1>

      <button className="bg-red-500 hover:bg-red-600 transition px-5 py-2 rounded-xl font-medium">
        Report Incident
      </button>
    </nav>
  );
}