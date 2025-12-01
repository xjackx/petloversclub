import React, { useState } from "react";
import { 
  BookOpen, 
  Dog, 
  Cat,
  Heart,
  Utensils,
  Shield,
  Activity,
  Stethoscope,
  Home,
  Sparkles,
  ChevronDown,
  ChevronUp,
  PawPrint
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const careCategories = {
  dogs: {
    icon: Dog,
    color: "from-amber-400 to-orange-400",
    bgColor: "bg-amber-50",
    sections: [
      {
        title: "Nutrition & Diet",
        icon: Utensils,
        tips: [
          "Feed high-quality dog food appropriate for your dog's age, size, and activity level",
          "Adult dogs typically need two meals per day, while puppies may need 3-4 smaller meals",
          "Always provide fresh, clean water throughout the day",
          "Avoid feeding chocolate, grapes, onions, and xylitol - they're toxic to dogs",
          "Treats should make up no more than 10% of daily caloric intake"
        ]
      },
      {
        title: "Exercise & Activity",
        icon: Activity,
        tips: [
          "Most dogs need at least 30 minutes to 2 hours of exercise daily",
          "Mental stimulation through puzzle toys is as important as physical exercise",
          "Adjust exercise based on breed, age, and health conditions",
          "Swimming is excellent low-impact exercise for older dogs",
          "Always supervise playtime with other dogs"
        ]
      },
      {
        title: "Health & Wellness",
        icon: Stethoscope,
        tips: [
          "Schedule annual vet checkups for adult dogs, twice yearly for seniors",
          "Keep vaccinations up to date (rabies, distemper, parvovirus)",
          "Monthly flea, tick, and heartworm prevention is essential",
          "Brush teeth regularly to prevent dental disease",
          "Watch for changes in appetite, energy, or behavior"
        ]
      },
      {
        title: "Grooming",
        icon: Sparkles,
        tips: [
          "Brush your dog's coat regularly based on breed requirements",
          "Bathe dogs every 4-6 weeks unless they get dirty",
          "Trim nails every 3-4 weeks to prevent overgrowth",
          "Check and clean ears weekly to prevent infections",
          "Start grooming routines early to help dogs become comfortable"
        ]
      },
      {
        title: "Safety & Environment",
        icon: Shield,
        tips: [
          "Ensure your yard is securely fenced",
          "Microchip your dog and keep ID tags updated",
          "Store chemicals, medications, and toxic plants out of reach",
          "Provide a comfortable, quiet space for rest",
          "Never leave dogs in hot cars - temperatures rise rapidly"
        ]
      }
    ]
  },
  puppies: {
    icon: PawPrint,
    color: "from-rose-400 to-pink-400",
    bgColor: "bg-rose-50",
    sections: [
      {
        title: "Feeding Schedule",
        icon: Utensils,
        tips: [
          "Puppies 8-12 weeks need 4 meals per day",
          "Reduce to 3 meals at 3-6 months, then 2 meals after 6 months",
          "Choose puppy-specific food for proper growth and development",
          "Don't free-feed - scheduled meals help with house training",
          "Transition to adult food around 12 months (18 months for large breeds)"
        ]
      },
      {
        title: "Socialization",
        icon: Heart,
        tips: [
          "The critical socialization window is 3-14 weeks",
          "Expose puppies to various people, animals, sounds, and environments",
          "Enroll in puppy classes for supervised socialization",
          "Make all new experiences positive with treats and praise",
          "Continue socialization throughout the first year"
        ]
      },
      {
        title: "Training Basics",
        icon: Activity,
        tips: [
          "Start house training immediately using positive reinforcement",
          "Keep training sessions short (5-10 minutes) and fun",
          "Teach basic commands: sit, stay, come, down",
          "Use consistent commands and reward immediately",
          "Crate training helps with house training and provides security"
        ]
      },
      {
        title: "Vaccination Schedule",
        icon: Stethoscope,
        tips: [
          "First vaccinations start at 6-8 weeks of age",
          "Boosters needed every 3-4 weeks until 16 weeks old",
          "Core vaccines: distemper, parvovirus, adenovirus, rabies",
          "Limit exposure to unvaccinated dogs until fully vaccinated",
          "Discuss vaccine schedule with your veterinarian"
        ]
      }
    ]
  },
  cats: {
    icon: Cat,
    color: "from-purple-400 to-indigo-400",
    bgColor: "bg-purple-50",
    sections: [
      {
        title: "Nutrition & Diet",
        icon: Utensils,
        tips: [
          "Cats are obligate carnivores - meat should be the primary ingredient",
          "Provide fresh water daily; consider a water fountain to encourage drinking",
          "Adult cats typically eat 2 meals per day",
          "Wet food helps with hydration and urinary health",
          "Never feed onions, garlic, chocolate, or raw eggs"
        ]
      },
      {
        title: "Environmental Enrichment",
        icon: Home,
        tips: [
          "Provide vertical spaces like cat trees and shelves",
          "Offer a variety of toys and rotate them regularly",
          "Create hiding spots and cozy resting areas",
          "Place scratching posts near sleeping areas",
          "Consider puzzle feeders for mental stimulation"
        ]
      },
      {
        title: "Health & Wellness",
        icon: Stethoscope,
        tips: [
          "Annual vet visits are essential; twice yearly for seniors",
          "Keep vaccinations current (rabies, FVRCP)",
          "Indoor cats still need parasite prevention",
          "Monitor litter box habits for signs of health issues",
          "Watch for changes in eating, drinking, or behavior"
        ]
      },
      {
        title: "Grooming",
        icon: Sparkles,
        tips: [
          "Brush regularly to prevent hairballs and matting",
          "Trim nails every 2-3 weeks",
          "Most cats groom themselves; baths rarely needed",
          "Check ears weekly for debris or infection",
          "Brush teeth regularly to prevent dental disease"
        ]
      },
      {
        title: "Litter Box Care",
        icon: Shield,
        tips: [
          "Provide one litter box per cat plus one extra",
          "Scoop daily and change litter weekly",
          "Place boxes in quiet, accessible locations",
          "Use unscented, clumping litter preferred by most cats",
          "Box should be 1.5 times the length of your cat"
        ]
      }
    ]
  },
  kittens: {
    icon: Heart,
    color: "from-teal-400 to-emerald-400",
    bgColor: "bg-teal-50",
    sections: [
      {
        title: "Feeding Schedule",
        icon: Utensils,
        tips: [
          "Kittens under 4 weeks need bottle feeding with kitten formula",
          "4-8 weeks: gradually introduce wet kitten food",
          "Feed 3-4 meals daily until 6 months, then reduce to 2-3",
          "Always use kitten-specific food for proper nutrition",
          "Transition to adult food around 12 months"
        ]
      },
      {
        title: "Socialization",
        icon: Heart,
        tips: [
          "Handle kittens gently and frequently",
          "Expose to various sounds, people, and experiences",
          "Play with different types of toys",
          "Introduce grooming tools early",
          "Positive experiences during 2-7 weeks are crucial"
        ]
      },
      {
        title: "Training",
        icon: Activity,
        tips: [
          "Litter training usually comes naturally",
          "Use positive reinforcement for desired behaviors",
          "Redirect scratching to appropriate surfaces",
          "Teach boundaries with gentle consistency",
          "Never use physical punishment"
        ]
      },
      {
        title: "Health Essentials",
        icon: Stethoscope,
        tips: [
          "First vet visit within 48 hours of adoption",
          "Vaccinations start at 6-8 weeks",
          "Deworming typically needed multiple times",
          "Discuss spay/neuter timing with your vet",
          "Watch for signs of upper respiratory infections"
        ]
      }
    ]
  }
};

function AccordionItem({ title, icon: Icon, tips, isOpen, onToggle }) {
  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center">
            <Icon className="w-5 h-5 text-amber-600" />
          </div>
          <span className="font-semibold text-gray-900">{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isOpen && (
        <div className="px-4 pb-4">
          <ul className="space-y-3 pl-14">
            {tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2 text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 flex-shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default function PetCare() {
  const [activeTab, setActiveTab] = useState("dogs");
  const [openSections, setOpenSections] = useState({});

  const toggleSection = (category, sectionTitle) => {
    const key = `${category}-${sectionTitle}`;
    setOpenSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const category = careCategories[activeTab];
  const CategoryIcon = category.icon;

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg shadow-amber-100/50 mb-6">
            <BookOpen className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium text-gray-700">Pet Care Guide</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Caring for Your <span className="bg-gradient-to-r from-amber-500 to-rose-500 bg-clip-text text-transparent">Furry Friends</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Expert tips and advice for keeping your pets happy, healthy, and thriving. Select your pet type to get started.
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-transparent h-auto p-0 mb-8">
            {Object.entries(careCategories).map(([key, cat]) => {
              const Icon = cat.icon;
              return (
                <TabsTrigger
                  key={key}
                  value={key}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all data-[state=active]:border-amber-400 data-[state=active]:bg-white data-[state=active]:shadow-lg",
                    "border-gray-100 hover:border-amber-200",
                    cat.bgColor
                  )}
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-medium capitalize">{key}</span>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {Object.entries(careCategories).map(([key, cat]) => (
            <TabsContent key={key} value={key} className="mt-0">
              <Card className={cn("border-0 shadow-xl", cat.bgColor)}>
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center shadow-lg`}>
                      <CategoryIcon className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl capitalize">{key} Care Guide</CardTitle>
                      <p className="text-gray-600 mt-1">
                        Everything you need to know about caring for your {key === 'puppies' ? 'puppy' : key === 'kittens' ? 'kitten' : key.slice(0, -1)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {cat.sections.map((section) => (
                    <AccordionItem
                      key={section.title}
                      title={section.title}
                      icon={section.icon}
                      tips={section.tips}
                      isOpen={openSections[`${key}-${section.title}`]}
                      onToggle={() => toggleSection(key, section.title)}
                    />
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {/* Emergency Info */}
        <Card className="mt-8 border-0 shadow-xl bg-gradient-to-br from-rose-50 to-amber-50">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-400 to-red-400 flex items-center justify-center flex-shrink-0">
                <Stethoscope className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-gray-900 mb-1">Emergency Veterinary Care</h3>
                <p className="text-gray-600">
                  If your pet shows signs of distress, difficulty breathing, severe bleeding, or has ingested something toxic, 
                  contact your emergency vet immediately. Keep your vet's number saved in your phone.
                </p>
              </div>
              <Badge className="bg-rose-500 text-white border-0 px-4 py-2">
                Emergency: Call Vet
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}