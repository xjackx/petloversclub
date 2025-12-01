import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { 
  Heart, 
  PawPrint, 
  Search, 
  Eye, 
  Calendar, 
  ArrowRight,
  MapPin,
  Clock,
  ChevronRight,
  MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";

export default function Home() {
  const { data: missingPets = [] } = useQuery({
    queryKey: ['missing-pets-home'],
    queryFn: () => base44.entities.MissingPet.filter({ status: 'missing' }, '-created_date', 4),
  });

  const { data: events = [] } = useQuery({
    queryKey: ['events-home'],
    queryFn: () => base44.entities.Event.filter({ is_published: true }, 'date', 3),
  });

  const features = [
    {
      icon: PawPrint,
      title: "Register Your Pet",
      description: "Keep your pet's information safe and accessible. Register them with our database.",
      href: createPageUrl("RegisterPet"),
      color: "from-amber-400 to-orange-400"
    },
    {
      icon: Search,
      title: "Report Missing Pet",
      description: "Lost your furry friend? Report them missing and let our community help you search.",
      href: createPageUrl("MissingPets"),
      color: "from-rose-400 to-pink-400"
    },
    {
      icon: Eye,
      title: "Spotted a Pet?",
      description: "Seen a lost pet in your neighborhood? Report the sighting to help reunite families.",
      href: createPageUrl("SpottedPets"),
      color: "from-purple-400 to-indigo-400"
    },
    {
      icon: Calendar,
      title: "Community Events",
      description: "Join our pet-friendly events, adoption days, and community meetups.",
      href: createPageUrl("Events"),
      color: "from-emerald-400 to-teal-400"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Floating WhatsApp Button */}
      <a 
        href="https://wa.me/966599073029" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-[#25D366] hover:bg-[#20bd5a] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
      >
        <MessageCircle className="w-7 h-7 text-white" />
      </a>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-100/50 via-rose-50/50 to-purple-100/50" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-amber-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="text-center lg:text-left">
              <Badge className="bg-amber-100 text-amber-700 border-amber-200 mb-6 px-4 py-1.5">
                <Heart className="w-3.5 h-3.5 mr-1.5" fill="currentColor" />
                Trusted by 10,000+ Pet Families
              </Badge>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Every Pet Deserves
                <span className="block bg-gradient-to-r from-amber-500 via-rose-500 to-purple-500 bg-clip-text text-transparent">
                  a Loving Home
                </span>
              </h1>
              
              <p className="text-lg text-gray-600 mb-8 max-w-lg mx-auto lg:mx-0">
                Join our community of pet lovers dedicated to reuniting lost pets with their families and promoting responsible pet care.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to={createPageUrl("RegisterPet")}>
                  <Button size="lg" className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white shadow-xl shadow-amber-200/50 px-8">
                    <PawPrint className="w-5 h-5 mr-2" />
                    Register Your Pet
                  </Button>
                </Link>
                <Link to={createPageUrl("MissingPets")}>
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-gray-200 hover:border-rose-300 hover:bg-rose-50 px-8">
                    <Search className="w-5 h-5 mr-2" />
                    Report Missing Pet
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative hidden lg:block">
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-rose-400 rounded-3xl rotate-6 opacity-20" />
                <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-rose-400 rounded-3xl -rotate-6 opacity-20" />
                <img 
                  src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=600&fit=crop"
                  alt="Happy dog"
                  className="relative w-full h-full object-cover rounded-3xl shadow-2xl"
                />
                <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-400 flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" fill="white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">500+</p>
                    <p className="text-sm text-gray-500">Pets Reunited</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How We Help
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Our platform provides everything you need to keep your pets safe and connected with our caring community.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Link key={index} to={feature.href}>
                <Card className="group h-full border-0 shadow-lg shadow-gray-100 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{feature.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                    <div className="mt-4 flex items-center text-amber-600 font-medium text-sm group-hover:gap-2 transition-all">
                      Learn More <ChevronRight className="w-4 h-4 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Missing Pets Section */}
      {missingPets.length > 0 && (
        <section className="py-20 bg-gradient-to-br from-rose-50 to-amber-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Help Find These Pets</h2>
                <p className="text-gray-600">These beloved pets are currently missing. Can you help?</p>
              </div>
              <Link to={createPageUrl("MissingPets")}>
                <Button variant="outline" className="border-rose-200 hover:bg-rose-100 text-rose-600">
                  View All Missing Pets
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {missingPets.map((pet) => (
                <Card key={pet.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300 group">
                  <div className="relative aspect-square overflow-hidden">
                    {pet.photo_url ? (
                      <img 
                        src={pet.photo_url} 
                        alt={pet.pet_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-rose-100 to-amber-100 flex items-center justify-center">
                        <PawPrint className="w-16 h-16 text-rose-300" />
                      </div>
                    )}
                    <Badge className="absolute top-3 left-3 bg-rose-500 text-white border-0">
                      Missing
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900">{pet.pet_name}</h3>
                    <p className="text-sm text-gray-500 capitalize">{pet.species} • {pet.breed || 'Unknown breed'}</p>
                    {pet.last_seen_location && (
                      <div className="flex items-center gap-1.5 mt-2 text-sm text-gray-600">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        <span className="truncate">{pet.last_seen_location}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Events Section */}
      {events.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-12 gap-4">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Upcoming Events</h2>
                <p className="text-gray-600">Join our community events and make a difference.</p>
              </div>
              <Link to={createPageUrl("Events")}>
                <Button variant="outline" className="border-amber-200 hover:bg-amber-50 text-amber-600">
                  View All Events
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {events.map((event) => (
                <Card key={event.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow duration-300">
                  {event.image_url && (
                    <div className="aspect-video overflow-hidden">
                      <img 
                        src={event.image_url} 
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardContent className="p-5">
                    <Badge variant="secondary" className="mb-3 bg-amber-100 text-amber-700 border-0 capitalize">
                      {event.event_type}
                    </Badge>
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{event.title}</h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-amber-500" />
                        {format(new Date(event.date), 'MMMM d, yyyy')}
                      </div>
                      {event.start_time && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-500" />
                          {event.start_time}{event.end_time && ` - ${event.end_time}`}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-amber-500" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-amber-500 via-rose-500 to-purple-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to Join Our Community?
          </h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
            Become part of a caring network dedicated to pet welfare. Together, we can make a difference in the lives of pets and their families.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={createPageUrl("Signup")}>
              <Button size="lg" className="w-full sm:w-auto bg-white text-amber-600 hover:bg-gray-100 shadow-xl px-8">
                Join Pet Lovers Club
              </Button>
            </Link>
            <Link to={createPageUrl("About")}>
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-2 border-white text-amber-600 bg-white hover:bg-gray-100 px-8">
                Learn More About Us
              </Button>
            </Link>
          </div>
          

        </div>
      </section>
    </div>
  );
}