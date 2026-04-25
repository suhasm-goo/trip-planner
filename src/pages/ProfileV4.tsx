import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { ArrowLeft, Loader2, LogOut, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

interface SavedTrip {
  id: string;
  source: string;
  destination: string;
  vehicle: string;
  members: number;
  distance_km: number;
  duration_hours: number;
  hotel_name: string | null;
  restaurant_name: string | null;
  budget: number;
  created_at: string;
}

const ProfileV4 = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [hobbies, setHobbies] = useState("");
  const [password, setPassword] = useState("");
  const [trips, setTrips] = useState<SavedTrip[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        navigate("/v4/auth", { replace: true });
        return;
      }
      const userId = sess.session.user.id;
      setEmail(sess.session.user.email ?? "");

      const [{ data: prof }, { data: tr }] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
        supabase
          .from("saved_trips")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);
      if (prof) {
        setUsername(prof.username ?? "");
        setPhone(prof.phone ?? "");
        setHobbies(prof.hobbies ?? "");
      }
      if (tr) setTrips(tr as SavedTrip[]);
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleSave = async () => {
    setSaving(true);
    const { data: sess } = await supabase.auth.getSession();
    if (!sess.session) return;
    const userId = sess.session.user.id;

    const { error } = await supabase
      .from("profiles")
      .update({ username, phone, hobbies })
      .eq("user_id", userId);

    if (error) {
      setSaving(false);
      return toast.error(error.message);
    }

    if (password.trim().length > 0) {
      if (password.length < 6) {
        setSaving(false);
        return toast.error("Password must be at least 6 characters");
      }
      const { error: pwErr } = await supabase.auth.updateUser({ password });
      if (pwErr) {
        setSaving(false);
        return toast.error(pwErr.message);
      }
      setPassword("");
    }
    setSaving(false);
    toast.success("Profile saved!");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/v4/auth", { replace: true });
  };

  const handleDeleteTrip = async (id: string) => {
    const { error } = await supabase.from("saved_trips").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setTrips((t) => t.filter((x) => x.id !== id));
    toast.success("Trip deleted");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-soft">
      <Toaster position="top-center" />
      <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-10">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link to="/v4">
                <ArrowLeft className="h-4 w-4" /> Back
              </Link>
            </Button>
            <h1 className="text-xl font-bold">My Profile</h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      <main className="container py-8 max-w-3xl space-y-6">
        <Card className="p-6 shadow-card border-0 space-y-4">
          <h2 className="text-lg font-bold">Account details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label>Email</Label>
              <Input value={email} disabled />
            </div>
            <div className="space-y-1">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="phone">Phone number</Label>
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="password">New password (optional)</Label>
              <Input
                id="password"
                type="password"
                placeholder="Leave blank to keep current"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="hobbies">Hobbies</Label>
            <Textarea
              id="hobbies"
              rows={3}
              placeholder="e.g. Photography, hiking, food trails…"
              value={hobbies}
              onChange={(e) => setHobbies(e.target.value)}
            />
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}
          </Button>
        </Card>

        <Card className="p-6 shadow-card border-0 space-y-4">
          <h2 className="text-lg font-bold">My planned trips</h2>
          {trips.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved trips yet.</p>
          ) : (
            <div className="space-y-3">
              {trips.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border bg-background/50"
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">
                      {t.source} → {t.destination}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t.vehicle} · {t.members} pax · {Math.round(t.distance_km)} km ·{" "}
                      {t.duration_hours.toFixed(1)} h
                      {t.hotel_name ? ` · 🏨 ${t.hotel_name}` : ""}
                      {t.restaurant_name ? ` · 🍽 ${t.restaurant_name}` : ""}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteTrip(t.id)}
                    aria-label="Delete trip"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default ProfileV4;
