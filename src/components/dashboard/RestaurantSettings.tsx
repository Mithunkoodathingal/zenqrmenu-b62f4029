import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Image as ImageIcon, Loader2, Save } from "lucide-react";
import { useRestaurantProfile, useUpdateRestaurantProfile } from "@/hooks/useRestaurantData";
import { isValidImagePath, resolveImageUrl } from "@/lib/restaurantApi";
import { compressImage, LOGO_PRESET, COVER_PRESET } from "@/lib/imageCompression";
import { useToast } from "@/hooks/use-toast";

const RestaurantSettings = ({ onSavedFirstTime }: { onSavedFirstTime?: () => void } = {}) => {
  const { data: profile, isLoading, refetch: refetchRestaurant } = useRestaurantProfile();
  const updateMutation = useUpdateRestaurantProfile();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [coverPreview, setCoverPreview] = useState<string>("");
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!profile || initialized) return;
    setName(profile.name || "");
    setCuisineType(profile.cuisine_type || "");
    setAddress(profile.address || "");
    setPhone(profile.phone || "");
    setLogoPreview(resolveImageUrl(profile.logo) || "");
    setCoverPreview(resolveImageUrl(profile.cover_image) || "");
    setLogoLoadFailed(false);
    setInitialized(true);
  }, [profile, initialized]);

  useEffect(() => {
    if (!profile || logoFile) return;
    setLogoPreview(resolveImageUrl(profile.logo) || "");
    setLogoLoadFailed(false);
  }, [profile?.logo, profile, logoFile]);

  useEffect(() => {
    if (!profile || coverFile) return;
    setCoverPreview(resolveImageUrl(profile.cover_image) || "");
  }, [profile?.cover_image, profile, coverFile]);

  const handleFileSelect = (type: "logo" | "cover", file: File) => {
    const url = URL.createObjectURL(file);
    if (type === "logo") {
      setLogoFile(file);
      setLogoPreview(url);
      setLogoLoadFailed(false);
    } else {
      setCoverFile(file);
      setCoverPreview(url);
    }
  };

  const handleSave = async () => {
    console.log("[RestaurantSettings] handleSave clicked", {
      name, cuisineType, address, phone,
      hasLogoFile: !!logoFile,
      hasCoverFile: !!coverFile,
    });

    const data: Record<string, unknown> = { name, cuisine_type: cuisineType, address, phone };

    if (logoFile || coverFile) {
      setIsCompressing(true);
      try {
        if (logoFile) data.logo = await compressImage(logoFile, LOGO_PRESET);
        if (coverFile) data.cover_image = await compressImage(coverFile, COVER_PRESET);
      } catch (e) {
        console.warn("[RestaurantSettings] compression failed, using originals", e);
        if (logoFile) data.logo = logoFile;
        if (coverFile) data.cover_image = coverFile;
      } finally {
        setIsCompressing(false);
      }
    }

    const wasEmptyBefore = !profile?.name;
    setUploadPercent(0);

    updateMutation.mutate(
      {
        data,
        onProgress: ({ percent }) => {
          if (percent !== null) setUploadPercent(percent);
        },
      },
      {
        onSuccess: async (updatedProfile) => {
          setUploadPercent(100);
          toast({ title: "Settings saved!" });
          if (wasEmptyBefore && updatedProfile?.name && onSavedFirstTime) {
            onSavedFirstTime();
          }
          const nextLogoPreview = resolveImageUrl(updatedProfile.logo) || "";
          const nextCoverPreview = resolveImageUrl(updatedProfile.cover_image) || "";
          setLogoFile(null);
          setCoverFile(null);
          if (isValidImagePath(updatedProfile.logo)) {
            setLogoPreview(nextLogoPreview);
            setLogoLoadFailed(false);
          }
          setCoverPreview(nextCoverPreview);
          await refetchRestaurant();
          setTimeout(() => setUploadPercent(null), 800);
        },
        onError: (err) => {
          setUploadPercent(null);
          toast({ title: "Error", description: err.message, variant: "destructive" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold font-heading mb-6">Restaurant Settings</h1>
      <Card className="p-6 shadow-card">
        <div className="space-y-5">
          {/* Cover Photo */}
          <div>
            <Label>Cover Photo</Label>
            <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileSelect("cover", e.target.files[0])} />
            <div
              className="mt-1 border-2 border-dashed rounded-lg h-40 overflow-hidden cursor-pointer hover:border-primary transition-colors relative"
              onClick={() => coverInputRef.current?.click()}
            >
              {coverPreview ? (
                <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Click to upload cover photo</p>
                </div>
              )}
            </div>
          </div>

          {/* Logo */}
          <div>
            <Label>Restaurant Logo</Label>
            <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFileSelect("logo", e.target.files[0])} />
            <div className="mt-1 flex items-center gap-4">
              <div
                className="h-20 w-20 border-2 border-dashed rounded-lg overflow-hidden cursor-pointer hover:border-primary transition-colors flex items-center justify-center"
                onClick={() => logoInputRef.current?.click()}
              >
                {logoPreview && !logoLoadFailed ? (
                  <img
                    key={logoPreview}
                    src={logoPreview}
                    alt="Logo"
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      console.error("Logo failed:", logoPreview);
                      setLogoLoadFailed(true);
                      e.currentTarget.removeAttribute("src");
                    }}
                  />
                ) : (
                  <ImageIcon className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <p className="text-sm text-muted-foreground">Click to upload logo (square recommended)</p>
            </div>
          </div>

          <div>
            <Label>Restaurant Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Cuisine Type</Label>
            <Input value={cuisineType} onChange={(e) => setCuisineType(e.target.value)} placeholder="e.g. Indian, Chinese, Italian" className="mt-1" />
          </div>
          <div>
            <Label>Address</Label>
            <Textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full restaurant address" className="mt-1" rows={2} />
          </div>
          <div>
            <Label>Phone Number</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 9876543210" className="mt-1" />
          </div>
          <Button
            variant="hero"
            className="w-full"
            onClick={handleSave}
            disabled={updateMutation.isPending || isCompressing}
          >
            {isCompressing || updateMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {isCompressing
              ? "Optimizing images..."
              : updateMutation.isPending
              ? uploadPercent !== null
                ? `Uploading ${uploadPercent}%`
                : "Uploading..."
              : "Save Changes"}
          </Button>
          {(updateMutation.isPending || uploadPercent !== null) && !isCompressing && (
            <Progress value={uploadPercent ?? 0} className="h-2" />
          )}
        </div>
      </Card>
    </div>
  );
};

export default RestaurantSettings;
