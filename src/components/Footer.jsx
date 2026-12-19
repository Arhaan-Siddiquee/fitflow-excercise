import { Link } from 'react-router-dom'
export default function Footer() {
  return (
    <footer className="bg-white text-sm text-gray-600 flex flex-wrap justify-between gap-4 px-6 py-6">
      <Link to="/">© {new Date().getFullYear()} FitFlow</Link>
      <span>Data stays in this browser. Clearing site data deletes your records.</span>
      <Link to="/profile">Local profile</Link>
    </footer>
  )
}
