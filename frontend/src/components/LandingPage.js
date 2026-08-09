import CategoryCard from './CategoryCard'
import HeroVideo from './Vdo.mp4';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <section className="px-6 py-0">
        <div className="relative max-w-7xl mx-auto overflow-hidden rounded-2xl shadow-lg">
          <video
            src={HeroVideo}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-[360px] md:h-[520px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/50"></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 text-white drop-shadow">
              Find Local Services
              <br />
              <span className="text-3xl md:text-5xl">Post Jobs & Get Bids</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-100 mb-8 max-w-3xl mx-auto leading-relaxed">
              Connect with skilled local service providers or find your next opportunity.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register?type=customer" 
                    className="bg-indigo-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-indigo-700 transition-all transform hover:scale-105">
                I Need a Service
              </Link>
              <Link to="/register?type=provider" 
                    className="bg-white text-indigo-600 border-2 border-indigo-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-indigo-50 transition-all transform hover:scale-105">
                I'm a Service Provider
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-800">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">📝</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Post Your Job</h3>
              <p className="text-gray-600">Describe what you need done, set your budget, and post your job request.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">💰</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Receive Bids</h3>
              <p className="text-gray-600">Local service providers will bid on your job with their best offers.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl">✅</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">Choose & Complete</h3>
              <p className="text-gray-600">Select the best bid and work with your chosen service provider.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16 text-gray-800">Popular Services</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            {['Plumbing', 'Electrician', 'Cleaning', 'Tutoring', 'Photography', 'Catering', 'Home Repair', 'Beauty & Wellness', 'Pet Care', 'Gardening'].map((category) => (
              <CategoryCard key={category} category={category} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;