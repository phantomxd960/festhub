import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { GraduationCap, MapPin, Calendar, Building, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StudentDashboard() {
  const { user, logout, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [events, setEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [colleges, setColleges] = useState<any[]>([]);
  const [filterCollege, setFilterCollege] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/student/login");
    } else if (user && user.role !== "student") {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, filterCollege, filterCategory]);

  const fetchData = async () => {
    setLoadingData(true);
    try {
      let url = "/api/events?upcoming=true";
      if (filterCollege !== "all") url += `&collegeId=${filterCollege}`;
      if (filterCategory !== "all") url += `&category=${filterCategory}`;
      
      const [eventsRes, regsRes, collegesRes] = await Promise.all([
        fetch(url, { credentials: "include" }),
        fetch("/api/students/my-registrations", { credentials: "include" }),
        fetch("/api/colleges", { credentials: "include" })
      ]);
      
      if (eventsRes.ok) setEvents(await eventsRes.json());
      if (regsRes.ok) setRegistrations(await regsRes.json());
      if (collegesRes.ok) setColleges(await collegesRes.json());
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleRegister = async (eventId: number) => {
    try {
      const res = await fetch(`/api/events/${eventId}/register`, {
        method: "POST",
        credentials: "include"
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to register");
      }
      toast({
        title: "Registration successful",
        description: "Your registration is pending approval.",
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive"
      });
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  if (isLoading || !user) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight text-slate-900">CampusLink</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-slate-700 hidden sm:inline-block">
              {user.fullName}
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8">
        <Tabs defaultValue="discover" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="discover">Discover Events</TabsTrigger>
            <TabsTrigger value="my-registrations">My Registrations</TabsTrigger>
          </TabsList>

          <TabsContent value="discover" className="space-y-6">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4 items-center">
              <div className="w-full sm:w-1/3">
                <Select value={filterCollege} onValueChange={setFilterCollege}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Colleges" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Colleges</SelectItem>
                    {colleges.map(c => (
                      <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-full sm:w-1/3">
                <Select value={filterCategory} onValueChange={setFilterCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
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
            </div>

            {loadingData ? (
              <div className="text-center py-12 text-slate-500">Loading events...</div>
            ) : events.length === 0 ? (
              <div className="text-center py-12 text-slate-500">No events found matching your criteria.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <Card key={event.id} className="flex flex-col h-full hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="outline" className="bg-slate-50">{event.category}</Badge>
                      </div>
                      <CardTitle className="text-xl">{event.title}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1 text-slate-600">
                        <Building className="h-3 w-3" />
                        {event.collegeName}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-3">
                      <p className="text-sm text-slate-600 line-clamp-3">{event.description}</p>
                      <div className="pt-2 space-y-2">
                        <div className="flex items-center text-sm text-slate-500">
                          <Calendar className="h-4 w-4 mr-2" />
                          {new Date(event.date).toLocaleDateString()} {event.time && `at ${event.time}`}
                        </div>
                        <div className="flex items-center text-sm text-slate-500">
                          <MapPin className="h-4 w-4 mr-2" />
                          {event.venue}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-4 border-t border-slate-100">
                      <Button 
                        className="w-full" 
                        onClick={() => handleRegister(event.id)}
                        disabled={registrations.some(r => r.eventId === event.id)}
                      >
                        {registrations.some(r => r.eventId === event.id) ? "Already Registered" : "Register"}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="my-registrations" className="space-y-6">
            {loadingData ? (
              <div className="text-center py-12 text-slate-500">Loading registrations...</div>
            ) : registrations.length === 0 ? (
              <div className="text-center py-12 text-slate-500 bg-white rounded-xl border border-slate-200">
                You haven't registered for any events yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {registrations.map((reg) => (
                  <Card key={reg.id} className="flex flex-col h-full">
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <Badge 
                          variant={reg.status === 'approved' ? 'default' : reg.status === 'rejected' ? 'destructive' : 'secondary'}
                          className={
                            reg.status === 'approved' ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 
                            reg.status === 'pending' ? 'bg-amber-500 hover:bg-amber-600 text-white' : ''
                          }
                        >
                          {reg.status.charAt(0).toUpperCase() + reg.status.slice(1)}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{reg.eventTitle}</CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <Building className="h-3 w-3" />
                        {reg.collegeName}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-3">
                      <div className="pt-2 space-y-2">
                        <div className="flex items-center text-sm text-slate-500">
                          <Calendar className="h-4 w-4 mr-2" />
                          {new Date(reg.eventDate).toLocaleDateString()} {reg.eventTime && `at ${reg.eventTime}`}
                        </div>
                        <div className="flex items-center text-sm text-slate-500">
                          <MapPin className="h-4 w-4 mr-2" />
                          {reg.eventVenue}
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
                      <div className="text-xs text-slate-500 w-full text-center">
                        Registered on {new Date(reg.createdAt).toLocaleDateString()}
                      </div>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
