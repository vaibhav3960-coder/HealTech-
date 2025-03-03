import Navbar from '../components/Navbar';

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <h1 className="text-4xl font-bold text-blue-900 mb-8">Terms and Conditions</h1>
          
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600 mb-8">Last updated: January 2024</p>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">1. Acceptance of Terms</h2>
              <p className="text-gray-700">
                By accessing and using this website, you accept and agree to be bound by the terms
                and provision of this agreement.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">2. Medical Disclaimer</h2>
              <p className="text-gray-700">
                The content on this website is provided for general information purposes only and
                should not be considered as a substitute for professional medical advice.
              </p>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">3. User Responsibilities</h2>
              <ul className="list-disc pl-6 text-gray-700 space-y-2">
                <li>Provide accurate and complete registration information</li>
                <li>Maintain the confidentiality of your account</li>
                <li>Notify us immediately of any unauthorized use</li>
                <li>Use the services responsibly and legally</li>
              </ul>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-bold text-blue-800 mb-4">4. Intellectual Property</h2>
              <p className="text-gray-700">
                All content on this website is the property of HMS and is protected by
                copyright and other intellectual property laws.
              </p>
            </section>

            {/* Add more sections as needed */}
          </div>
        </div>
      </div>
    </>
  );
}
