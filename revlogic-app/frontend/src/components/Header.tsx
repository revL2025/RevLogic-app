import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header className="bg-slate-800 text-white px-6 py-4 flex justify-between items-center">
      <h1 className="text-xl font-bold">RevLogic</h1>
      <nav className="space-x-4">
        <Link to="/" className="hover:underline">
          Home
        </Link>
        <Link to="/upload" className="hover:underline">
          Upload
        </Link>
        <Link to="/dashboard" className="hover:underline">
          Dashboard
        </Link>
      </nav>
    </header>
  );
}
