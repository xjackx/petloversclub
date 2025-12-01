import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Eye, 
  Plus, 
  MapPin, 
  Calendar,
  Clock,
  Filter,
  PawPrint,
  Phone,
  Mail,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import PetPhotoUpload from "@/components/pets/PetPhotoUpload";
import LocationPicker from "@/components/map/LocationPicker";

const speciesOptions = [
  { value: "dog", label: "Dog" },
  { value: "cat", label: "Cat" },
  { value: "bird", label: "Bird" },
  { value: "rabbit", label: "Rabbit" },
  { value: "hamster", label: "Hamster" },
  { value: "other", label: "Other" },
];

const initialFormData = {
  species: "",
  description: "",
  color: "",
  photo_url: "",
  spotted_date: "",
  spotted_time: "",
  location: "",
  location_lat: null,
  location_lng: null,
  spotter_name: "",
  spotter_email: "",
  spotter_phone: "",
  additional_notes: ""
};

export default function SpottedPets() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedSpotting, setSelectedSpotting] = useState(null);
  const [filterSpecies, setFilterSpecies] = useState("all");
  const [formData, setFormData] = useState(initialFormData);
  const queryClient = useQueryClient();

  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const userData = await base44.auth.me();
        setUser(userData);
      }
    };
    checkAuth();
  }, []);

  const { data: spottedPets = [], isLoading } = useQuery({
    queryKey: ['spotted-pets'],
    queryFn: () => base44.entities.SpottedPet.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.SpottedPet.create({ ...data, status: 'active' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spotted-pets'] });
      setShowForm(false);
      setFormData(initialFormData);
      toast.success("Sighting reported successfully! Thank you!");
    }
  });

  const resolveMutation = useMutation({
    mutationFn: (id) => base44.entities.SpottedPet.update(id, { status: 'resolved' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spotted-pets'] });
      setSelectedSpotting(null);
      toast.success("Sighting marked as resolved!");
    }
  });

  const reactivateMutation = useMutation({
    mutationFn: (id) => base44.entities.SpottedPet.update(id, { status: 'active' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['spotted-pets'] });
      setSelectedSpotting(null);
      toast.success("Sighting marked as active again!");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleLocationChange = (locationData) => {
    setFormData(prev => ({
      ...prev,
      location: locationData.location,
      location_lat: locationData.lat,
      location_lng: locationData.lng
    }));
  };

  const filteredSpottings = spottedPets.filter(spotting => {
    return filterSpecies === "all" || spotting.species === filterSpecies;
  });

  const activeSpottings = filteredSpottings.filter(s => s.status === 'active');
  const resolvedSpottings = filteredSpottings.filter(s => s.status === 'resolved');

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg shadow-purple-100/50 mb-6">
            <Eye className="w-5 h-5 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">Spotted Pets</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Pet <span className="bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">Sightings</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Spotted a lost pet? Report the sighting to help reunite them with their family. Every sighting counts!
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg shadow-gray-100 p-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <Select value={filterSpecies} onValueChange={setFilterSpecies}>
              <SelectTrigger className="w-full sm:w-48 h-12">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by species" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Species</SelectItem>
                {speciesOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={() => {
                setFormData({
                  ...initialFormData,
                  spotter_name: user?.full_name || "",
                  spotter_email: user?.email || "",
                  spotted_date: new Date().toISOString().split('T')[0]
                });
                setShowForm(true);
              }}
              className="h-12 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Report a Sighting
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="border-0 shadow-lg shadow-purple-100/50 bg-gradient-to-br from-purple-50 to-white">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-400 to-indigo-400 flex items-center justify-center">
                <Eye className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{activeSpottings.length}</p>
                <p className="text-gray-600">Active Sightings</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg shadow-emerald-100/50 bg-gradient-to-br from-emerald-50 to-white">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-400 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{resolvedSpottings.length}</p>
                <p className="text-gray-600">Resolved</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sightings Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Eye className="w-6 h-6 text-purple-500" />
            Recent Sightings ({activeSpottings.length})
          </h2>
          
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <CardContent className="p-4">
                    <div className="h-6 bg-gray-200 rounded w-2/3 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : activeSpottings.length === 0 ? (
            <Card className="border-2 border-dashed border-gray-200 bg-gray-50/50">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center mx-auto mb-6">
                  <Eye className="w-10 h-10 text-purple-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Recent Sightings</h3>
                <p className="text-gray-600 mb-6">Spotted a lost pet? Be the first to report!</p>
                <Button 
                  onClick={() => {
                    setFormData({
                      ...initialFormData,
                      spotter_name: user?.full_name || "",
                      spotter_email: user?.email || "",
                      spotted_date: new Date().toISOString().split('T')[0]
                    });
                    setShowForm(true);
                  }}
                  className="bg-gradient-to-r from-purple-500 to-indigo-500"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Report a Sighting
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {activeSpottings.map((spotting) => (
                <Card 
                  key={spotting.id} 
                  className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group hover:-translate-y-1"
                  onClick={() => setSelectedSpotting(spotting)}
                >
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-purple-100 to-indigo-100">
                    {spotting.photo_url ? (
                      <img 
                        src={spotting.photo_url} 
                        alt="Spotted pet"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PawPrint className="w-24 h-24 text-purple-300" />
                      </div>
                    )}
                    <Badge className="absolute top-3 left-3 bg-purple-500 text-white border-0 capitalize">
                      {spotting.species}
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <p className="font-medium text-gray-900 capitalize mb-1">
                      {spotting.color ? `${spotting.color} ` : ''}{spotting.species}
                    </p>
                    {spotting.location && (
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <MapPin className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                        <span className="truncate">{spotting.location}</span>
                      </div>
                    )}
                    {spotting.spotted_date && (
                      <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-600">
                        <Calendar className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                        <span>{format(new Date(spotting.spotted_date), 'MMM d, yyyy')}</span>
                        {spotting.spotted_time && <span>at {spotting.spotted_time}</span>}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Resolved Sightings */}
        {resolvedSpottings.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
              Resolved Sightings ({resolvedSpottings.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {resolvedSpottings.slice(0, 4).map((spotting) => (
                <Card 
                  key={spotting.id} 
                  className="overflow-hidden border-0 shadow-lg opacity-75 cursor-pointer"
                  onClick={() => setSelectedSpotting(spotting)}
                >
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-emerald-100 to-teal-100">
                    {spotting.photo_url ? (
                      <img 
                        src={spotting.photo_url} 
                        alt="Spotted pet"
                        className="w-full h-full object-cover grayscale-[30%]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PawPrint className="w-24 h-24 text-emerald-300" />
                      </div>
                    )}
                    <Badge className="absolute top-3 left-3 bg-emerald-500 text-white border-0">
                      Resolved ✓
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <p className="font-medium text-gray-900 capitalize">{spotting.species}</p>
                    <p className="text-sm text-gray-500">{spotting.location}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Report Sighting Form */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">Report a Pet Sighting</DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-6 mt-4">
              <div className="max-w-xs mx-auto">
                <PetPhotoUpload
                  value={formData.photo_url}
                  onChange={(url) => setFormData({ ...formData, photo_url: url })}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Species *</Label>
                  <Select value={formData.species} onValueChange={(v) => setFormData({ ...formData, species: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select species" />
                    </SelectTrigger>
                    <SelectContent>
                      {speciesOptions.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Color/Markings</Label>
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="Orange tabby"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date Spotted *</Label>
                  <Input
                    type="date"
                    value={formData.spotted_date}
                    onChange={(e) => setFormData({ ...formData, spotted_date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Time Spotted</Label>
                  <Input
                    type="time"
                    value={formData.spotted_time}
                    onChange={(e) => setFormData({ ...formData, spotted_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Location *</Label>
                <LocationPicker
                  lat={formData.location_lat}
                  lng={formData.location_lng}
                  location={formData.location}
                  onLocationChange={handleLocationChange}
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the pet - size, behavior, any collar or tags..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Additional Notes</Label>
                <Textarea
                  value={formData.additional_notes}
                  onChange={(e) => setFormData({ ...formData, additional_notes: e.target.value })}
                  placeholder="Was the pet friendly? Scared? Any other observations..."
                  rows={2}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Your Name</Label>
                  <Input
                    value={formData.spotter_name}
                    onChange={(e) => setFormData({ ...formData, spotter_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Your Phone (optional)</Label>
                  <Input
                    type="tel"
                    value={formData.spotter_phone}
                    onChange={(e) => setFormData({ ...formData, spotter_phone: e.target.value })}
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg"
                className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Submitting..." : "Submit Sighting"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Sighting Detail Dialog */}
        <Dialog open={!!selectedSpotting} onOpenChange={() => setSelectedSpotting(null)}>
          <DialogContent className="max-w-2xl">
            {selectedSpotting && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center gap-2 capitalize">
                    {selectedSpotting.color} {selectedSpotting.species} Sighting
                    <Badge className={selectedSpotting.status === 'resolved' ? 'bg-emerald-500' : 'bg-purple-500'}>
                      {selectedSpotting.status === 'resolved' ? 'Resolved ✓' : 'Active'}
                    </Badge>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                  {selectedSpotting.photo_url && (
                    <div className="aspect-video rounded-xl overflow-hidden">
                      <img 
                        src={selectedSpotting.photo_url} 
                        alt="Spotted pet"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Species</p>
                      <p className="font-medium capitalize">{selectedSpotting.species}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Color</p>
                      <p className="font-medium">{selectedSpotting.color || 'Not specified'}</p>
                    </div>
                  </div>

                  {selectedSpotting.description && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Description</p>
                      <p className="text-gray-700">{selectedSpotting.description}</p>
                    </div>
                  )}

                  <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-purple-500" />
                      <span>{selectedSpotting.location}</span>
                    </div>
                    {selectedSpotting.spotted_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-purple-500" />
                        <span>Spotted: {format(new Date(selectedSpotting.spotted_date), 'MMMM d, yyyy')}</span>
                      </div>
                    )}
                    {selectedSpotting.spotted_time && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-purple-500" />
                        <span>Time: {selectedSpotting.spotted_time}</span>
                      </div>
                    )}
                    {selectedSpotting.spotter_phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-5 h-5 text-purple-500" />
                        <a href={`tel:${selectedSpotting.spotter_phone}`} className="text-purple-600 hover:underline">
                          {selectedSpotting.spotter_phone}
                        </a>
                      </div>
                    )}
                  </div>

                  {selectedSpotting.additional_notes && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Additional Notes</p>
                      <p className="text-gray-700">{selectedSpotting.additional_notes}</p>
                    </div>
                  )}

                  {user && selectedSpotting.created_by === user.email && (
                    selectedSpotting.status === 'active' ? (
                      <Button
                        onClick={() => resolveMutation.mutate(selectedSpotting.id)}
                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                        disabled={resolveMutation.isPending}
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Mark as Resolved
                      </Button>
                    ) : (
                      <Button
                        onClick={() => reactivateMutation.mutate(selectedSpotting.id)}
                        className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600"
                        disabled={reactivateMutation.isPending}
                      >
                        <Eye className="w-5 h-5 mr-2" />
                        Mark as Active
                      </Button>
                    )
                  )}
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}