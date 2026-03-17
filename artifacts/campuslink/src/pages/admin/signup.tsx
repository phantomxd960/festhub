import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Building2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminSignup() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    collegeName: "",
    contactNumber: "",
    designation: "",
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admins/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to register");

      setSubmitted(true);
    } catch (error: any) {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
        <Card className="w-full max-w-md text-center border-emerald-100">
          <CardContent className="pt-10 pb-8 space-y-4">
            <div className="mx-auto bg-emerald-100 p-4 rounded-full w-20 h-20 flex items-center justify-center">
              <Building2 className="h-10 w-10 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mt-4">Registration Submitted</h2>
            <p className="text-slate-600">
              Your college registration is currently pending approval by the super admin. You will be notified via email once approved.
            </p>
          </CardContent>
          <CardFooter>
            <Link href="/">
              <Button variant="outline" className="w-full">Return Home</Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-xl space-y-6">
        <div className="flex flex-col items-center">
          <Link href="/">
            <div className="bg-emerald-500 p-2 rounded-xl mb-4 cursor-pointer">
              <Building2 className="h-8 w-8 text-white" />
            </div>
          </Link>
          <h2 className="text-3xl font-extrabold text-slate-900">Register College</h2>
          <p className="mt-2 text-slate-600">Create an admin account for your institution</p>
        </div>

        <Card className="border-emerald-100">
          <form onSubmit={handleSubmit}>
            <CardContent className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="collegeName">College/Institution Name</Label>
                <Input id="collegeName" value={formData.collegeName} onChange={handleChange} required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fullName">Admin Full Name</Label>
                <Input id="fullName" value={formData.fullName} onChange={handleChange} required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="designation">Designation (Optional)</Label>
                <Input id="designation" value={formData.designation} onChange={handleChange} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Official Email</Label>
                <Input id="email" type="email" value={formData.email} onChange={handleChange} required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number</Label>
                <Input id="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={formData.password} onChange={handleChange} required />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                {loading ? "Submitting..." : "Submit Registration"}
              </Button>
              <div className="text-sm text-center text-slate-500">
                Already registered?{" "}
                <Link href="/admin/login">
                  <span className="text-emerald-600 hover:underline cursor-pointer">Sign in</span>
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
