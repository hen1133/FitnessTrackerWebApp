import Navbar from '../Navbar/Navbar'
// import Footer from '../Footer/Footer'
import { Github, Linkedin, Twitter, Instagram } from "lucide-react";
import { Outlet } from 'react-router-dom'
export default function Layout() {
  return (
 <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container mx-auto max-w-6xl w-full px-4 py-6 grow">
        <Outlet />
      </main>
      <footer className="px-4 py-8 text-center text-xs opacity-70">
        Fitness Tracker • Phase 1 UI • Built with React + Tailwind
         <div className="mt-6 flex justify-center space-x-6">
          <a
            href="https://github.com/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-black transition"
          >
            <Github size={24} />
          </a>
          <a
            href="https://linkedin.com/in/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-blue-700 transition"
          >
            <Linkedin size={24} />
          </a>
          <a
            href="https://twitter.com/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-sky-500 transition"
          >
            <Twitter size={24} />
          </a>
          <a
            href="https://instagram.com/your-profile"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gray-500 hover:text-pink-500 transition"
          >
            <Instagram size={24} />
          </a>
        </div>
      </footer>
    </div>
  )
}
