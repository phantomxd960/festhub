import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { GraduationCap, CheckCircle, Mail, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function StudentSignup() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    contactNumber: "",
    collegeId: "",
    collegeIdNumber: "",
  });
  const [colleges, setColleges] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [verificationToken, setVerificationToken] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/colleges")
      .then((res) => res.json())
      .then((data) => setColleges(data || []))
      .catch((err) => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/students/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          collegeId: parseInt(formData.collegeId),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to register");

      setVerificationToken(data.verificationToken);
      setRegisteredEmail(formData.email);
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

  // Success state — show verification link
  if (verificationToken) {
    const verifyUrl = `/verify-email?token=${verificationToken}`;
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex flex-col items-center">
            <div className="bg-green-100 p-3 rounded-full mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900">Registration Successful!</h2>
            <p className="mt-2 text-slate-600 text-center">
              Account created for <span className="font-medium text-slate-800">{registeredEmail}</span>
            </p>
          </div>

          <Card className="border-green-200 bg-green-50">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium text-slate-800 text-sm">Verify your email to activate your account</p>
                  <p className="text-slate-600 text-sm mt-1">
                    In production, a verification email would be sent to your college email. Click the button below to verify now:
                  </p>
                </div>
              </div>

              <Link href={verifyUrl}>
                <Button className="w-full gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Verify My Email
                </Button>
              </Link>

              <div className="bg-white rounded-md p-3 border border-green-200">
                <p className="text-xs text-slate-500 font-medium mb-1">Verification link:</p>
                <p className="text-xs text-slate-700 break-all font-mono">{verifyUrl}</p>
              </div>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-slate-500">
            Already verified?{" "}
            <Link href="/student/login">
              <span className="text-primary hover:underline cursor-pointer font-medium">Sign in</span>
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center">
          <Link href="/">
            <div className="bg-primary p-2 rounded-xl mb-4 cursor-pointer">
              <GraduationCap className="h-8 w-8 text-primary-foreground" />
            </div>
          </Link>
          <h2 className="text-3xl font-extrabold text-slate-900">Student Sign Up</h2>
          <p className="mt-2 text-slate-600">Create your CampusLink account</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit}>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" value={formData.fullName} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">College Email Address</Label>
                <Input id="email" type="email" value={formData.email} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={formData.password} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contactNumber">Contact Number</Label>
                <Input id="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="collegeId">Select College</Label>
                <Select value={formData.collegeId} onValueChange={(val) => setFormData({ ...formData, collegeId: val })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a college" />
                  </SelectTrigger>
                  <SelectContent>
                    {colleges.map((college) => (
                      <SelectItem key={college.id} value={college.id.toString()}>
                        {college.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="collegeIdNumber">College ID Number (Roll No)</Label>
                <Input id="collegeIdNumber" value={formData.collegeIdNumber} onChange={handleChange} required />
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button type="submit" className="w-full" disabled={loading || !formData.collegeId}>
                {loading ? "Creating account..." : "Create account"}
              </Button>
              <div className="text-sm text-center text-slate-500">
                Already have an account?{" "}
                <Link href="/student/login">
                  <span className="text-primary hover:underline cursor-pointer">Sign in</span>
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
