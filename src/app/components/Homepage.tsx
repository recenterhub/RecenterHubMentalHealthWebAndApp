import React from 'react';
import { Brain, Heart, Users, Shield, CheckCircle, Star, Award, Calendar, ArrowRight, Phone, Mail, MapPin, Clock, BookOpen, Video, MessageCircle, ChevronRight, Activity, UserCheck, FileText, Stethoscope } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface HomepageProps {
  onGetStarted: () => void;
  isSignedIn?: boolean;
}

export function Homepage({ onGetStarted, isSignedIn = false }: HomepageProps) {
  return (
    <div className="min-h-screen bg-white">
      {/* Professional Header - Only show when not signed in */}
      {!isSignedIn && (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-bold text-gray-900">RecenterHub</span>
              </div>
              <nav className="flex items-center space-x-6">
                <a href="#home" className="text-sm text-gray-700 hover:text-emerald-600 font-medium transition-colors">
                  Home
                </a>
                <a href="#services" className="text-sm text-gray-700 hover:text-emerald-600 font-medium transition-colors">
                  Services
                </a>
                <a href="#about" className="text-sm text-gray-700 hover:text-emerald-600 font-medium transition-colors">
                  About
                </a>
                <button
                  onClick={onGetStarted}
                  className="px-5 py-2 bg-emerald-600 text-white text-sm font-semibold rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Sign In
                </button>
              </nav>
            </div>
          </div>
        </header>
      )}

      {/* Hero Section - Clean and Professional */}
      <section className="bg-gradient-to-b from-emerald-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Shield className="w-4 h-4" />
                HIPAA Compliant & Confidential
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Professional Mental Health Care,<br />
                <span className="text-emerald-600">Accessible to All</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Connect with licensed therapists and psychologists. Get personalised wellness insights,
                evidence-based screening tools, and comprehensive support for your mental health journey.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <button
                  onClick={onGetStarted}
                  className="px-8 py-4 bg-emerald-600 text-white text-lg font-semibold rounded-lg hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
                >
                  Start Free Assessment
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button className="px-8 py-4 bg-white text-gray-700 text-lg font-semibold rounded-lg border-2 border-gray-300 hover:border-emerald-600 hover:text-emerald-600 transition-colors">
                  Browse Therapists
                </button>
              </div>
              <div className="flex items-center gap-8 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <span>500+ Licensed Professionals</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  <span>10,000+ Patients Helped</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl">
                <ImageWithFallback
                  src="https://images.unsplash.com/photo-1573497620053-ea5300f94f21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200"
                  alt="Professional therapist consultation"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-6 max-w-xs">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                    <UserCheck className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">98%</div>
                    <div className="text-sm text-gray-600">Patient Satisfaction</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="bg-white py-12 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-emerald-600 mb-2">500+</div>
              <div className="text-sm text-gray-600">Licensed Therapists</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-600 mb-2">10,000+</div>
              <div className="text-sm text-gray-600">Patients Served</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-rose-600 mb-2">36</div>
              <div className="text-sm text-gray-600">States Supported</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-emerald-600 mb-2">24/7</div>
              <div className="text-sm text-gray-600">Support Available</div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Comprehensive Mental Health Services</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Evidence-based wellness approaches tailored to your unique needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <ServiceCard
              icon={<Video className="w-8 h-8" />}
              title="Online Therapy"
              description="Video sessions with licensed therapists from the comfort of your home. Flexible scheduling available."
              color="emerald"
            />
            <ServiceCard
              icon={<MessageCircle className="w-8 h-8" />}
              title="Text-Based Counseling"
              description="Secure messaging with your therapist. Get support between sessions and on your schedule."
              color="purple"
            />
            <ServiceCard
              icon={<Users className="w-8 h-8" />}
              title="Group Therapy"
              description="Connect with others facing similar challenges in moderated group sessions."
              color="rose"
            />
            <ServiceCard
              icon={<Activity className="w-8 h-8" />}
              title="Mental Health Screening"
              description="Validated clinical screening tools to understand your needs and build your personalised wellness profile."
              color="emerald"
            />
            <ServiceCard
              icon={<FileText className="w-8 h-8" />}
              title="Wellness Insights"
              description="Personalised wellness insights developed with your therapist, grounded in clinical best practices."
              color="purple"
            />
            <ServiceCard
              icon={<Stethoscope className="w-8 h-8" />}
              title="Psychiatric Care"
              description="Medication management and psychiatric consultations with licensed psychiatrists."
              color="rose"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600">Simple steps to start your mental health journey</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <StepCard
              number="1"
              title="Complete Assessment"
              description="Fill out a brief clinical questionnaire to help us understand your needs and match you with the right therapist."
              image="https://images.unsplash.com/photo-1576091160550-2173dba999ef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
            />
            <StepCard
              number="2"
              title="Match with a Therapist"
              description="We'll connect you with a licensed professional who specialises in your specific concerns and wellness needs."
              image="https://images.unsplash.com/photo-1573497620053-ea5300f94f21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
            />
            <StepCard
              number="3"
              title="Begin Your Wellness Journey"
              description="Begin sessions via video or messaging. Track progress, access resources, and get continuous support."
              image="https://images.unsplash.com/photo-1551836022-d5d88e9218df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800"
            />
          </div>
        </div>
      </section>

      {/* Therapist Matching */}
      <section className="py-20 bg-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Find the Right Therapist for You
              </h2>
              <p className="text-lg text-gray-600 mb-8">
                Our platform connects you with licensed, experienced mental health professionals 
                who specialise in supporting depression, anxiety, trauma, and a wide range of mental health concerns.
              </p>
              <ul className="space-y-4 mb-8">
                <BenefitItem text="All therapists are licensed and verified" />
                <BenefitItem text="Specialisations in evidence-based approaches (CBT, ACT, EMDR)" />
                <BenefitItem text="Multiple languages and cultural backgrounds" />
                <BenefitItem text="Flexible scheduling including evenings and weekends" />
                <BenefitItem text="Accept various insurance plans and offer affordable rates" />
              </ul>
              <button
                onClick={onGetStarted}
                className="px-8 py-4 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors inline-flex items-center gap-2"
              >
                Browse Therapists
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <TherapistCard
                name="Dr. Sarah Johnson"
                specialty="Depression & Anxiety"
                experience="15 years"
                rating="4.9"
              />
              <TherapistCard
                name="Dr. Michael Chen"
                specialty="Trauma & PTSD"
                experience="12 years"
                rating="4.8"
              />
              <TherapistCard
                name="Dr. Aisha Okonjo"
                specialty="Family Therapy"
                experience="10 years"
                rating="5.0"
              />
              <TherapistCard
                name="Dr. Carlos Martinez"
                specialty="Substance Abuse"
                experience="18 years"
                rating="4.9"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Conditions We Treat */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Areas We Support</h2>
            <p className="text-xl text-gray-600">Evidence-based support for a wide range of mental health concerns</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <ConditionCard title="Depression" />
            <ConditionCard title="Anxiety Disorders" />
            <ConditionCard title="PTSD & Trauma" />
            <ConditionCard title="Bipolar Disorder" />
            <ConditionCard title="OCD" />
            <ConditionCard title="Eating Disorders" />
            <ConditionCard title="Substance Abuse" />
            <ConditionCard title="Grief & Loss" />
            <ConditionCard title="Relationship Issues" />
            <ConditionCard title="Stress Management" />
            <ConditionCard title="Self-Esteem" />
            <ConditionCard title="Life Transitions" />
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Patient Success Stories</h2>
            <p className="text-xl text-gray-600">Real experiences from real patients</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <TestimonialCard
              quote="RecenterHub connected me with an amazing therapist who truly understood my struggles with depression. After 6 months of treatment, I feel like myself again."
              author="Sarah M."
              location="Lagos, Nigeria"
              rating={5}
            />
            <TestimonialCard
              quote="The convenience of online therapy made it possible for me to finally get help. My therapist is professional, compassionate, and has helped me manage my anxiety."
              author="Tunde A."
              location="Abuja, Nigeria"
              rating={5}
            />
            <TestimonialCard
              quote="As someone dealing with trauma, finding the right therapist was crucial. RecenterHub matched me with a specialist who has been instrumental in my healing journey."
              author="Amaka N."
              location="Port Harcourt, Nigeria"
              rating={5}
            />
          </div>
        </div>
      </section>

      {/* Insurance & Pricing */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Affordable Care Options
              </h2>
              <p className="text-lg text-gray-600 mb-6">
                We believe mental healthcare should be accessible to everyone. We accept most major 
                insurance plans and offer flexible payment options.
              </p>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 mb-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  What's Covered
                </h3>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>Individual therapy sessions (video or text)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>Group therapy and support groups</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>Psychiatric consultations and medication management</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>24/7 crisis support and emergency resources</span>
                  </li>
                </ul>
              </div>
              <button className="text-emerald-600 font-semibold flex items-center gap-2 hover:gap-3 transition-all">
                Check if your insurance is covered
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Membership Options</h3>
              <div className="space-y-6">
                <PricingOption
                  name="Basic"
                  price="₦20,000"
                  period="per session"
                  features={["Individual therapy", "Secure messaging", "Resource library"]}
                />
                <PricingOption
                  name="Premium"
                  price="₦35,000"
                  period="per month"
                  features={["Unlimited messaging", "Weekly video sessions", "Crisis support", "Progress tracking"]}
                  featured
                />
                <PricingOption
                  name="Professional"
                  price="₦55,000"
                  period="per month"
                  features={["All Premium features", "Psychiatric care", "Priority booking", "Family sessions"]}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Support Banner */}
      <section className="bg-rose-600 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-white">
              <h3 className="text-2xl font-bold mb-2">In Crisis? We're Here to Help</h3>
              <p className="text-rose-100">
                If you're experiencing a mental health emergency, immediate help is available 24/7
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="tel:+2348142503778"
                className="px-6 py-4 bg-white text-rose-600 font-bold rounded-lg hover:bg-rose-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Phone className="w-5 h-5" />
                08142503778
              </a>
              <a
                href="tel:+2348027150529"
                className="px-6 py-4 bg-rose-700 text-white font-bold rounded-lg hover:bg-rose-800 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Phone className="w-5 h-5" />
                08027150529
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-emerald-50 to-purple-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Ready to Take the First Step?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Start your mental health journey today with a free assessment
          </p>
          <button
            onClick={onGetStarted}
            className="px-10 py-5 bg-emerald-600 text-white text-lg font-bold rounded-lg hover:bg-emerald-700 transition-colors inline-flex items-center gap-2 shadow-lg"
          >
            Get Started Now
            <ArrowRight className="w-6 h-6" />
          </button>
          <p className="mt-6 text-sm text-gray-600">
            No credit card required • Free initial assessment • 100% confidential
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">
            {/* Brand */}
            <div className="lg:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="text-xl font-bold text-white">RecenterHub</span>
                  <p className="text-xs text-gray-400">Professional Mental Health Care</p>
                </div>
              </div>
              <p className="text-gray-400 mb-6 leading-relaxed">
                Connecting people across Nigeria with licensed mental health professionals.
                Professional, confidential, and accessible mental healthcare for Nigerians.
              </p>
              <div className="space-y-2 mb-6 text-sm">
                <p className="text-white font-semibold">Reach out to us</p>
                <a
                  href="mailto:recenterhub@gmail.com"
                  className="flex items-center gap-2 text-gray-400 hover:text-emerald-400 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  recenterhub@gmail.com
                </a>
                <a
                  href="mailto:info@recenterhub.com"
                  className="flex items-center gap-2 text-gray-400 hover:text-emerald-400 transition-colors"
                >
                  <Mail className="w-4 h-4" />
                  info@recenterhub.com
                </a>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-500" />
                  <span>HIPAA Compliant</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span>SSL Secured</span>
                </div>
              </div>
            </div>

            {/* Services */}
            <div>
              <h4 className="text-white font-semibold mb-4">Services</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Online Therapy</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Text Counseling</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Group Therapy</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Psychiatric Care</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Crisis Support</a></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">About Us</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">For Professionals</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Careers</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Blog</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Contact</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">HIPAA Compliance</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Accessibility</a></li>
                <li><a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">Insurance</a></li>
              </ul>
            </div>
          </div>

          {/* Service Area */}
          <div className="border-t border-gray-800 pt-8 mb-8">
            <h4 className="text-white font-semibold mb-2 text-center text-sm">Available Across Nigeria</h4>
            <p className="text-center text-sm text-gray-400">
              Supporting people in all 36 states and the Federal Capital Territory.
            </p>
          </div>

          {/* Legal Disclaimer */}
          <div className="border-t border-gray-800 pt-8 mb-8">
            <div className="bg-amber-900/30 border border-amber-700/50 rounded-lg p-6">
              <h4 className="text-amber-400 font-bold mb-3 text-sm">Legal Disclaimer</h4>
              <p className="text-xs text-gray-300 leading-relaxed">
                RecenterHub provides mental health screening tools, educational resources, and access to licensed professionals. 
                The assessments on this platform are not intended to diagnose medical conditions. Professional consultations do 
                not replace emergency medical care. Users experiencing a mental health crisis should contact local emergency 
                services immediately.
              </p>
            </div>
          </div>

          {/* Bottom */}
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p className="text-gray-400">
              &copy; 2026 RecenterHub. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-gray-400">
              <a href="#" className="hover:text-emerald-400 transition-colors">Twitter</a>
              <a href="#" className="hover:text-emerald-400 transition-colors">LinkedIn</a>
              <a href="#" className="hover:text-emerald-400 transition-colors">Facebook</a>
              <a href="#" className="hover:text-emerald-400 transition-colors">Instagram</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Component Functions
function ServiceCard({ icon, title, description, color }: { icon: React.ReactNode; title: string; description: string; color: 'emerald' | 'purple' | 'rose' }) {
  const colorClasses = {
    emerald: 'bg-emerald-100 text-emerald-700',
    purple: 'bg-purple-100 text-purple-700',
    rose: 'bg-rose-100 text-rose-700'
  };

  return (
    <div className="bg-white rounded-xl p-8 border border-gray-200 hover:border-emerald-300 hover:shadow-lg transition-all">
      <div className={`w-14 h-14 ${colorClasses[color]} rounded-lg flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description, image }: { number: string; title: string; description: string; image: string }) {
  return (
    <div className="text-center">
      <div className="relative mb-6">
        <div className="aspect-square rounded-2xl overflow-hidden border-4 border-emerald-100">
          <ImageWithFallback
            src={image}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute -top-4 -right-4 w-12 h-12 bg-emerald-600 text-white rounded-full flex items-center justify-center text-2xl font-bold shadow-lg">
          {number}
        </div>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}

function TherapistCard({ name, specialty, experience, rating }: { name: string; specialty: string; experience: string; rating: string }) {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all">
      <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center mb-4 mx-auto">
        <span className="text-2xl font-bold text-emerald-700">{name.split(' ').map(n => n[0]).join('')}</span>
      </div>
      <h4 className="font-bold text-gray-900 text-center mb-2">{name}</h4>
      <p className="text-sm text-gray-600 text-center mb-2">{specialty}</p>
      <p className="text-xs text-gray-500 text-center mb-3">{experience} experience</p>
      <div className="flex items-center justify-center gap-1">
        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        <span className="text-sm font-semibold text-gray-900">{rating}</span>
      </div>
    </div>
  );
}

function ConditionCard({ title }: { title: string }) {
  return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 hover:border-emerald-300 hover:shadow-md transition-all text-center">
      <p className="text-gray-900 font-medium">{title}</p>
    </div>
  );
}

function TestimonialCard({ quote, author, location, rating }: { quote: string; author: string; location: string; rating: number }) {
  return (
    <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm hover:shadow-md transition-all">
      <div className="flex mb-4">
        {[...Array(rating)].map((_, i) => (
          <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
        ))}
      </div>
      <p className="text-gray-700 mb-6 leading-relaxed italic">"{quote}"</p>
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full flex items-center justify-center">
          <span className="text-emerald-700 font-bold text-lg">{author[0]}</span>
        </div>
        <div>
          <p className="font-semibold text-gray-900">{author}</p>
          <p className="text-sm text-gray-500">{location}</p>
        </div>
      </div>
    </div>
  );
}

function BenefitItem({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-3">
      <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
      <span className="text-gray-700">{text}</span>
    </li>
  );
}

function PricingOption({ name, price, period, features, featured }: { name: string; price: string; period: string; features: string[]; featured?: boolean }) {
  return (
    <div className={`rounded-xl p-6 ${featured ? 'bg-emerald-50 border-2 border-emerald-500' : 'bg-gray-50 border border-gray-200'}`}>
      {featured && (
        <div className="inline-block bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-2">
          MOST POPULAR
        </div>
      )}
      <h4 className="font-bold text-gray-900 mb-2">{name}</h4>
      <div className="mb-4">
        <span className="text-3xl font-bold text-gray-900">{price}</span>
        <span className="text-gray-600"> {period}</span>
      </div>
      <ul className="space-y-2">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
