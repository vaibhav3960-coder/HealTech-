import Navbar from '../components/Navbar';

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-4xl font-bold text-blue-900 mb-8">Privacy Policy</h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-8">Last updated: January 2024</p>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">1. Information We Collect</h2>
              <h3 className="text-xl font-semibold text-blue-700 mb-3">Personal Information</h3>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Name and contact details</li>
                <li>Date of birth and gender</li>
                <li>Medical history and health information</li>
                <li>Insurance information</li>
                <li>Emergency contact details</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">2. How We Use Your Information</h2>
              <p className="text-gray-700">
                We use your personal information to:
              </p>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Provide healthcare services</li>
                <li>Process appointments and payments</li>
                <li>Send important notifications</li>
                <li>Improve our services</li>
                <li>Comply with legal obligations</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">3. Data Protection</h2>
              <p className="text-gray-700">
                We implement appropriate security measures to protect your personal information
                from unauthorized access, alteration, disclosure, or destruction.
              </p>
            </section>

            {/* Add more sections as needed */}
          </div>
        </div>
      </div>
    </>
  );
}
