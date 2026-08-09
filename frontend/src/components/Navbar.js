import ServiceHubLogo from '../shl.webp'
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'



const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <img
            src={ServiceHubLogo}
            alt="ServiceHub"
            className="w-8 h-8 rounded-lg object-cover"
          />
          <Link
            to="/"
            className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            ServiceHub
          </Link>
        </div>

        <div className="flex items-center space-x-5">
          <Link to="/" className="text-gray-700 hover:text-indigo-600">
            Home
          </Link>

          <Link to="/contact" className="text-gray-700 hover:text-indigo-600">
            Contact Us
          </Link>

          {user ? (
            <>
            <Link
  to="/profile"
  className="flex items-center gap-3 bg-indigo-600 text-white px-4 py-2 rounded-full shadow-md hover:bg-indigo-700 hover:shadow-lg transition-all duration-200 cursor-pointer"
>
  <div className="w-9 h-9 rounded-full bg-white text-indigo-600 flex items-center justify-center font-bold">
    {user.name.charAt(0).toUpperCase()}
  </div>

  <div className="flex flex-col text-left">
    {/* <span className="text-xs text-indigo-100">
      My Profile
    </span> */}
    <span className="font-semibold">
      {user.name}
    </span>
  </div>
</Link>

              <button
                onClick={logout}
                className="bg-red-500 text-white px-4 py-2 rounded-full hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-700 hover:text-indigo-600"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="bg-indigo-600 text-white px-4 py-2 rounded-full hover:bg-indigo-700"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;