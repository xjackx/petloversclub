import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Search, 
  Plus, 
  MapPin, 
  Phone, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  Filter,
  PawPrint,
  X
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
  { value: "fish", label: "Fish" },
  { value: "reptile", label: "Reptile" },
  { value: "other", label: "Other" },
];

const initialFormData = {
  pet_name: "",
  species: "",
  breed: "",
  color: "",
  age: "",
  gender: "",
  photo_url: "",
  description: "",
  last_seen_date: "",
  last_seen_location: "",
  last_seen_lat: null,
  last_seen_lng: null,
  owner_name: "",
  owner_email: "",
  owner_phone: "",
  reward: ""
};

export default function MissingPets() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedPet, setSelectedPet] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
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

  const { data: missingPets = [], isLoading } = useQuery({
    queryKey: ['missing-pets'],
    queryFn: () => base44.entities.MissingPet.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.MissingPet.create({ ...data, status: 'missing' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['missing-pets'] });
      setShowForm(false);
      setFormData(initialFormData);
      toast.success("Missing pet report submitted!");
    }
  });

  const markFoundMutation = useMutation({
    mutationFn: (id) => base44.entities.MissingPet.update(id, { 
      status: 'found', 
      found_date: new Date().toISOString().split('T')[0] 
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['missing-pets'] });
      setSelectedPet(null);
      toast.success("Pet marked as found! 🎉");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      ...formData,
      age: formData.age ? Number(formData.age) : null
    });
  };

  const handleLocationChange = (locationData) => {
    setFormData(prev => ({
      ...prev,
      last_seen_location: locationData.location,
      last_seen_lat: locationData.lat,
      last_seen_lng: locationData.lng
    }));
  };

  const filteredPets = missingPets.filter(pet => {
    const matchesSearch = pet.pet_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pet.breed?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         pet.last_seen_location?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecies = filterSpecies === "all" || pet.species === filterSpecies;
    return matchesSearch && matchesSpecies;
  });

  const activeMissing = filteredPets.filter(p => p.status === 'missing');
  const foundPets = filteredPets.filter(p => p.status === 'found');

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg shadow-rose-100/50 mb-6">
            <Search className="w-5 h-5 text-rose-500" />
            <span className="text-sm font-medium text-gray-700">Missing Pets</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Help Find <span className="bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">Missing Pets</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse missing pets in your area and help reunite them with their families. Every share counts!
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg shadow-gray-100 p-4 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, breed, or location..."
                className="pl-10 h-12"
              />
            </div>
            <Select value={filterSpecies} onValueChange={setFilterSpecies}>
              <SelectTrigger className="w-full md:w-48 h-12">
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
                if (!user) {
                  base44.auth.redirectToLogin();
                  return;
                }
                setFormData({
                  ...initialFormData,
                  owner_name: user?.full_name || "",
                  owner_email: user?.email || ""
                });
                setShowForm(true);
              }}
              className="h-12 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Report Missing Pet
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card className="border-0 shadow-lg shadow-rose-100/50 bg-gradient-to-br from-rose-50 to-white">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-rose-400 to-pink-400 flex items-center justify-center">
                <AlertTriangle className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{activeMissing.length}</p>
                <p className="text-gray-600">Currently Missing</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg shadow-emerald-100/50 bg-gradient-to-br from-emerald-50 to-white">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-400 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{foundPets.length}</p>
                <p className="text-gray-600">Reunited</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Missing Pets Grid */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-rose-500" />
            Currently Missing ({activeMissing.length})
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
          ) : activeMissing.length === 0 ? (
            <Card className="border-2 border-dashed border-gray-200 bg-gray-50/50">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-emerald-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Missing Pets</h3>
                <p className="text-gray-600">Great news! No pets are currently reported missing in this area.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {activeMissing.map((pet) => (
                <Card 
                  key={pet.id} 
                  className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group hover:-translate-y-1"
                  onClick={() => setSelectedPet(pet)}
                >
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-rose-100 to-pink-100">
                    {pet.photo_url ? (
                      <img 
                        src={pet.photo_url} 
                        alt={pet.pet_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PawPrint className="w-24 h-24 text-rose-300" />
                      </div>
                    )}
                    <Badge className="absolute top-3 left-3 bg-rose-500 text-white border-0">
                      Missing
                    </Badge>
                    {pet.reward && (
                      <Badge className="absolute top-3 right-3 bg-amber-500 text-white border-0">
                        Reward: {pet.reward}
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900">{pet.pet_name}</h3>
                    <p className="text-sm text-gray-500 capitalize">{pet.species} • {pet.breed || 'Unknown breed'}</p>
                    {pet.last_seen_location && (
                      <div className="flex items-center gap-1.5 mt-2 text-sm text-gray-600">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                        <span className="truncate">{pet.last_seen_location}</span>
                      </div>
                    )}
                    {pet.last_seen_date && (
                      <div className="flex items-center gap-1.5 mt-1 text-sm text-gray-600">
                        <Calendar className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                        <span>Missing since {format(new Date(pet.last_seen_date), 'MMM d, yyyy')}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Found Pets */}
        {foundPets.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-emerald-500" />
              Reunited Pets ({foundPets.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {foundPets.map((pet) => (
                <Card 
                  key={pet.id} 
                  className="overflow-hidden border-0 shadow-lg opacity-75 hover:opacity-100 transition-opacity cursor-pointer"
                  onClick={() => setSelectedPet(pet)}
                >
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-emerald-100 to-teal-100">
                    {pet.photo_url ? (
                      <img 
                        src={pet.photo_url} 
                        alt={pet.pet_name}
                        className="w-full h-full object-cover grayscale-[30%]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <PawPrint className="w-24 h-24 text-emerald-300" />
                      </div>
                    )}
                    <Badge className="absolute top-3 left-3 bg-emerald-500 text-white border-0">
                      Found ✓
                    </Badge>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-lg text-gray-900">{pet.pet_name}</h3>
                    <p className="text-sm text-gray-500 capitalize">{pet.species} • {pet.breed || 'Unknown breed'}</p>
                    {pet.found_date && (
                      <p className="text-sm text-emerald-600 mt-2">
                        Reunited on {format(new Date(pet.found_date), 'MMM d, yyyy')}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Report Missing Pet Form */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">Report Missing Pet</DialogTitle>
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
                  <Label>Pet Name *</Label>
                  <Input
                    value={formData.pet_name}
                    onChange={(e) => setFormData({ ...formData, pet_name: e.target.value })}
                    required
                  />
                </div>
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
                  <Label>Breed</Label>
                  <Input
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Color/Markings</Label>
                  <Input
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Last Seen Date</Label>
                  <Input
                    type="date"
                    value={formData.last_seen_date}
                    onChange={(e) => setFormData({ ...formData, last_seen_date: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Reward (optional)</Label>
                  <Input
                    value={formData.reward}
                    onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                    placeholder="$100"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Last Seen Location *</Label>
                <LocationPicker
                  lat={formData.last_seen_lat}
                  lng={formData.last_seen_lng}
                  location={formData.last_seen_location}
                  onLocationChange={handleLocationChange}
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Any distinguishing features or additional details..."
                  rows={3}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Owner Name *</Label>
                  <Input
                    value={formData.owner_name}
                    onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Phone *</Label>
                  <Input
                    type="tel"
                    value={formData.owner_phone}
                    onChange={(e) => setFormData({ ...formData, owner_phone: e.target.value })}
                    required
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg"
                className="w-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? "Submitting..." : "Submit Report"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Pet Detail Dialog */}
        <Dialog open={!!selectedPet} onOpenChange={() => setSelectedPet(null)}>
          <DialogContent className="max-w-2xl">
            {selectedPet && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-2xl flex items-center gap-2">
                    {selectedPet.pet_name}
                    <Badge className={selectedPet.status === 'found' ? 'bg-emerald-500' : 'bg-rose-500'}>
                      {selectedPet.status === 'found' ? 'Found ✓' : 'Missing'}
                    </Badge>
                  </DialogTitle>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                  {selectedPet.photo_url && (
                    <div className="max-h-64 rounded-xl overflow-hidden">
                      <img 
                        src={selectedPet.photo_url} 
                        alt={selectedPet.pet_name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Species</p>
                      <p className="font-medium capitalize">{selectedPet.species}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Breed</p>
                      <p className="font-medium">{selectedPet.breed || 'Unknown'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Color</p>
                      <p className="font-medium">{selectedPet.color || 'Not specified'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Age</p>
                      <p className="font-medium">{selectedPet.age ? `${selectedPet.age} years` : 'Unknown'}</p>
                    </div>
                  </div>

                  {selectedPet.description && (
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Description</p>
                      <p className="text-gray-700">{selectedPet.description}</p>
                    </div>
                  )}

                  <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-rose-500" />
                      <span>{selectedPet.last_seen_location || 'Location not specified'}</span>
                    </div>
                    {selectedPet.last_seen_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-rose-500" />
                        <span>Last seen: {format(new Date(selectedPet.last_seen_date), 'MMMM d, yyyy')}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Phone className="w-5 h-5 text-rose-500" />
                      <a href={`tel:${selectedPet.owner_phone}`} className="text-rose-600 hover:underline">
                        {selectedPet.owner_phone}
                      </a>
                    </div>
                  </div>

                  {selectedPet.reward && (
                    <div className="bg-amber-50 rounded-xl p-4 text-center">
                      <p className="text-amber-700 font-semibold">Reward: {selectedPet.reward}</p>
                    </div>
                  )}

                  {selectedPet.status === 'missing' && user && selectedPet.created_by === user.email && (
                    <Button
                      onClick={() => markFoundMutation.mutate(selectedPet.id)}
                      className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                      disabled={markFoundMutation.isPending}
                    >
                      <CheckCircle className="w-5 h-5 mr-2" />
                      Mark as Found
                    </Button>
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