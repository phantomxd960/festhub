import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Building2, Settings } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="border-b bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
              <GraduationCap className="h-6 w-6 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">CampusLink</span>
          </div>
          <nav className="flex gap-4">
            <Link href="/student/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/student/signup">
              <Button>Sign Up</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-grow">
        <section className="bg-gradient-to-b from-primary/10 to-slate-50 py-24 px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
              Discover events across colleges
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              The centralized platform for college students to explore, register, and manage inter-college events seamlessly.
            </p>
          </div>
        </section>

        <section className="container mx-auto px-4 py-20">
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="hover:shadow-lg transition-shadow border-slate-200">
              <CardHeader className="text-center pb-2">
                <div className="mx-auto bg-blue-100 p-4 rounded-full mb-4 w-16 h-16 flex items-center justify-center text-blue-600">
                  <GraduationCap className="h-8 w-8" />
                </div>
                <CardTitle className="text-2xl">Student</CardTitle>
                <CardDescription className="text-base mt-2">
                  Browse & register for events
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-4">
                <Link href="/student/login">
                  <Button className="w-full" size="lg">Get Started</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-slate-200">
              <CardHeader className="text-center pb-2">
                <div className="mx-auto bg-emerald-100 p-4 rounded-full mb-4 w-16 h-16 flex items-center justify-center text-emerald-600">
                  <Building2 className="h-8 w-8" />
                </div>
                <CardTitle className="text-2xl">College Admin</CardTitle>
                <CardDescription className="text-base mt-2">
                  Manage your college events
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-4">
                <Link href="/admin/login">
                  <Button variant="secondary" className="w-full" size="lg">Get Started</Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-slate-200">
              <CardHeader className="text-center pb-2">
                <div className="mx-auto bg-purple-100 p-4 rounded-full mb-4 w-16 h-16 flex items-center justify-center text-purple-600">
                  <Settings className="h-8 w-8" />
                </div>
                <CardTitle className="text-2xl">Super Admin</CardTitle>
                <CardDescription className="text-base mt-2">
                  Platform management
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center pt-4">
                <Link href="/superadmin/login">
                  <Button variant="outline" className="w-full" size="lg">Get Started</Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-12 text-center">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <GraduationCap className="h-6 w-6 text-slate-500" />
            <span className="text-xl font-bold tracking-tight text-slate-300">CampusLink</span>
          </div>
          <p>© {new Date().getFullYear()} CampusLink Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
