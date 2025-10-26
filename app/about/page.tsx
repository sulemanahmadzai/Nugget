import { MapPin, Heart, Users, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-6xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-900 mb-4">About Nugget Markets</h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Connecting food lovers with exceptional local restaurants since our founding.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 md:p-12 mb-12">
          <h2 className="text-3xl font-semibold text-slate-900 mb-6">Our Story</h2>
          <div className="prose prose-slate max-w-none">
            <p className="text-slate-700 leading-relaxed mb-4">
              Nugget Markets Restaurant Discovery Platform was born from a simple idea: every great restaurant deserves to be discovered, and every food lover deserves to find their next favorite meal.
            </p>
            <p className="text-slate-700 leading-relaxed mb-4">
              We believe that dining is more than just eating—it's about experiences, connections, and discovering the unique flavors that make each community special. Our platform brings together passionate restaurant owners and curious diners in a seamless, intuitive experience.
            </p>
            <p className="text-slate-700 leading-relaxed">
              Today, we're proud to help thousands of restaurants connect with customers who appreciate quality, authenticity, and exceptional dining experiences.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-4">
              <MapPin className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Local Focus</h3>
            <p className="text-slate-600">
              Highlighting the best restaurants in your community
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-4">
              <Heart className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Curated Selection</h3>
            <p className="text-slate-600">
              Carefully chosen restaurants for quality and authenticity
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-amber-100 rounded-full mb-4">
              <Users className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Community Driven</h3>
            <p className="text-slate-600">
              Built by food lovers, for food lovers
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-4">
              <Award className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Quality First</h3>
            <p className="text-slate-600">
              Committed to showcasing exceptional dining experiences
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-8 md:p-12">
          <h2 className="text-3xl font-semibold text-slate-900 mb-6">Our Mission</h2>
          <p className="text-slate-700 leading-relaxed mb-4">
            Our mission is to create meaningful connections between restaurants and diners through technology that enhances the discovery experience. We empower restaurant owners with tools to showcase their unique offerings while providing diners with intelligent search and personalized recommendations.
          </p>
          <p className="text-slate-700 leading-relaxed">
            We're committed to supporting local businesses, promoting culinary diversity, and making it easier than ever to find your next great meal.
          </p>
        </div>
      </div>
    </div>
  );
}
