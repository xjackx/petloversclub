import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Heart, 
  Users, 
  Target, 
  Award, 
  Globe, 
  PawPrint,
  CheckCircle,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function About() {
  const stats = [
    { number: "10,000+", label: "Registered Members" },
    { number: "500+", label: "Pets Reunited" },
    { number: "1,200+", label: "Registered Pets" },
    { number: "50+", label: "Events Hosted" },
  ];

  const values = [
    {
      icon: Heart,
      title: "Compassion",
      description: "We believe every pet deserves love, care, and a safe home. Our community is built on genuine compassion for animals."
    },
    {
      icon: Users,
      title: "Community",
      description: "Together we're stronger. Our network of pet lovers works collaboratively to help pets in need."
    },
    {
      icon: Target,
      title: "Dedication",
      description: "We're committed to reuniting lost pets with their families and promoting responsible pet ownership."
    },
    {
      icon: Award,
      title: "Excellence",
      description: "We strive for excellence in everything we do, from our platform to our community events."
    }
  ];

  const services = [
    "Pet registration and database management",
    "Missing pet alerts and search coordination",
    "Spotted pet reporting system",
    "Community events and adoption days",
    "Pet care resources and education",
    "24/7 online support platform"
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50" />
        <div className="absolute top-20 right-20 w-64 h-64 bg-amber-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-rose-200/40 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg shadow-amber-100/50 mb-6">
              <PawPrint className="w-5 h-5 text-amber-500" />
              <span className="text-sm font-medium text-gray-700">Our Story</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              About
              <span className="block bg-gradient-to-r from-amber-500 to-rose-500 bg-clip-text text-transparent">
                Pet Lovers Club
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 leading-relaxed">
              Founded with a simple mission: to create a caring community where every pet is valued, protected, and loved.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <p className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-amber-500 to-rose-500 bg-clip-text text-transparent">
                  {stat.number}
                </p>
                <p className="text-gray-600 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                Pet Lovers Club was founded in 2020 by a group of passionate animal advocates who witnessed the heartbreak of lost pets and the challenges pet owners face. We created this platform to bridge the gap between lost pets and their families.
              </p>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Today, we've grown into a thriving community of over 10,000 members, successfully reuniting hundreds of pets with their families and hosting regular events to promote animal welfare.
              </p>
              <div className="space-y-4">
                {services.map((service, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    <span className="text-gray-700">{service}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl shadow-amber-200/30">
                <img 
                  src="https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600&h=600&fit=crop"
                  alt="Pet lovers community"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-amber-400 to-rose-400 flex items-center justify-center">
                    <Globe className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-2xl text-gray-900">5 Years</p>
                    <p className="text-gray-500">of making a difference</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Our Core Values</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              These principles guide everything we do at Pet Lovers Club.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="border-0 shadow-lg shadow-gray-100 hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${
                    index === 0 ? 'from-rose-400 to-pink-400' :
                    index === 1 ? 'from-amber-400 to-orange-400' :
                    index === 2 ? 'from-purple-400 to-indigo-400' :
                    'from-emerald-400 to-teal-400'
                  } flex items-center justify-center mb-5`}>
                    <value.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-xl text-gray-900 mb-3">{value.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Image Section */}
      <section className="py-20 bg-gradient-to-br from-amber-50 to-rose-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Our Community in Action</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              See how our dedicated volunteers and community members work together to help pets in need.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg">
              <img src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=400&h=400&fit=crop" alt="Dogs playing" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg">
              <img src="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop" alt="Cat portrait" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg">
              <img src="https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=400&h=400&fit=crop" alt="Hamster" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="aspect-square rounded-2xl overflow-hidden shadow-lg">
              <img src="https://images.unsplash.com/photo-1535930891776-0c2dfb7fda1a?w=400&h=400&fit=crop" alt="Dog portrait" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-amber-500 to-rose-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-lg text-white/90 mb-8">
            Join our community of pet lovers and help us create a world where no pet is lost forever.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={createPageUrl("Signup")}>
              <Button size="lg" className="w-full sm:w-auto bg-white text-amber-600 hover:bg-gray-100 shadow-xl px-8">
                Join the Club
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to={createPageUrl("Contact")}>
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-white text-amber-600 bg-white hover:bg-gray-100 px-8">
                Get in Touch
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}