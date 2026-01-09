import React, { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SourceOption {
  id: "wikimedia" | "inaturalist" | "snap";
  title: string;
  subtitle: string;
  flavor: string;
}

const SOURCE_OPTIONS: SourceOption[] = [
  {
    id: "wikimedia",
    title: "Wikimedia Commons",
    subtitle: "Public media library",
    flavor: "High-res captures, no auth",
  },
  {
    id: "inaturalist",
    title: "iNaturalist Vault",
    subtitle: "Bio/eco intelligence",
    flavor: "Nature personas & plausible bios",
  },
  {
    id: "snap",
    title: "SSnap Cache",
    subtitle: "Encrypted social cache",
    flavor: "Simulated Snap recoveries",
  },
];

interface InjectionLayerProps {
  onSubmit: (data: {
    targetName: string;
    platform: string;
    username: string;
    photoFile?: File;
    photoPreview?: string;
    source: SourceOption["id"];
  }) => Promise<void>;
  isLoading?: boolean;
}

/**
 * PHASE 1: INJECTION LAYER
 * Biometric-style input panel for target acquisition
 */
export function InjectionLayer({ onSubmit, isLoading = false }: InjectionLayerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    targetName: "",
    platform: "Instagram",
    username: "",
  });
  const [selectedSource, setSelectedSource] = useState<SourceOption["id"]>(
    SOURCE_OPTIONS[0].id
  );
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [photoFile, setPhotoFile] = useState<File | undefined>();
  const [error, setError] = useState<string>("");

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("Photo must be less than 10MB");
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("File must be an image");
      return;
    }

    setPhotoFile(file);
    setError("");

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.targetName.trim()) {
      setError("Target name is required");
      return;
    }

    if (!formData.username.trim()) {
      setError("Username is required");
      return;
    }

    try {
      await onSubmit({
        targetName: formData.targetName,
        platform: formData.platform,
        username: formData.username,
        photoFile,
        photoPreview,
        source: selectedSource,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    }
  };

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono flex items-center justify-center p-4">
      {/* CRT scanlines effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.1) 0px, rgba(0, 0, 0, 0.1) 1px, transparent 1px, transparent 2px)`,
        }}
      />

      <Card className="w-full max-w-2xl bg-neutral-950 border-green-400 border-2">
        <CardHeader>
          <CardTitle className="text-green-400 text-2xl">// INJECTION LAYER</CardTitle>
          <CardDescription className="text-green-700">TARGET ACQUISITION PROTOCOL</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Target Photo Upload */}
            <div className="border-2 border-dashed border-green-700 rounded p-6 bg-neutral-900">
              {photoPreview ? (
                <div className="space-y-4">
                  <img
                    src={photoPreview}
                    alt="Target preview"
                    className="w-full h-64 object-cover rounded border-2 border-green-400"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-green-400 text-green-400 hover:bg-green-400 hover:text-black"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change Photo
                  </Button>
                </div>
              ) : (
                <div
                  className="text-center cursor-pointer hover:text-green-300 transition"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <p className="text-sm text-green-700">Click to upload target image</p>
                  <p className="text-xs text-green-900 mt-2">or drag and drop</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </div>

            {/* Source Selection */}
            <div className="space-y-4">
              <p className="text-xs uppercase text-green-700 tracking-[0.3em]">
                Data Source
              </p>
              <div className="grid grid-cols-3 gap-3">
                {SOURCE_OPTIONS.map((source) => (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => setSelectedSource(source.id)}
                    className={`p-3 rounded-lg border ${
                      selectedSource === source.id
                        ? "border-green-400 bg-green-500/10 text-green-200"
                        : "border-white/10 bg-white/5 text-green-300"
                    } text-[11px] font-bold uppercase tracking-[0.3em] flex flex-col gap-1`}
                  >
                    <span className="text-[8px]">{source.subtitle}</span>
                    <span className="text-xs">{source.title}</span>
                    <span className="text-[10px] text-green-300/70">{source.flavor}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target Information */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="targetName" className="text-green-400">
                  TARGET NAME
                </Label>
                <Input
                  id="targetName"
                  type="text"
                  placeholder="e.g., John Doe"
                  value={formData.targetName}
                  onChange={(e) => setFormData({ ...formData, targetName: e.target.value })}
                  className="bg-neutral-900 border-green-700 text-green-400 font-mono mt-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="platform" className="text-green-400">
                    PLATFORM
                  </Label>
                  <select
                    id="platform"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full bg-neutral-900 border-2 border-green-700 text-green-400 font-mono p-2 rounded mt-2"
                  >
                    <option>Instagram</option>
                    <option>Twitter/X</option>
                    <option>TikTok</option>
                    <option>Snapchat</option>
                    <option>Facebook</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="username" className="text-green-400">
                    USERNAME
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="@username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="bg-neutral-900 border-green-700 text-green-400 font-mono mt-2"
                  />
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && <div className="p-3 bg-red-950 border-2 border-red-700 text-red-400 rounded text-sm">{error}</div>}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-green-900 hover:bg-green-700 text-black font-bold text-lg h-12 border-2 border-green-400"
            >
              {isLoading ? "INITIATING..." : "INITIATE SCAN"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
