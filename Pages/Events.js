import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { 
  Calendar, 
  MapPin, 
  Clock,
  ChevronLeft,
  ChevronRight,
  Filter,
  Heart,
  Users,
  Gift,
  GraduationCap,
  Syringe,
  PartyPopper,
  PawPrint
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, parseISO } from "date-fns";

const eventTypeConfig = {
  adoption: { icon: Heart, color: "from-rose-400 to-pink-400", label: "Adoption Day" },
  fundraiser: { icon: Gift, color: "from-amber-400 to-orange-400", label: "Fundraiser" },
  meetup: { icon: Users, color: "from-purple-400 to-indigo-400", label: "Community Meetup" },
  training: { icon: GraduationCap, color: "from-blue-400 to-cyan-400", label: "Training Workshop" },
  vaccination: { icon: Syringe, color: "from-emerald-400 to-teal-400", label: "Vaccination Drive" },
  other: { icon: PartyPopper, color: "from-gray-400 to-slate-400", label: "Special Event" }
};

export default function Events() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [viewMode, setViewMode] = useState("calendar"); // "calendar" or "list"

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.filter({ is_published: true }, 'date'),
  });

  const filteredEvents = events.filter(event => 
    filterType === "all" || event.event_type === filterType
  );

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get the starting day of the week (0 = Sunday)
  const startDay = monthStart.getDay();
  const emptyDays = Array(startDay).fill(null);

  const getEventsForDay = (date) => {
    return filteredEvents.filter(event => {
      const eventDate = parseISO(event.date);
      return isSameDay(eventDate, date);
    });
  };

  const upcomingEvents = filteredEvents
    .filter(event => new Date(event.date) >= new Date())
    .slice(0, 6);

  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg shadow-amber-100/50 mb-6">
            <Calendar className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium text-gray-700">Events Calendar</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Community <span className="bg-gradient-to-r from-amber-500 to-rose-500 bg-clip-text text-transparent">Events</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join us at our pet-friendly events, adoption days, and community gatherings.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl shadow-lg shadow-gray-100 p-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="flex gap-2">
              <Button
                variant={viewMode === "calendar" ? "default" : "outline"}
                onClick={() => setViewMode("calendar")}
                className={viewMode === "calendar" ? "bg-amber-500 hover:bg-amber-600" : ""}
              >
                <Calendar className="w-4 h-4 mr-2" />
                Calendar
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                onClick={() => setViewMode("list")}
                className={viewMode === "list" ? "bg-amber-500 hover:bg-amber-600" : ""}
              >
                <PawPrint className="w-4 h-4 mr-2" />
                List View
              </Button>
            </div>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                {Object.entries(eventTypeConfig).map(([key, config]) => (
                  <SelectItem key={key} value={key}>{config.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {viewMode === "calendar" ? (
          /* Calendar View */
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Calendar */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-xl">
                <CardContent className="p-6">
                  {/* Month Navigation */}
                  <div className="flex items-center justify-between mb-6">
                    <Button variant="ghost" size="icon" onClick={prevMonth}>
                      <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <h2 className="text-xl font-bold text-gray-900">
                      {format(currentDate, 'MMMM yyyy')}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={nextMonth}>
                      <ChevronRight className="w-5 h-5" />
                    </Button>
                  </div>

                  {/* Day Headers */}
                  <div className="grid grid-cols-7 gap-1 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="text-center text-sm font-medium text-gray-500 py-2">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Days */}
                  <div className="grid grid-cols-7 gap-1">
                    {emptyDays.map((_, index) => (
                      <div key={`empty-${index}`} className="aspect-square" />
                    ))}
                    {daysInMonth.map(day => {
                      const dayEvents = getEventsForDay(day);
                      const hasEvents = dayEvents.length > 0;
                      
                      return (
                        <div
                          key={day.toISOString()}
                          className={`
                            aspect-square p-1 rounded-lg border transition-colors cursor-pointer
                            ${isToday(day) ? 'bg-amber-50 border-amber-300' : 'border-gray-100 hover:bg-gray-50'}
                            ${hasEvents ? 'ring-2 ring-amber-200' : ''}
                          `}
                          onClick={() => hasEvents && setSelectedEvent(dayEvents[0])}
                        >
                          <div className="h-full flex flex-col">
                            <span className={`text-sm font-medium ${isToday(day) ? 'text-amber-600' : 'text-gray-700'}`}>
                              {format(day, 'd')}
                            </span>
                            {hasEvents && (
                              <div className="flex-1 flex flex-col gap-0.5 mt-1 overflow-hidden">
                                {dayEvents.slice(0, 2).map((event, i) => {
                                  const config = eventTypeConfig[event.event_type] || eventTypeConfig.other;
                                  return (
                                    <div
                                      key={event.id}
                                      className={`text-xs px-1 py-0.5 rounded bg-gradient-to-r ${config.color} text-white truncate`}
                                    >
                                      {event.title}
                                    </div>
                                  );
                                })}
                                {dayEvents.length > 2 && (
                                  <span className="text-xs text-gray-500">+{dayEvents.length - 2} more</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Events Sidebar */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Events</h3>
              <div className="space-y-4">
                {upcomingEvents.length === 0 ? (
                  <Card className="border-dashed border-2 border-gray-200 bg-gray-50/50">
                    <CardContent className="p-6 text-center">
                      <Calendar className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500">No upcoming events</p>
                    </CardContent>
                  </Card>
                ) : (
                  upcomingEvents.map(event => {
                    const config = eventTypeConfig[event.event_type] || eventTypeConfig.other;
                    const Icon = config.icon;
                    return (
                      <Card 
                        key={event.id} 
                        className="border-0 shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
                        onClick={() => setSelectedEvent(event)}
                      >
                        <CardContent className="p-4">
                          <div className="flex gap-3">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center flex-shrink-0`}>
                              <Icon className="w-6 h-6 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-gray-900 truncate">{event.title}</h4>
                              <p className="text-sm text-gray-500">
                                {format(parseISO(event.date), 'MMM d, yyyy')}
                              </p>
                              {event.start_time && (
                                <p className="text-sm text-gray-500">{event.start_time}</p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        ) : (
          /* List View */
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.length === 0 ? (
              <div className="col-span-full">
                <Card className="border-dashed border-2 border-gray-200 bg-gray-50/50">
                  <CardContent className="p-12 text-center">
                    <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No Events Found</h3>
                    <p className="text-gray-500">Check back soon for upcoming events!</p>
                  </CardContent>
                </Card>
              </div>
            ) : (
              filteredEvents.map(event => {
                const config = eventTypeConfig[event.event_type] || eventTypeConfig.other;
                const Icon = config.icon;
                const isPast = new Date(event.date) < new Date();
                
                return (
                  <Card 
                    key={event.id} 
                    className={`overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1 ${isPast ? 'opacity-60' : ''}`}
                    onClick={() => setSelectedEvent(event)}
                  >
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
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center flex-shrink-0`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <Badge variant="secondary" className="mb-2 capitalize">
                            {config.label}
                          </Badge>
                          <h3 className="font-semibold text-lg text-gray-900">{event.title}</h3>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-amber-500" />
                          {format(parseISO(event.date), 'EEEE, MMMM d, yyyy')}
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

                      {isPast && (
                        <Badge variant="secondary" className="mt-3 bg-gray-100 text-gray-600">
                          Past Event
                        </Badge>
                      )}
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        )}

        {/* Event Detail Dialog */}
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent className="max-w-2xl">
            {selectedEvent && (() => {
              const config = eventTypeConfig[selectedEvent.event_type] || eventTypeConfig.other;
              const Icon = config.icon;
              return (
                <>
                  <DialogHeader>
                    <div className="flex items-center gap-3">
                      <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <div>
                        <Badge variant="secondary" className="mb-1 capitalize">{config.label}</Badge>
                        <DialogTitle className="text-2xl">{selectedEvent.title}</DialogTitle>
                      </div>
                    </div>
                  </DialogHeader>

                  <div className="space-y-6 mt-4">
                    {selectedEvent.image_url && (
                      <div className="aspect-video rounded-xl overflow-hidden">
                        <img 
                          src={selectedEvent.image_url} 
                          alt={selectedEvent.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-amber-500" />
                        <span className="font-medium">
                          {format(parseISO(selectedEvent.date), 'EEEE, MMMM d, yyyy')}
                        </span>
                      </div>
                      {selectedEvent.start_time && (
                        <div className="flex items-center gap-3">
                          <Clock className="w-5 h-5 text-amber-500" />
                          <span>
                            {selectedEvent.start_time}
                            {selectedEvent.end_time && ` - ${selectedEvent.end_time}`}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-amber-500" />
                        <span>{selectedEvent.location}</span>
                      </div>
                    </div>

                    {selectedEvent.description && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">About This Event</h3>
                        <p className="text-gray-600 leading-relaxed">{selectedEvent.description}</p>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}