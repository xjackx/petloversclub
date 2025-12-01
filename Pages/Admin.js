import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Shield, 
  Users, 
  PawPrint, 
  Search, 
  Eye, 
  Calendar,
  Mail,
  Download,
  Plus,
  Edit,
  Trash2,
  X,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { format } from "date-fns";
import PetPhotoUpload from "@/components/pets/PetPhotoUpload";

export default function Admin() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState("users");
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [eventFormData, setEventFormData] = useState({
    title: "",
    description: "",
    date: "",
    start_time: "",
    end_time: "",
    location: "",
    image_url: "",
    event_type: "other",
    is_published: true
  });
  const queryClient = useQueryClient();

  useEffect(() => {
    const checkAdmin = async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const userData = await base44.auth.me();
        setUser(userData);
        setIsAdmin(userData.role === 'admin');
      }
    };
    checkAdmin();
  }, []);

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.entities.User.list(),
    enabled: isAdmin
  });

  const { data: pets = [] } = useQuery({
    queryKey: ['admin-pets'],
    queryFn: () => base44.entities.Pet.list('-created_date'),
    enabled: isAdmin
  });

  const { data: missingPets = [] } = useQuery({
    queryKey: ['admin-missing'],
    queryFn: () => base44.entities.MissingPet.list('-created_date'),
    enabled: isAdmin
  });

  const { data: spottedPets = [] } = useQuery({
    queryKey: ['admin-spotted'],
    queryFn: () => base44.entities.SpottedPet.list('-created_date'),
    enabled: isAdmin
  });

  const { data: events = [] } = useQuery({
    queryKey: ['admin-events'],
    queryFn: () => base44.entities.Event.list('-created_date'),
    enabled: isAdmin
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['admin-messages'],
    queryFn: () => base44.entities.ContactMessage.list('-created_date'),
    enabled: isAdmin
  });

  const createEventMutation = useMutation({
    mutationFn: (data) => base44.entities.Event.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      setShowEventForm(false);
      resetEventForm();
      toast.success("Event created successfully!");
    }
  });

  const updateEventMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Event.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      setShowEventForm(false);
      setEditingEvent(null);
      resetEventForm();
      toast.success("Event updated successfully!");
    }
  });

  const deleteEventMutation = useMutation({
    mutationFn: (id) => base44.entities.Event.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-events'] });
      toast.success("Event deleted successfully!");
    }
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: ({ id, role }) => base44.entities.User.update(id, { role }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success("User role updated successfully!");
    }
  });

  const resetEventForm = () => {
    setEventFormData({
      title: "",
      description: "",
      date: "",
      start_time: "",
      end_time: "",
      location: "",
      image_url: "",
      event_type: "other",
      is_published: true
    });
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    setEventFormData({
      title: event.title || "",
      description: event.description || "",
      date: event.date || "",
      start_time: event.start_time || "",
      end_time: event.end_time || "",
      location: event.location || "",
      image_url: event.image_url || "",
      event_type: event.event_type || "other",
      is_published: event.is_published ?? true
    });
    setShowEventForm(true);
  };

  const handleEventSubmit = (e) => {
    e.preventDefault();
    if (editingEvent) {
      updateEventMutation.mutate({ id: editingEvent.id, data: eventFormData });
    } else {
      createEventMutation.mutate(eventFormData);
    }
  };

  const exportToCSV = (data, filename) => {
    if (data.length === 0) {
      toast.error("No data to export");
      return;
    }
    
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          const stringValue = value === null || value === undefined ? '' : String(value);
          return `"${stringValue.replace(/"/g, '""')}"`;
        }).join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
    toast.success("Export completed!");
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-rose-400 flex items-center justify-center mx-auto mb-6">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Admin Access Required</h2>
            <p className="text-gray-600 mb-6">Please sign in to access the admin panel.</p>
            <Button 
              onClick={() => base44.auth.redirectToLogin()}
              className="w-full bg-gradient-to-r from-amber-500 to-rose-500"
            >
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20 px-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-rose-400 to-red-400 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Access Denied</h2>
            <p className="text-gray-600">You don't have administrator privileges.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-rose-400 flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600">Manage your Pet Lovers Club</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{users.length}</p>
              <p className="text-sm text-gray-500">Users</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <PawPrint className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{pets.length}</p>
              <p className="text-sm text-gray-500">Pets</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <Search className="w-8 h-8 text-rose-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{missingPets.filter(p => p.status === 'missing').length}</p>
              <p className="text-sm text-gray-500">Missing</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <Eye className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{spottedPets.length}</p>
              <p className="text-sm text-gray-500">Sightings</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <Calendar className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{events.length}</p>
              <p className="text-sm text-gray-500">Events</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-lg">
            <CardContent className="p-4 text-center">
              <Mail className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
              <p className="text-2xl font-bold">{messages.filter(m => m.status === 'new').length}</p>
              <p className="text-sm text-gray-500">Messages</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="pets">Registered Pets</TabsTrigger>
            <TabsTrigger value="missing">Missing Pets</TabsTrigger>
            <TabsTrigger value="spotted">Spotted Pets</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card className="border-0 shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Registered Users</CardTitle>
                <Button variant="outline" onClick={() => exportToCSV(users, 'users')}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map(u => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.full_name || '-'}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
                            {u.role || 'user'}
                          </Badge>
                        </TableCell>
                        <TableCell>{u.created_date ? format(new Date(u.created_date), 'MMM d, yyyy') : '-'}</TableCell>
                        <TableCell>
                          <Select 
                            value={u.role || 'user'} 
                            onValueChange={(newRole) => updateUserRoleMutation.mutate({ id: u.id, role: newRole })}
                            disabled={u.id === user.id}
                          >
                            <SelectTrigger className="w-24 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="user">User</SelectItem>
                              <SelectItem value="admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pets Tab */}
          <TabsContent value="pets">
            <Card className="border-0 shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Registered Pets ({pets.length})</CardTitle>
                <Button variant="outline" onClick={() => exportToCSV(pets, 'pets')}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pet Name</TableHead>
                      <TableHead>Species</TableHead>
                      <TableHead>Breed</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Registered</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pets.map(pet => (
                      <TableRow key={pet.id}>
                        <TableCell className="font-medium">{pet.name}</TableCell>
                        <TableCell className="capitalize">{pet.species}</TableCell>
                        <TableCell>{pet.breed || '-'}</TableCell>
                        <TableCell>{pet.owner_name}</TableCell>
                        <TableCell>{pet.owner_phone || pet.owner_email}</TableCell>
                        <TableCell>{format(new Date(pet.created_date), 'MMM d, yyyy')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Missing Pets Tab */}
          <TabsContent value="missing">
            <Card className="border-0 shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Missing Pets ({missingPets.length})</CardTitle>
                <Button variant="outline" onClick={() => exportToCSV(missingPets, 'missing_pets')}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Pet Name</TableHead>
                      <TableHead>Species</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Seen</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Reported</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {missingPets.map(pet => (
                      <TableRow key={pet.id}>
                        <TableCell className="font-medium">{pet.pet_name}</TableCell>
                        <TableCell className="capitalize">{pet.species}</TableCell>
                        <TableCell>
                          <Badge variant={pet.status === 'found' ? 'default' : 'destructive'} className={pet.status === 'found' ? 'bg-emerald-500' : ''}>
                            {pet.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{pet.last_seen_location || '-'}</TableCell>
                        <TableCell>{pet.owner_name}</TableCell>
                        <TableCell>{pet.owner_phone}</TableCell>
                        <TableCell>{format(new Date(pet.created_date), 'MMM d, yyyy')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Spotted Pets Tab */}
          <TabsContent value="spotted">
            <Card className="border-0 shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Spotted Pets ({spottedPets.length})</CardTitle>
                <Button variant="outline" onClick={() => exportToCSV(spottedPets, 'spotted_pets')}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Species</TableHead>
                      <TableHead>Color</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Spotted Date</TableHead>
                      <TableHead>Reporter</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {spottedPets.map(spotting => (
                      <TableRow key={spotting.id}>
                        <TableCell className="capitalize">{spotting.species}</TableCell>
                        <TableCell>{spotting.color || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={spotting.status === 'resolved' ? 'default' : 'secondary'} className={spotting.status === 'resolved' ? 'bg-emerald-500' : ''}>
                            {spotting.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{spotting.location}</TableCell>
                        <TableCell>{spotting.spotted_date ? format(new Date(spotting.spotted_date), 'MMM d, yyyy') : '-'}</TableCell>
                        <TableCell>{spotting.spotter_name || '-'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events">
            <Card className="border-0 shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Events ({events.length})</CardTitle>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => exportToCSV(events, 'events')}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <Button onClick={() => { resetEventForm(); setEditingEvent(null); setShowEventForm(true); }} className="text-black">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Event
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Published</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map(event => (
                      <TableRow key={event.id}>
                        <TableCell className="font-medium">{event.title}</TableCell>
                        <TableCell className="capitalize">{event.event_type}</TableCell>
                        <TableCell>{format(new Date(event.date), 'MMM d, yyyy')}</TableCell>
                        <TableCell>{event.start_time || '-'}</TableCell>
                        <TableCell>{event.location}</TableCell>
                        <TableCell>
                          {event.is_published ? (
                            <CheckCircle className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <X className="w-5 h-5 text-gray-400" />
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleEditEvent(event)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => deleteEventMutation.mutate(event.id)}>
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <Card className="border-0 shadow-xl">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Contact Messages ({messages.length})</CardTitle>
                <Button variant="outline" onClick={() => exportToCSV(messages, 'messages')}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Subject</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {messages.map(msg => (
                      <TableRow key={msg.id}>
                        <TableCell className="font-medium">{msg.name}</TableCell>
                        <TableCell>{msg.email}</TableCell>
                        <TableCell>{msg.subject || '-'}</TableCell>
                        <TableCell className="max-w-xs truncate">{msg.message}</TableCell>
                        <TableCell>
                          <Badge variant={msg.status === 'new' ? 'destructive' : 'secondary'}>
                            {msg.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{format(new Date(msg.created_date), 'MMM d, yyyy')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Event Form Dialog */}
        <Dialog open={showEventForm} onOpenChange={setShowEventForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingEvent ? 'Edit Event' : 'Create New Event'}</DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleEventSubmit} className="space-y-6 mt-4">
              <div className="max-w-xs mx-auto">
                <PetPhotoUpload
                  value={eventFormData.image_url}
                  onChange={(url) => setEventFormData({ ...eventFormData, image_url: url })}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2 sm:col-span-2">
                  <Label>Event Title *</Label>
                  <Input
                    value={eventFormData.title}
                    onChange={(e) => setEventFormData({ ...eventFormData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Event Type</Label>
                  <Select value={eventFormData.event_type} onValueChange={(v) => setEventFormData({ ...eventFormData, event_type: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="adoption">Adoption Day</SelectItem>
                      <SelectItem value="fundraiser">Fundraiser</SelectItem>
                      <SelectItem value="meetup">Community Meetup</SelectItem>
                      <SelectItem value="training">Training Workshop</SelectItem>
                      <SelectItem value="vaccination">Vaccination Drive</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input
                    type="date"
                    value={eventFormData.date}
                    onChange={(e) => setEventFormData({ ...eventFormData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Start Time</Label>
                  <Input
                    type="time"
                    value={eventFormData.start_time}
                    onChange={(e) => setEventFormData({ ...eventFormData, start_time: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Time</Label>
                  <Input
                    type="time"
                    value={eventFormData.end_time}
                    onChange={(e) => setEventFormData({ ...eventFormData, end_time: e.target.value })}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Location *</Label>
                  <Input
                    value={eventFormData.location}
                    onChange={(e) => setEventFormData({ ...eventFormData, location: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    value={eventFormData.description}
                    onChange={(e) => setEventFormData({ ...eventFormData, description: e.target.value })}
                    rows={4}
                  />
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <Checkbox
                    id="published"
                    checked={eventFormData.is_published}
                    onCheckedChange={(c) => setEventFormData({ ...eventFormData, is_published: c })}
                  />
                  <Label htmlFor="published" className="cursor-pointer">Publish this event</Label>
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg"
                className="w-full bg-gradient-to-r from-amber-500 to-rose-500"
                disabled={createEventMutation.isPending || updateEventMutation.isPending}
              >
                {(createEventMutation.isPending || updateEventMutation.isPending) ? "Saving..." : editingEvent ? "Update Event" : "Create Event"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}