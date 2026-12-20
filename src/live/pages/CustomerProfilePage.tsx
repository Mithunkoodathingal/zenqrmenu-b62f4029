import { useMemo, useState } from "react";
import { Heart, Mail, MapPin, Phone, User, X } from "lucide-react";
import { Card } from "@live/components/ui/card";
import { Input } from "@live/components/ui/input";
import { Label } from "@live/components/ui/label";
import { Button } from "@live/components/ui/button";
import { Badge } from "@live/components/ui/badge";
import Navbar from "@live/components/Navbar";
import Footer from "@live/components/Footer";
import SEO from "@live/components/SEO";
import { AddressCard } from "@live/components/customer/AddressCard";
import { EmptyState } from "@live/components/common/EmptyState";
import {
  loadProfile, updateProfile, removeSavedAddress, toggleFavoriteRestaurant,
} from "@live/lib/customerProfile";
import { notify } from "@live/lib/notify";
import { Link, Navigate, useSearchParams } from "@live/router-compat";
import { customerSession } from "@live/lib/api/planned";

export default function CustomerProfilePage() {
  const [params] = useSearchParams();
  const [version, setVersion] = useState(0);
  const profile = useMemo(() => loadProfile(), [version]);
  const bump = () => setVersion((v) => v + 1);

  const [name, setName] = useState(profile.name ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [email, setEmail] = useState(profile.email ?? "");

  const saveIdentity = () => {
    updateProfile({ name, phone, email });
    bump();
    notify.success("Profile updated");
  };
  if (customerSession.get() && params.get("device") !== "1") return <Navigate to="/account" replace />;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO title="My Profile | OrbitDine" description="Manage your saved addresses, phones, and favourite restaurants." noindex />
      <Navbar />
      <main className="flex-1 container py-6 space-y-6 max-w-3xl">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="text-sm text-muted-foreground">Saved locally on this device.</p>
        </header>

        <Card className="p-4 space-y-3">
          <h2 className="font-semibold flex items-center gap-2"><User className="h-4 w-4" /> Identity</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" /></div>
            <div><Label>Phone</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1" /></div>
            <div><Label>Email</Label><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1" /></div>
          </div>
          <div className="flex justify-end"><Button size="sm" onClick={saveIdentity}>Save</Button></div>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="font-semibold flex items-center gap-2"><MapPin className="h-4 w-4" /> Saved Addresses</h2>
          {profile.savedAddresses.length === 0 ? (
            <EmptyState title="No saved addresses" description="Addresses saved during checkout appear here." />
          ) : (
            <div className="grid gap-2">
              {profile.savedAddresses.map((a) => (
                <AddressCard key={a.id} address={a} onDelete={(id) => { removeSavedAddress(id); bump(); }} />
              ))}
            </div>
          )}
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-4 space-y-2">
            <h2 className="font-semibold flex items-center gap-2 text-sm"><Phone className="h-4 w-4" /> Saved Phones</h2>
            {profile.savedPhones.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nothing saved yet.</p>
            ) : profile.savedPhones.map((p) => (
              <div key={p} className="flex items-center justify-between text-sm">
                <span>{p}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                  updateProfile({ savedPhones: profile.savedPhones.filter((x) => x !== p) });
                  bump();
                }}><X className="h-3 w-3" /></Button>
              </div>
            ))}
          </Card>
          <Card className="p-4 space-y-2">
            <h2 className="font-semibold flex items-center gap-2 text-sm"><Mail className="h-4 w-4" /> Saved Emails</h2>
            {profile.savedEmails.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nothing saved yet.</p>
            ) : profile.savedEmails.map((e) => (
              <div key={e} className="flex items-center justify-between text-sm">
                <span className="truncate">{e}</span>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => {
                  updateProfile({ savedEmails: profile.savedEmails.filter((x) => x !== e) });
                  bump();
                }}><X className="h-3 w-3" /></Button>
              </div>
            ))}
          </Card>
        </div>

        <Card className="p-4 space-y-2">
          <h2 className="font-semibold flex items-center gap-2"><Heart className="h-4 w-4 text-red-500" /> Favorite Restaurants</h2>
          {profile.favoriteRestaurants.length === 0 ? (
            <EmptyState title="No favourites yet" description="Tap the heart on any restaurant card to save it here." />
          ) : (
            <div className="flex flex-wrap gap-2">
              {profile.favoriteRestaurants.map((id) => (
                <Badge key={id} variant="outline" className="gap-1">
                  Restaurant #{id}
                  <button onClick={() => { toggleFavoriteRestaurant(id); bump(); }} aria-label="Remove">
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold text-sm mb-2">Order history</h2>
          <Button asChild variant="outline"><Link to="/account">My account & order tracking</Link></Button>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
