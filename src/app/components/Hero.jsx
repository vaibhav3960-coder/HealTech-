'use client';
import React, { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPhone, FiCalendar, FiClock, FiMapPin, FiMail, FiAward, FiArrowRight, 
         FiMonitor, FiUser, FiHeart, FiX, FiTruck } from 'react-icons/fi';
import { specialties, facilities, doctors, whyChooseUs } from '../constants/hospitalData';
import Footer from './Footer';

const Hero = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState({
    loading: false,
    error: null,
    success: false
  });
  const [doctorsData, setDoctorsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [achievements, setAchievements] = useState([]);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);

  // Replace dynamic locationData with static placeholder
  const hospitalInfo = {
    location: {
      address: '123 Medical Center Drive, Healthcare District, New York, NY 10001',
      phone: '+1 (555) 234-5678',
      email: 'contact@medicalhospital.com'
    },
    hours: {
      weekdays: '7:00 AM - 9:00 PM',
      saturday: '8:00 AM - 6:00 PM',
      sunday: '9:00 AM - 4:00 PM'
    }
  };

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const response = await fetch('/api/doctors');
        if (!response.ok) {
          throw new Error('Failed to fetch doctors');
        }
        const data = await response.json();
        setDoctorsData(data);
      } catch (error) {
        console.error('Error fetching doctors:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch('/api/content');
        const data = await response.json();
        if (data.achievements) {
          setAchievements(data.achievements.filter(a => a.isActive));
        }
      } catch (error) {
        console.error('Error fetching content:', error);
      }
    };

    fetchContent();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: null, success: false });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      setStatus({ loading: false, error: null, success: true });
      setFormData({ name: '', email: '', message: '' });

      // Reset success message after 5 seconds
      setTimeout(() => {
        setStatus(prev => ({ ...prev, success: false }));
      }, 5000);

    } catch (error) {
      setStatus({ loading: false, error: error.message, success: false });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="relative">
      {/* Main Hero - Emergency Banner */}
      {/* Hero Section */}
      <div className="relative h-[80vh] bg-gradient-to-r from-blue-900 to-blue-700">
        <div className="absolute inset-0">
          <Image
            src="/images/hospital-front.jpg"
            alt="Hospital Building"
            fill
            priority
            style={{ objectFit: 'cover', opacity: 0.3 }}
          />
        </div>
        <div className="container mx-auto px-6 relative h-full flex items-center">
          <div className="max-w-2xl text-white">
            <h1 className="text-5xl font-bold mb-6">
              Advanced Healthcare
              <br />
              For Your Family
            </h1>
            <p className="text-xl mb-8">
              Providing world-class medical care with advanced technology and experienced healthcare professionals.
            </p>
            <div className="flex gap-4">
              <Link href="/dashboard">
                <button className="bg-white text-blue-900 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50">
                  Book an Appointment
                </button>
              </Link>
              <button 
                onClick={() => setShowEmergencyModal(true)}
                className="bg-red-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700"
              >
                Emergency Care
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Info Cards */}
      <div className="container mx-auto px-6 -mt-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: FiClock,
              title: '24/7 Emergency',
              desc: 'Round-the-clock emergency care'
            },
            {
              icon: FiCalendar,
              title: 'Book Appointment',
              desc: 'Schedule a visit with our specialists'
            },
            {
              icon: FiMapPin,
              title: 'Find Location',
              desc: 'Get directions to our facility'
            }
          ].map((item, index) => {
            const isEmergency = item.title === '24/7 Emergency';
            const isBooking = item.title === 'Book Appointment';
            const isLocation = item.title === 'Find Location';
            
            const cardContent = (
              <>
                <item.icon className="w-12 h-12 text-blue-600 mb-4" />
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </>
            );

            if (isEmergency) {
              return (
                <button
                  key={index}
                  onClick={() => setShowEmergencyModal(true)}
                  className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all text-left w-full border border-red-50 hover:border-red-100"
                >
                  {cardContent}
                </button>
              );
            }

            if (isBooking) {
              return (
                <Link href="/dashboard" key={index} className="block">
                  <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all text-left cursor-pointer border border-blue-50 hover:border-blue-100 h-full">
                    {cardContent}
                  </div>
                </Link>
              );
            }

            if (isLocation) {
              return (
                <a
                  href="#location"
                  key={index}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('location')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="block"
                >
                  <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all text-left cursor-pointer border border-blue-50 hover:border-blue-100 h-full">
                    {cardContent}
                  </div>
                </a>
              );
            }

            return (
              <div key={index} className="bg-white p-6 rounded-xl shadow-lg">
                {cardContent}
              </div>
            );
          })}
        </div>
      </div>

      {/* Medical Specialties */}
      <section id="specialties" className="py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Our Medical Specialties</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {specialties.map((specialty, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="relative group"
              >
                <div className="relative h-80 rounded-xl overflow-hidden">
                  <Image
                    src={specialty.image}
                    alt={specialty.title}
                    fill
                    style={{ objectFit: 'cover' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />
                  <div className="absolute bottom-0 p-6 w-full">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{specialty.emoji}</span>
                      <h3 className="text-xl font-bold text-white">{specialty.title}</h3>
                    </div>
                    <ul className="space-y-2">
                      {specialty.description.map((item, idx) => (
                        <li key={idx} className="flex items-start text-white/90 text-sm">
                          <span className="mr-2 mt-1 w-1.5 h-1.5 bg-blue-400 rounded-full flex-shrink-0"></span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comprehensive Healthcare Services */}
      <section id="services" className="py-20 bg-blue-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">Comprehensive Healthcare Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "Preventive Care",
                description: "Regular health check-ups, vaccinations, and screenings to maintain your well-being",
                items: ["Annual Check-ups", "Immunizations", "Health Screenings", "Lifestyle Counseling"]
              },
              {
                title: "Diagnostic Services",
                description: "State-of-the-art diagnostic facilities for accurate medical assessments",
                items: ["Advanced Imaging", "Laboratory Tests", "Cardiac Testing", "Genetic Testing"]
              },
              {
                title: "Specialized Treatments",
                description: "Expert care across various medical specialties",
                items: ["Surgical Procedures", "Cancer Treatments", "Physical Therapy", "Mental Health Services"]
              }
            ].map((service, index) => (
              <div key={index} className="bg-white p-8 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold text-blue-800 mb-4">{service.title}</h3>
                <p className="text-gray-600 mb-6">{service.description}</p>
                <ul className="space-y-2">
                  {service.items.map((item, idx) => (
                    <li key={idx} className="flex items-center text-gray-700">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hospital Achievements */}
      <section className="py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">Our Achievements</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {achievements.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center p-6 bg-white rounded-xl shadow-lg"
              >
                <div className="text-4xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Patient Resources */}
      <section id="resources" className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">Patient Resources</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Insurance & Billing",
                description: "Information about accepted insurance plans and payment options",
                link: "#"
              },
              {
                title: "Patient Portal",
                description: "Access your medical records and test results online",
                link: "#"
              },
              {
                title: "Health Education",
                description: "Resources and articles about various health topics",
                link: "#"
              },
              {
                title: "Visitor Information",
                description: "Guidelines for hospital visits and stay",
                link: "#"
              },
              {
                title: "Emergency Guidelines",
                description: "What to do in case of medical emergencies",
                link: "#"
              },
              {
                title: "Telemedicine Services",
                description: "Connect with doctors virtually for consultations",
                link: "#"
              }
            ].map((resource, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5 }}
                className="bg-gray-50 p-6 rounded-xl hover:shadow-lg transition-all"
              >
                <h3 className="text-xl font-bold text-blue-800 mb-3">{resource.title}</h3>
                <p className="text-gray-600 mb-4">{resource.description}</p>
                <Link href={resource.link} className="text-blue-600 hover:text-blue-700 font-medium">
                  Learn More →
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Standards */}
      <section className="py-20 bg-blue-900 text-white">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-16">Our Quality Standards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <h3 className="text-2xl font-bold mb-4">Accreditations & Certifications</h3>
              <ul className="space-y-4">
                {[
                  "Joint Commission International (JCI) Accredited",
                  "ISO 9001:2015 Certified",
                  "National Quality Forum Member",
                  "Healthcare Quality Association Certified"
                ].map((item, index) => (
                  <li key={index} className="flex items-center space-x-3">
                    <span className="w-2 h-2 bg-blue-300 rounded-full"></span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="space-y-6">
              <h3 className="text-2xl font-bold mb-4">Quality Metrics</h3>
              <ul className="space-y-4">
                {[
                  "99.9% Patient Safety Record",
                  "0% Hospital-Acquired Infection Rate",
                  "24/7 Emergency Response Time < 3 minutes",
                  "100% Staff Certification Compliance"
                ].map((metric, index) => (
                  <li key={index} className="flex items-center space-x-3">
                    <span className="w-2 h-2 bg-blue-300 rounded-full"></span>
                    <span>{metric}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section id="facilities" className="py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Our Facilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {facilities.map((facility, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="relative h-80 rounded-xl overflow-hidden group"
              >
                <Image
                  src={facility.image}
                  alt={facility.title}
                  fill
                  style={{ objectFit: 'cover' }}
                />
                <div className="absolute inset-0 bg-black/50 group-hover:bg-black/60 transition-colors" />
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                  <h3 className="text-2xl font-bold text-white mb-2">{facility.title}</h3>
                  <p className="text-white/90">{facility.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Our Doctors */}
      <section className="py-20 bg-gradient-to-b from-white to-blue-50">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4">Meet Our Doctors</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Our team of experienced healthcare professionals is dedicated to providing you with the highest quality medical care.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              <div className="col-span-full text-center">Loading doctors...</div>
            ) : doctorsData.length > 0 ? (
              doctorsData.map((doctor) => (
                <motion.div
                  key={doctor._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all border border-gray-100"
                >
                  <div className="p-6 space-y-4">
                    {/* Header */}
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center text-white text-xl font-bold">
                        {doctor.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{doctor.name}</h3>
                        <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                      </div>
                    </div>

                    {/* Qualifications */}
                    <div className="space-y-2">
                      {doctor.qualifications?.map((qual, index) => (
                        <div key={index} className="flex items-center text-gray-600 text-sm">
                          <FiAward className="w-4 h-4 mr-2 text-blue-500" />
                          <span>{qual.degree} - {qual.institution} ({qual.year})</span>
                        </div>
                      ))}
                    </div>

                    {/* Experience & Rating */}
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <div className="flex items-center text-gray-600">
                        <FiUser className="w-5 h-5 mr-2 text-blue-500" />
                        <span>{doctor.experience} Years Experience</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-yellow-500 mr-1">★</span>
                        <span>{doctor.averageRating?.toFixed(1) || 'New'}</span>
                      </div>
                    </div>

                    {/* Availability Schedule */}
                    <div className="pt-4 border-t border-gray-100">
                      <h4 className="text-sm font-medium text-gray-500 mb-2">Available On</h4>
                      <div className="flex flex-wrap gap-2">
                        {doctor.availability?.map((schedule, index) => (
                          <div key={index} className="text-xs px-2 py-1 rounded-full bg-blue-50 text-blue-700">
                            {schedule.day}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Consultation Fee */}
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Consultation Fee</span>
                        <span className="text-xl font-bold text-blue-600">₹{doctor.consultationFee}</span>
                      </div>
                    </div>

                    {/* Book Appointment Button */}
                    <Link href={`/dashboard/book-appointment/${doctor._id}`}>
                      <button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-violet-600 text-white py-3 px-4 rounded-lg font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-shadow">
                        Book Appointment
                      </button>
                    </Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500">
                No doctors available at the moment.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-blue-900 text-white">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4">Why Choose Us</h2>
          <p className="text-blue-100 text-center mb-16 max-w-2xl mx-auto">
            We are committed to providing exceptional healthcare services with a focus on quality, compassion, and innovation.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyChooseUs.map((item, index) => {
              // Map icon strings to actual components
              const IconComponent = {
                'FiMonitor': FiMonitor,
                'FiUser': FiUser,
                'FiHeart': FiHeart,
                'FiClock': FiClock
              }[item.icon];

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                  className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20"
                >
                  <div className="bg-gradient-to-br from-blue-500 to-violet-500 w-12 h-12 rounded-lg flex items-center justify-center mb-6">
                    <IconComponent className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-4">{item.title}</h3>
                  <p className="text-blue-100">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
          
          <div className="mt-16 text-center">
            <Link href="/signin">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-4 bg-white text-blue-900 px-8 py-4 rounded-xl font-semibold hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <span>Schedule an Appointment</span>
                <FiArrowRight />
              </motion.div>
            </Link>
          </div>
        </div>
      </section>

      {/* Find Us Here Section */}
      <section id="location" className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4">Find Us Here</h2>
          <p className="text-gray-600 text-center mb-12 max-w-2xl mx-auto">
            Visit us at our state-of-the-art facility. We're conveniently located in the heart of the city.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-blue-900 mb-4">Hospital Address</h3>
                <div className="space-y-4">
                  <p className="flex items-start space-x-3">
                    <FiMapPin className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                    <span className="text-gray-600">
                      {hospitalInfo.location.address}
                    </span>
                  </p>
                  <p className="flex items-center space-x-3">
                    <FiPhone className="w-6 h-6 text-blue-600" />
                    <span className="text-gray-600">{hospitalInfo.location.phone}</span>
                  </p>
                  <p className="flex items-center space-x-3">
                    <FiMail className="w-6 h-6 text-blue-600" />
                    <span className="text-gray-600">{hospitalInfo.location.email}</span>
                  </p>
                </div>
              </div>
              
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-blue-900 mb-4">Hours of Operation</h3>
                <div className="space-y-3">
                  <p className="flex items-center justify-between">
                    <span className="text-gray-600">Monday - Friday:</span>
                    <span className="font-semibold">{hospitalInfo.hours.weekdays}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-gray-600">Saturday:</span>
                    <span className="font-semibold">{hospitalInfo.hours.saturday}</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span className="text-gray-600">Sunday:</span>
                    <span className="font-semibold">{hospitalInfo.hours.sunday}</span>
                  </p>
                  <div className="pt-3 mt-3 border-t">
                    <p className="text-blue-600 font-semibold">
                      Emergency Care Available 24/7
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-[500px] rounded-xl overflow-hidden shadow-lg">
            <iframe src="https://www.google.com/maps/d/u/0/embed?mid=1-hiGvMqzOrcMU8GAckChXrvVFChEO9A&ehbc=2E312F&noprof=1" width="640" height="480"></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 relative bg-gradient-to-b from-gray-50 to-gray-100">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-blue-600 mb-4">Get in Touch</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Have questions? Our team is here to help you
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-white/80 to-gray-50/80 
                          backdrop-blur-xl border border-gray-100 p-4 rounded-xl
                          hover:border-blue-200/50 transition-all"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiPhone className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-600">Phone</h3>
                  <p className="text-gray-600">+1 (555) 123-4567</p>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-white/80 to-gray-50/80 
                          backdrop-blur-xl border border-gray-100 p-4 rounded-xl
                          hover:border-blue-200/50 transition-all"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiMail className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-600">Email</h3>
                  <p className="text-gray-600">support@hms.com</p>
                </div>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="flex items-center space-x-4 bg-gradient-to-br from-white/80 to-gray-50/80 
                          backdrop-blur-xl border border-gray-100 p-4 rounded-xl
                          hover:border-blue-200/50 transition-all"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FiMapPin className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-bold text-blue-600">Address</h3>
                  <p className="text-gray-600">123 Healthcare Street, Medical City, MC 12345</p>
                </div>
              </motion.div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 bg-gradient-to-br from-white/80 to-gray-50/80 
                           backdrop-blur-xl border border-gray-100 p-8 rounded-2xl">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your Name"
                required
                className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-100 
                          focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900
                          placeholder:text-gray-400"
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Your Email"
                required
                className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-100 
                          focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900
                          placeholder:text-gray-400"
              />
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="4"
                placeholder="Your Message"
                required
                className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-100 
                          focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900
                          placeholder:text-gray-400"
              ></textarea>
              
              {status.error && (
                <div className="text-red-500 text-sm">{status.error}</div>
              )}
              
              {status.success && (
                <div className="text-green-500 text-sm">Message sent successfully!</div>
              )}

              <button 
                type="submit"
                disabled={status.loading}
                className="w-full bg-gradient-to-r from-blue-600 to-violet-600 text-white 
                         px-8 py-4 rounded-xl font-medium text-lg shadow-lg 
                         hover:shadow-blue-500/50 transition-all disabled:opacity-50"
              >
                {status.loading ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Add Footer */}
      <Footer />

      {/* Emergency Modal */}
      <AnimatePresence>
        {showEmergencyModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-red-100 rounded-2xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden"
            >
              {/* Red highlight top bar */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-500 to-rose-600" />
              
              <div className="flex justify-between items-start mb-6 pt-2">
                <div className="flex items-center space-x-3 text-red-600">
                  <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center">
                    <FiPhone className="h-6 w-6 animate-pulse" />
                  </div>
                  <h3 className="text-xl font-bold text-red-600">24/7 Emergency Care</h3>
                </div>
                <button 
                  onClick={() => setShowEmergencyModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <FiX className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                <p className="text-gray-600 text-sm leading-relaxed">
                  If you or someone near you is experiencing a medical emergency (such as chest pain, severe shortness of breath, sudden weakness, or major trauma), please contact our emergency helpline immediately.
                </p>

                {/* Clickable Emergency Phone Number Card */}
                <a 
                  href={`tel:${hospitalInfo.location.phone}`}
                  className="block bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl p-4 text-center hover:shadow-lg hover:shadow-red-500/20 transition-all group"
                >
                  <span className="block text-xs uppercase tracking-wider text-red-100 font-medium mb-1">Call Emergency Hotline</span>
                  <span className="text-2xl font-bold group-hover:scale-105 inline-block transition-transform">{hospitalInfo.location.phone}</span>
                </a>

                <div className="border-t border-gray-100 pt-4 space-y-4">
                  <div className="flex items-start space-x-3 text-sm">
                    <FiMapPin className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-800">Emergency Room Location</p>
                      <p className="text-gray-600">{hospitalInfo.location.address}</p>
                    </div>
                  </div>

                  <div className="bg-blue-50/50 border border-blue-100/50 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <FiTruck className="h-6 w-6 text-blue-600" />
                      <div>
                        <p className="text-sm font-semibold text-gray-800">Need an Ambulance?</p>
                        <p className="text-xs text-gray-600">Request via user dashboard</p>
                      </div>
                    </div>
                    <Link href="/dashboard">
                      <button 
                        onClick={() => setShowEmergencyModal(false)}
                        className="bg-blue-600 text-white text-xs px-3 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                      >
                        Book Now
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Hero;