import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, LogOut, Calendar, MapPin, Users, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AdminDashboard() {
  const { user, logout, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("events");
  const [events, setEvents] = useState<any[]>([]);
  const [allEvents, setAllEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>("");
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<number | null>(null);

  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    category: "",
    date: "",
    time: "",
    venue: "",
    capacity: "",
  });

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/admin/login");
    } else if (user && user.role !== "college_admin") {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    if (user && activeTab === "events") {
      fetchMyEvents();
    } else if (user && activeTab === "discover") {
      fetchAllEvents();
    } else if (user && activeTab === "registrations") {
      fetchMyEvents(); // To populate the dropdown
    }
  }, [user, activeTab]);

  useEffect(() => {
    if (selectedEventId) {
      fetchRegistrations(selectedEventId);
    }
  }, [selectedEventId]);

  const fetchMyEvents = async () => {
    try {
      const res = await fetch(`/api/events?collegeId=${user?.collegeId}`, { credentials: "include" });
      if (res.ok) {
        setEvents(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllEvents = async () => {
    try {
      const res = await fetch("/api/events", { credentials: "include" });
      if (res.ok) {
        setAllEvents(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRegistrations = async (eventId: string) => {
    try {
      const res = await fetch(`/api/events/${eventId}/registrations`, { credentials: "include" });
      if (res.ok) {
        setRegistrations(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEventFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setEventForm({ ...eventForm, [e.target.id]: e.target.value });
  };

  const handleSaveEvent = async () => {
    try {
      const payload = {
        ...eventForm,
        capacity: eventForm.capacity ? parseInt(eventForm.capacity) : null,
      };

      let res;
      if (editingEventId) {
        res = await fetch(`/api/events/${editingEventId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save event");

      toast({ title: editingEventId ? "Event updated" : "Event created" });
      setIsEventModalOpen(false);
      setEditingEventId(null);
      setEventForm({ title: "", description: "", category: "", date: "", time: "", venue: "", capacity: "" });
      fetchMyEvents();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleEditEvent = (event: any) => {
    setEditingEventId(event.id);
    setEventForm({
      title: event.title,
      description: event.description,
      category: event.category,
      date: event.date.split("T")[0],
      time: event.time || "",
      venue: event.venue,
      capacity: event.capacity ? event.capacity.toString() : "",
    });
    setIsEventModalOpen(true);
  };

  const handleDeleteEvent = async (id: number) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete event");
      toast({ title: "Event deleted" });
      fetchMyEvents();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleRegistrationAction = async (regId: number, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/registrations/${regId}/${action}`, {
        method: "POST",
        credentials: "include"
      });
      if (!res.ok) throw new Error(`Failed to ${action} registration`);
      toast({ title: `Registration ${action}d` });
      if (selectedEventId) fetchRegistrations(selectedEventId);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  if (isLoading || !user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (user.status !== "active") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Card className="max-w-md text-center">
          <CardHeader>
            <CardTitle>Account Pending</CardTitle>
            <CardDescription>Your college admin account is currently pending approval by the super admin. You will be able to access the dashboard once approved.</CardDescription>
          </CardHeader>
          <CardFooter className="justify-center">
            <Button onClick={handleLogout}>Logout</Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-4 h-16 flex items-center border-b border-slate-800 gap-2">
          <Building2 className="h-6 w-6 text-emerald-400" />
          <span className="font-bold text-white text-lg tracking-tight">Admin Portal</span>
        </div>
        <div className="p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">College Dashboard</p>
          <nav className="space-y-1">
            <button 
              onClick={() => setActiveTab("events")}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'events' ? 'bg-emerald-500/10 text-emerald-400' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Calendar className="h-4 w-4" />
              My Events
            </button>
            <button 
              onClick={() => setActiveTab("registrations")}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'registrations' ? 'bg-emerald-500/10 text-emerald-400' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Users className="h-4 w-4" />
              Registrations
            </button>
            <button 
              onClick={() => setActiveTab("discover")}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'discover' ? 'bg-emerald-500/10 text-emerald-400' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <MapPin className="h-4 w-4" />
              Discover Events
            </button>
          </nav>
        </div>
        <div className="mt-auto p-4 border-t border-slate-800">
          <div className="mb-4">
            <p className="text-sm font-medium text-white">{user.fullName}</p>
            <p className="text-xs text-slate-500 truncate">{user.collegeName}</p>
          </div>
          <Button variant="outline" className="w-full justify-start text-slate-900" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 md:p-8">
        {activeTab === "events" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Manage Events</h1>
                <p className="text-sm text-slate-500">Create and update events for your college.</p>
              </div>
              
              <Dialog open={isEventModalOpen} onOpenChange={(open) => {
                setIsEventModalOpen(open);
                if (!open) {
                  setEditingEventId(null);
                  setEventForm({ title: "", description: "", category: "", date: "", time: "", venue: "", capacity: "" });
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="bg-emerald-600 hover:bg-emerald-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Create Event
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>{editingEventId ? "Edit Event" : "Create New Event"}</DialogTitle>
                    <DialogDescription>
                      Fill in the details for your event. Click save when you're done.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="title">Event Title</Label>
                      <Input id="title" value={eventForm.title} onChange={handleEventFormChange} />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" value={eventForm.description} onChange={handleEventFormChange} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="category">Category</Label>
                        <Select value={eventForm.category} onValueChange={(val) => setEventForm({...eventForm, category: val})}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Technical">Technical</SelectItem>
                            <SelectItem value="Cultural">Cultural</SelectItem>
                            <SelectItem value="Sports">Sports</SelectItem>
                            <SelectItem value="Academic">Academic</SelectItem>
                            <SelectItem value="Workshop">Workshop</SelectItem>
                            <SelectItem value="Seminar">Seminar</SelectItem>
                            <SelectItem value="Competition">Competition</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="capacity">Capacity (Optional)</Label>
                        <Input id="capacity" type="number" value={eventForm.capacity} onChange={handleEventFormChange} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="date">Date</Label>
                        <Input id="date" type="date" value={eventForm.date} onChange={handleEventFormChange} />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="time">Time</Label>
                        <Input id="time" type="time" value={eventForm.time} onChange={handleEventFormChange} />
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="venue">Venue</Label>
                      <Input id="venue" value={eventForm.venue} onChange={handleEventFormChange} />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button onClick={handleSaveEvent} className="bg-emerald-600 hover:bg-emerald-700">Save Event</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {events.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-1">No events yet</h3>
                <p className="text-slate-500">Get started by creating your first event.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <Card key={event.id} className="flex flex-col">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="bg-slate-50">{event.category}</Badge>
                        <Badge variant={event.status === 'upcoming' ? 'default' : 'secondary'} className={event.status === 'upcoming' ? 'bg-emerald-500' : ''}>
                          {event.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{event.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow pb-3">
                      <div className="space-y-2 text-sm text-slate-600">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-slate-400" />
                          {new Date(event.date).toLocaleDateString()} {event.time && `• ${event.time}`}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-slate-400" />
                          {event.venue}
                        </div>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2 text-slate-400" />
                          {event.registrationCount} Registrations {event.capacity ? `/ ${event.capacity}` : ''}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-3 border-t border-slate-100 flex gap-2">
                      <Button variant="outline" className="flex-1" onClick={() => handleEditEvent(event)}>Edit</Button>
                      <Button variant="destructive" className="flex-1" onClick={() => handleDeleteEvent(event.id)}>Delete</Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "registrations" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Event Registrations</h1>
              <p className="text-sm text-slate-500">Approve or reject student registrations.</p>
            </div>

            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Select Event</CardTitle>
                <Select value={selectedEventId} onValueChange={setSelectedEventId}>
                  <SelectTrigger className="w-full md:w-[300px]">
                    <SelectValue placeholder="Choose an event to view registrations" />
                  </SelectTrigger>
                  <SelectContent>
                    {events.map((e) => (
                      <SelectItem key={e.id} value={e.id.toString()}>{e.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardHeader>
              <CardContent>
                {!selectedEventId ? (
                  <div className="text-center py-8 text-slate-500">
                    Select an event above to view its registrations.
                  </div>
                ) : registrations.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 border rounded-lg bg-slate-50">
                    No registrations found for this event.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 text-slate-700">
                        <tr>
                          <th className="px-4 py-3 font-medium rounded-tl-lg">Student Name</th>
                          <th className="px-4 py-3 font-medium">Email</th>
                          <th className="px-4 py-3 font-medium">College</th>
                          <th className="px-4 py-3 font-medium">Date Applied</th>
                          <th className="px-4 py-3 font-medium">Status</th>
                          <th className="px-4 py-3 font-medium text-right rounded-tr-lg">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {registrations.map((reg) => (
                          <tr key={reg.id} className="border-b last:border-0 hover:bg-slate-50/50">
                            <td className="px-4 py-3 font-medium">{reg.studentName}</td>
                            <td className="px-4 py-3 text-slate-600">{reg.studentEmail}</td>
                            <td className="px-4 py-3 text-slate-600">{reg.studentCollege}</td>
                            <td className="px-4 py-3 text-slate-600">{new Date(reg.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-3">
                              <Badge 
                                variant="outline" 
                                className={
                                  reg.status === 'approved' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' :
                                  reg.status === 'rejected' ? 'border-red-200 bg-red-50 text-red-700' :
                                  'border-amber-200 bg-amber-50 text-amber-700'
                                }
                              >
                                {reg.status}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right">
                              {reg.status === 'pending' && (
                                <div className="flex justify-end gap-2">
                                  <Button size="sm" variant="outline" className="h-8 border-emerald-200 text-emerald-700 hover:bg-emerald-50" onClick={() => handleRegistrationAction(reg.id, 'approve')}>Approve</Button>
                                  <Button size="sm" variant="outline" className="h-8 border-red-200 text-red-700 hover:bg-red-50" onClick={() => handleRegistrationAction(reg.id, 'reject')}>Reject</Button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "discover" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Discover All Events</h1>
              <p className="text-sm text-slate-500">Browse events hosted by other colleges.</p>
            </div>

            {allEvents.length === 0 ? (
              <div className="text-center py-12 text-slate-500">Loading events...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {allEvents.map((event) => (
                  <Card key={event.id} className="flex flex-col bg-white">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="bg-slate-50">{event.category}</Badge>
                      </div>
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1 text-slate-600 font-medium">
                        <Building2 className="h-3 w-3" />
                        {event.collegeName}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow pb-4">
                      <p className="text-sm text-slate-600 line-clamp-2 mb-4">{event.description}</p>
                      <div className="space-y-2 text-sm text-slate-500">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2" />
                          {new Date(event.date).toLocaleDateString()}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2" />
                          {event.venue}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
