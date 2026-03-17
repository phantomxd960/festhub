import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LayoutDashboard, Building2, UserCircle, CalendarDays, Users, LogOut, CheckCircle, XCircle, ShieldBan } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SuperAdminDashboard() {
  const { user, logout, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<any>(null);
  const [colleges, setColleges] = useState<any[]>([]);
  const [pendingAdmins, setPendingAdmins] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/superadmin/login");
    } else if (user && user.role !== "super_admin") {
      setLocation("/");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    if (user) {
      if (activeTab === "overview") fetchStats();
      if (activeTab === "colleges") fetchColleges();
      if (activeTab === "admins") fetchPendingAdmins();
      if (activeTab === "events") fetchEvents();
      if (activeTab === "users") fetchUsers();
    }
  }, [user, activeTab]);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", { credentials: "include" });
      if (res.ok) setStats(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchColleges = async () => {
    try {
      const res = await fetch("/api/colleges/all", { credentials: "include" });
      if (res.ok) setColleges(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchPendingAdmins = async () => {
    try {
      const res = await fetch("/api/admin/pending-admins", { credentials: "include" });
      if (res.ok) setPendingAdmins(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events", { credentials: "include" });
      if (res.ok) setEvents(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users", { credentials: "include" });
      if (res.ok) setUsers(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleAction = async (endpoint: string, successMessage: string, refreshFn: () => void) => {
    try {
      const res = await fetch(endpoint, { method: "POST", credentials: "include" });
      if (!res.ok) throw new Error("Action failed");
      toast({ title: successMessage });
      refreshFn();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  if (isLoading || !user) return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">Loading...</div>;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-900 text-slate-200">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-950 border-r border-slate-800 flex flex-col">
        <div className="p-4 h-16 flex items-center border-b border-slate-800 gap-2">
          <div className="bg-purple-600 p-1.5 rounded-md">
            <LayoutDashboard className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">Super Admin</span>
        </div>
        <div className="p-4 flex-grow">
          <nav className="space-y-1">
            {[
              { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
              { id: 'colleges', icon: Building2, label: 'Colleges' },
              { id: 'admins', icon: UserCircle, label: 'Pending Admins' },
              { id: 'events', icon: CalendarDays, label: 'All Events' },
              { id: 'users', icon: Users, label: 'All Users' }
            ].map(item => (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${activeTab === item.id ? 'bg-purple-600 text-white shadow-sm' : 'hover:bg-slate-800 hover:text-white text-slate-400'}`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800">
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6 md:p-8">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Platform Overview</h1>
              <p className="text-sm text-slate-400">CampusLink system statistics</p>
            </div>
            
            {!stats ? (
              <div className="text-center py-12 text-slate-500">Loading stats...</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="bg-slate-950 border-slate-800">
                  <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-sm font-medium text-slate-400">Total Users</CardTitle>
                    <Users className="h-4 w-4 text-slate-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{stats.totalUsers}</div>
                    <div className="text-xs text-slate-500 mt-1 flex gap-2">
                      <span>{stats.totalStudents} Students</span>
                      <span>•</span>
                      <span>{stats.totalAdmins} Admins</span>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-950 border-slate-800">
                  <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-sm font-medium text-slate-400">Colleges</CardTitle>
                    <Building2 className="h-4 w-4 text-slate-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{stats.totalColleges}</div>
                    <div className="text-xs text-amber-500 mt-1">{stats.pendingColleges} pending approval</div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-950 border-slate-800">
                  <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-sm font-medium text-slate-400">Events</CardTitle>
                    <CalendarDays className="h-4 w-4 text-slate-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{stats.totalEvents}</div>
                    <div className="text-xs text-slate-500 mt-1">Platform-wide</div>
                  </CardContent>
                </Card>
                <Card className="bg-slate-950 border-slate-800">
                  <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                    <CardTitle className="text-sm font-medium text-slate-400">Pending Approvals</CardTitle>
                    <UserCircle className="h-4 w-4 text-slate-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-white">{stats.pendingAdmins}</div>
                    <div className="text-xs text-slate-500 mt-1">Admin accounts to review</div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}

        {activeTab === "colleges" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">College Directory</h1>
            <Card className="bg-slate-950 border-slate-800 text-slate-300">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-900 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3 font-medium">College Name</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Admin Info</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {colleges.map(c => (
                      <tr key={c.id} className="border-b border-slate-800 hover:bg-slate-900/50">
                        <td className="px-4 py-3 font-medium text-white">{c.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={
                            c.status === 'approved' ? 'border-emerald-500 text-emerald-400' :
                            c.status === 'pending' ? 'border-amber-500 text-amber-400' :
                            c.status === 'suspended' ? 'border-purple-500 text-purple-400' :
                            'border-red-500 text-red-400'
                          }>
                            {c.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-400">
                          {c.adminName ? (
                            <div>
                              <div>{c.adminName}</div>
                              <div className="text-xs text-slate-500">{c.adminEmail}</div>
                            </div>
                          ) : "No admin"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            {c.status === 'pending' && (
                              <>
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10" onClick={() => handleAction(`/api/colleges/${c.id}/approve`, "College approved", fetchColleges)}><CheckCircle className="h-4 w-4" /></Button>
                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-red-500 hover:text-red-400 hover:bg-red-500/10" onClick={() => handleAction(`/api/colleges/${c.id}/reject`, "College rejected", fetchColleges)}><XCircle className="h-4 w-4" /></Button>
                              </>
                            )}
                            {c.status === 'approved' && (
                              <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-amber-500 hover:text-amber-400 hover:bg-amber-500/10" onClick={() => handleAction(`/api/colleges/${c.id}/suspend`, "College suspended", fetchColleges)}><ShieldBan className="h-4 w-4" /></Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "admins" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">Pending Admin Approvals</h1>
            <Card className="bg-slate-950 border-slate-800 text-slate-300">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-900 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">College</th>
                      <th className="px-4 py-3 font-medium">Date Applied</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingAdmins.length === 0 ? (
                      <tr><td colSpan={5} className="text-center py-6 text-slate-500">No pending admin requests.</td></tr>
                    ) : pendingAdmins.map(admin => (
                      <tr key={admin.id} className="border-b border-slate-800 hover:bg-slate-900/50">
                        <td className="px-4 py-3 font-medium text-white">{admin.fullName}</td>
                        <td className="px-4 py-3 text-slate-400">{admin.email}</td>
                        <td className="px-4 py-3 text-slate-400">{admin.collegeName}</td>
                        <td className="px-4 py-3 text-slate-500">{new Date(admin.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleAction(`/api/admin/users/${admin.id}/approve`, "Admin approved", fetchPendingAdmins)}>Approve</Button>
                            <Button size="sm" variant="destructive" className="h-8" onClick={() => handleAction(`/api/admin/users/${admin.id}/reject`, "Admin rejected", fetchPendingAdmins)}>Reject</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "events" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">Platform Events</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <Card key={event.id} className="bg-slate-950 border-slate-800 flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant="outline" className="border-slate-700 text-slate-300 bg-slate-900">{event.category}</Badge>
                      <Badge variant="secondary" className="bg-slate-800 text-slate-300">{event.status}</Badge>
                    </div>
                    <CardTitle className="text-lg text-white">{event.title}</CardTitle>
                    <CardDescription className="text-slate-400">{event.collegeName}</CardDescription>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <div className="text-sm text-slate-500 space-y-1">
                      <div>Date: {new Date(event.date).toLocaleDateString()}</div>
                      <div>Venue: {event.venue}</div>
                      <div>Registrations: {event.registrationCount}</div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white">All Users Directory</h1>
            <Card className="bg-slate-950 border-slate-800 text-slate-300">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-900 border-b border-slate-800">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Institution</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-slate-800 hover:bg-slate-900/50">
                        <td className="px-4 py-3 font-medium text-white">
                          <div>{u.fullName}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="bg-slate-900 border-slate-700 text-slate-300">
                            {u.role.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className={
                            u.status === 'active' ? 'border-emerald-500/50 text-emerald-400' :
                            u.status === 'suspended' ? 'border-red-500/50 text-red-400' :
                            'border-slate-500/50 text-slate-400'
                          }>
                            {u.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-400">{u.collegeName || '-'}</td>
                        <td className="px-4 py-3 text-right">
                          {u.role !== 'super_admin' && u.status === 'active' && (
                            <Button size="sm" variant="ghost" className="h-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => handleAction(`/api/admin/users/${u.id}/suspend`, "User suspended", fetchUsers)}>
                              Suspend
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
