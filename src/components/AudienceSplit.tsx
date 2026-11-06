import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, UserRound, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import dinerHero from "@/assets/diner-hero.jpg";
import ownerHero from "@/assets/owner-hero.jpg";

/** Two doors on the home page: diners on the left, restaurant owners on the right. */
export default function AudienceSplit() {
  const navigate = useNavigate();
  const [place, setPlace] = useState("");

  const findFood = (e: React.FormEvent) => {
    e.preventDefault();
    const q = place.trim();
    navigate(q ? `/nearby?q=${encodeURIComponent(q)}` : "/nearby");
  };

  return (
    <section className="container pt-6 pb-12">
      <div className="grid gap-5 md:grid-cols-2">
        {/* Diners */}
        <div className="relative overflow-hidden rounded-3xl min-h-[460px] flex items-end">
          <img src={dinerHero} alt="Biryani and parotta served on a table" width={1024} height={896}
            className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
          <div className="relative w-full p-6 sm:p-8 text-center text-background">
            <p className="font-semibold text-lg">Feeling hungry?</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold font-heading leading-tight">
              Order for pickup or delivery
            </h2>
            <form onSubmit={findFood} className="mt-6 mx-auto flex max-w-md items-center gap-2 rounded-full bg-background p-1.5 pl-4 text-foreground">
              <MapPin className="h-5 w-5 shrink-0 text-primary" />
              <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Enter your area or city"
                aria-label="Your area or city" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
              <Button type="submit" size="icon" variant="hero" className="rounded-full shrink-0" aria-label="Find restaurants">
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
            <Link to="/account/login" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
              <UserRound className="h-4 w-4" /> Diner sign in
            </Link>
          </div>
        </div>

        {/* Restaurants */}
        <div className="relative overflow-hidden rounded-3xl min-h-[460px] flex items-end">
          <img src={ownerHero} alt="Restaurant owner checking orders on a tablet" width={1024} height={896}
            className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/40 to-transparent" />
          <div className="relative w-full p-6 sm:p-8 text-center text-background">
            <p className="font-semibold text-lg">Own a restaurant?</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold font-heading leading-tight">
              Digital menus, made simple
            </h2>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link to="/register" className="w-full sm:w-auto">
                <Button variant="hero" size="lg" className="w-full rounded-full px-8">Get started free</Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full rounded-full px-8 text-foreground">
                  <Store className="h-4 w-4 mr-1" /> Restaurant login
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-sm opacity-80">No credit card required · Free forever plan</p>
          </div>
        </div>
      </div>
    </section>
  );
}
