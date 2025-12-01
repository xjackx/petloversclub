import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  PawPrint, 
  User, 
  Phone, 
  Mail, 
  MapPin,
  Save,
  CheckCircle,
  Dog,
  Cat,
  Bird,
  Rabbit,
  Fish,
  Plus,
  Edit,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import PetPhotoUpload from "@/components/pets/PetPhotoUpload";

const speciesIcons = {
  dog: Dog,
  cat: Cat,
  bird: Bird,
  rabbit: Rabbit,
  fish: Fish,
};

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
  name: "",
  species: "",
  breed: "",
  age: "",
  gender: "",
  color: "",
  photo_url: "",
  description: "",
  owner_name: "",
  owner_email: "",
  owner_phone: "",
  owner_address: "",
  is_neutered: false,
  is_vaccinated: false,
  is_microchipped: false
};

export default function RegisterPet() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPet, setEditingPet] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const queryClient = useQueryClient();

  useEffect(() => {
    const checkAuth = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const userData = await base44.auth.me();
        setUser(userData);
        setFormData(prev => ({
          ...prev,
          owner_name: userData.full_name || "",
          owner_email: userData.email || ""
        }));
      }
    };
    checkAuth();
  }, []);

  const { data: myPets = [], isLoading } = useQuery({
    queryKey: ['my-pets', user?.email],
    queryFn: () => base44.entities.Pet.filter({ created_by: user.email }),
    enabled: !!user
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Pet.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-pets'] });
      setShowForm(false);
      setFormData({ ...initialFormData, owner_name: user?.full_name || "", owner_email: user?.email || "" });
      toast.success("Pet registered successfully!");
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Pet.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-pets'] });
      setShowForm(false);
      setEditingPet(null);
      setFormData({ ...initialFormData, owner_name: user?.full_name || "", owner_email: user?.email || "" });
      toast.success("Pet updated successfully!");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Pet.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-pets'] });
      toast.success("Pet removed successfully!");
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      age: formData.age ? Number(formData.age) : null
    };
    
    if (editingPet) {
      updateMutation.mutate({ id: editingPet.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleEdit = (pet) => {
    setEditingPet(pet);
    setFormData({
      name: pet.name || "",
      species: pet.species || "",
      breed: pet.breed || "",
      age: pet.age?.toString() || "",
      gender: pet.gender || "",
      color: pet.color || "",
      photo_url: pet.photo_url || "",
      description: pet.description || "",
      owner_name: pet.owner_name || "",
      owner_email: pet.owner_email || "",
      owner_phone: pet.owner_phone || "",
      owner_address: pet.owner_address || "",
      is_neutered: pet.is_neutered || false,
      is_vaccinated: pet.is_vaccinated || false,
      is_microchipped: pet.is_microchipped || false
    });
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditingPet(null);
    setFormData({ ...initialFormData, owner_name: user?.full_name || "", owner_email: user?.email || "" });
    setShowForm(true);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-rose-400 flex items-center justify-center mx-auto mb-6">
              <PawPrint className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Sign In Required</h2>
            <p className="text-gray-600 mb-6">
              Please sign in to register your pets and access your pet profiles.
            </p>
            <Button 
              onClick={() => base44.auth.redirectToLogin()}
              className="w-full bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600"
            >
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg shadow-amber-100/50 mb-6">
            <PawPrint className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium text-gray-700">Pet Registration</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Your <span className="bg-gradient-to-r from-amber-500 to-rose-500 bg-clip-text text-transparent">Registered Pets</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Keep your pet's information safe and accessible. Register them with our database for peace of mind.
          </p>
        </div>

        {/* My Pets Grid */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">My Pets ({myPets.length})</h2>
            <Button 
              onClick={handleAddNew}
              className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600"
            >
              <Plus className="w-5 h-5 mr-2" />
              Register New Pet
            </Button>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-square bg-gray-200" />
                  <CardContent className="p-4">
                    <div className="h-6 bg-gray-200 rounded w-2/3 mb-2" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : myPets.length === 0 ? (
            <Card className="border-2 border-dashed border-gray-200 bg-gray-50/50">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center mx-auto mb-6">
                  <PawPrint className="w-10 h-10 text-amber-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No Pets Registered Yet</h3>
                <p className="text-gray-600 mb-6">Register your first pet to get started!</p>
                <Button 
                  onClick={handleAddNew}
                  className="bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Register Your First Pet
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {myPets.map((pet) => {
                const SpeciesIcon = speciesIcons[pet.species] || PawPrint;
                return (
                  <Card key={pet.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow group">
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-amber-100 to-rose-100">
                      {pet.photo_url ? (
                        <img 
                          src={pet.photo_url} 
                          alt={pet.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <SpeciesIcon className="w-24 h-24 text-amber-300" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3">
                        <Badge className="bg-white/90 text-gray-700 border-0 capitalize">
                          {pet.species}
                        </Badge>
                      </div>
                      <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          size="icon" 
                          variant="secondary" 
                          className="h-8 w-8 bg-white/90 hover:bg-white"
                          onClick={() => handleEdit(pet)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button 
                          size="icon" 
                          variant="destructive" 
                          className="h-8 w-8"
                          onClick={() => deleteMutation.mutate(pet.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg text-gray-900">{pet.name}</h3>
                      <p className="text-sm text-gray-500">
                        {pet.breed || "Unknown breed"} • {pet.age ? `${pet.age} years` : "Age unknown"}
                      </p>
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {pet.is_vaccinated && (
                          <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 border-0">
                            Vaccinated
                          </Badge>
                        )}
                        {pet.is_neutered && (
                          <Badge variant="secondary" className="bg-blue-100 text-blue-700 border-0">
                            Neutered
                          </Badge>
                        )}
                        {pet.is_microchipped && (
                          <Badge variant="secondary" className="bg-purple-100 text-purple-700 border-0">
                            Microchipped
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Registration Form Dialog */}
        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">
                {editingPet ? "Edit Pet" : "Register New Pet"}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-8 mt-4">
              {/* Photo Upload */}
              <div className="max-w-xs mx-auto">
                <PetPhotoUpload
                  value={formData.photo_url}
                  onChange={(url) => setFormData({ ...formData, photo_url: url })}
                />
              </div>

              {/* Pet Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <PawPrint className="w-5 h-5 text-amber-500" />
                  Pet Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Pet Name *</Label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Buddy"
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
                      placeholder="Golden Retriever"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Age (years)</Label>
                    <Input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder="3"
                      min="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="unknown">Unknown</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Color/Markings</Label>
                    <Input
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      placeholder="Golden with white patches"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Any additional details about your pet..."
                    rows={3}
                  />
                </div>
                <div className="flex flex-wrap gap-6">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="vaccinated"
                      checked={formData.is_vaccinated}
                      onCheckedChange={(c) => setFormData({ ...formData, is_vaccinated: c })}
                    />
                    <Label htmlFor="vaccinated" className="cursor-pointer">Vaccinated</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="neutered"
                      checked={formData.is_neutered}
                      onCheckedChange={(c) => setFormData({ ...formData, is_neutered: c })}
                    />
                    <Label htmlFor="neutered" className="cursor-pointer">Neutered/Spayed</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="microchipped"
                      checked={formData.is_microchipped}
                      onCheckedChange={(c) => setFormData({ ...formData, is_microchipped: c })}
                    />
                    <Label htmlFor="microchipped" className="cursor-pointer">Microchipped</Label>
                  </div>
                </div>
              </div>

              {/* Owner Information */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <User className="w-5 h-5 text-amber-500" />
                  Owner Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Owner Name *</Label>
                    <Input
                      value={formData.owner_name}
                      onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      value={formData.owner_email}
                      onChange={(e) => setFormData({ ...formData, owner_email: e.target.value })}
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      type="tel"
                      value={formData.owner_phone}
                      onChange={(e) => setFormData({ ...formData, owner_phone: e.target.value })}
                      placeholder="(555) 123-4567"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Address</Label>
                    <Input
                      value={formData.owner_address}
                      onChange={(e) => setFormData({ ...formData, owner_address: e.target.value })}
                      placeholder="123 Main St, City"
                    />
                  </div>
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg"
                className="w-full bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Saving...
                  </div>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    {editingPet ? "Update Pet" : "Register Pet"}
                  </>
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}