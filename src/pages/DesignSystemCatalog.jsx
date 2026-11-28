import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Button, Card, CardHeader, CardTitle, CardDescription, CardContent,
  Badge, Input, Select, Skeleton, SkeletonCard, SkeletonAvatar,
  Modal, Avatar, AvatarImage, AvatarFallback,
  Tabs, TabsList, TabsTrigger, TabsContent,
  Toaster, toast,
  TooltipProvider,
} from "../components/ui";
import { VerifiedBadge } from "../components/domain/VerifiedBadge";
import { PlayerCard } from "../components/domain/PlayerCard";
import { useTheme } from "../context/ThemeContext";
import ThemeToggle from "../components/ThemeToggle";
import {
  Zap, User, Star, Shield, Bell, Check, X, ChevronRight,
  MapPin, Award, Activity
} from "lucide-react";
import { staggerContainer, staggerItem } from "../motion/variants";

/**
 * DesignSystemCatalog — DEV-ONLY visual catalog of all design system primitives.
 * Route: /design-system
 * Guarded: only renders fully in development mode.
 * Eliminated from production bundles via tree-shaking (lazy import).
 */

const SECTION = ({ title, children }) => (
  <section className="mb-12">
    <div className="flex items-center gap-3 mb-6">
      <div className="h-px flex-1 bg-border" />
      <h2 className="font-heading font-semibold text-sm text-muted-foreground uppercase tracking-widest whitespace-nowrap">
        {title}
      </h2>
      <div className="h-px flex-1 bg-border" />
    </div>
    {children}
  </section>
);

const SAMPLE_ATHLETE = {
  name: "Karan Mehta",
  sport: "Football",
  position: "CM",
  ageGroup: "U-21",
  location: "Mumbai, India",
  photoUrl: null,
  isVerified: true,
  stats: [
    { label: "Goals", value: "14", unit: null },
    { label: "Assists", value: "9", unit: null },
    { label: "Speed", value: "32", unit: "km/h" },
  ],
};

export default function DesignSystemCatalog() {
  const [modalOpen, setModalOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const { theme } = useTheme();

  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-screen bg-background text-foreground">
        <Toaster />

        {/* Sticky header */}
        <header className="sticky top-0 z-40 glass-panel border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="font-heading font-bold text-xl text-foreground tracking-tight">
              Design System Catalog
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono uppercase tracking-wider">
              DEV ONLY · Grassroots Radar v2 · Theme: {theme}
            </p>
          </div>
          <ThemeToggle />
        </header>

        <main className="max-w-5xl mx-auto px-6 py-10">

          {/* ── COLOR SWATCHES ── */}
          <SECTION title="Color Palette">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: "Background", cls: "bg-background border border-border", text: "#0A0B10" },
                { name: "Card", cls: "bg-card border border-border", text: "#10121A" },
                { name: "Muted", cls: "bg-muted", text: "#1E202B" },
                { name: "Primary (Lime)", cls: "bg-primary", text: "#C6FF3D", dark: true },
                { name: "Accent", cls: "bg-accent", text: "#C6FF3D", dark: true },
                { name: "Destructive", cls: "bg-destructive", text: "#EF4444" },
                { name: "Success", cls: "bg-success", text: "#22C55E" },
                { name: "Warning", cls: "bg-warning", text: "#F59E0B", dark: true },
              ].map((c) => (
                <div key={c.name} className="rounded-lg overflow-hidden border border-border">
                  <div className={`h-16 ${c.cls}`} />
                  <div className="bg-card px-3 py-2">
                    <p className="text-xs font-heading font-semibold text-foreground">{c.name}</p>
                    <p className="text-[10px] font-mono text-muted-foreground">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </SECTION>

          {/* ── TYPOGRAPHY ── */}
          <SECTION title="Typography">
            <div className="space-y-4">
              <div className="p-4 bg-card rounded-xl border border-border">
                <p className="text-[10px] font-mono text-muted-foreground mb-2 uppercase tracking-widest">font-heading — Space Grotesk</p>
                <p className="font-heading font-bold text-4xl text-foreground">Grassroots Radar</p>
                <p className="font-heading font-semibold text-2xl text-primary mt-1">Scouting Intelligence Platform</p>
                <p className="font-heading font-medium text-xl text-muted-foreground mt-1">Session 7 · Design System v2</p>
              </div>
              <div className="p-4 bg-card rounded-xl border border-border">
                <p className="text-[10px] font-mono text-muted-foreground mb-2 uppercase tracking-widest">font-sans — Inter</p>
                <p className="text-base text-foreground leading-relaxed">
                  The platform that connects emerging grassroots talent with verified professional scouts across multiple sports disciplines.
                </p>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  Muted body text at 14px — used for descriptions, timestamps, and secondary labels. Contrast ratio: 6.8:1.
                </p>
              </div>
              <div className="p-4 bg-card rounded-xl border border-border">
                <p className="text-[10px] font-mono text-muted-foreground mb-2 uppercase tracking-widest">font-mono — Space Grotesk (mono role)</p>
                <p className="font-mono text-sm text-primary tracking-widest">TRIAL_ACCEPTED · PIPELINE_STAGE_CHANGED · U-21 · 14 GOALS</p>
              </div>
            </div>
          </SECTION>

          {/* ── BUTTONS ── */}
          <SECTION title="Buttons">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 p-4 bg-card rounded-xl border border-border">
                <Button variant="default" icon={Zap}>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive" icon={X}>Destructive</Button>
                <Button variant="success" icon={Check}>Success</Button>
              </div>
              <div className="flex flex-wrap gap-3 p-4 bg-card rounded-xl border border-border">
                <Button size="sm">Small</Button>
                <Button size="md">Medium</Button>
                <Button size="lg">Large</Button>
                <Button loading>Loading…</Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>
          </SECTION>

          {/* ── BADGES ── */}
          <SECTION title="Badges">
            <div className="flex flex-wrap gap-3 p-4 bg-card rounded-xl border border-border">
              <Badge variant="default" dot>Active</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="outline">Outline</Badge>
              <Badge variant="destructive">Declined</Badge>
              <Badge variant="success" dot>Accepted</Badge>
              <Badge variant="warning">Pending</Badge>
              <Badge variant="cyan" icon={Activity}>Telemetry</Badge>
              <Badge variant="amber">Ranking</Badge>
            </div>
          </SECTION>

          {/* ── INPUTS ── */}
          <SECTION title="Inputs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-card rounded-xl border border-border">
              <Input
                label="Search Athletes"
                placeholder="Name, sport, location…"
                icon={User}
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
              />
              <Input
                label="Location"
                placeholder="City or region"
                icon={MapPin}
              />
              <Input
                label="Error State"
                placeholder="Invalid input"
                error="This field is required."
              />
              <Select
                label="Sport"
                options={[
                  { value: "", label: "All sports" },
                  { value: "football", label: "Football" },
                  { value: "cricket", label: "Cricket" },
                  { value: "basketball", label: "Basketball" },
                ]}
              />
            </div>
          </SECTION>

          {/* ── CARDS ── */}
          <SECTION title="Cards">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card variant="default">
                <CardHeader>
                  <CardTitle>Solid Card</CardTitle>
                  <CardDescription>Default card surface for data display.</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">Content area with muted text and padding.</p>
                </CardContent>
              </Card>
              <Card variant="glass">
                <CardHeader>
                  <CardTitle>Glass Card</CardTitle>
                  <CardDescription>Backdrop blur — for drawers and overlays.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Badge variant="default">Live Data</Badge>
                </CardContent>
              </Card>
              <Card variant="glow">
                <CardHeader>
                  <CardTitle>Glow Card</CardTitle>
                  <CardDescription>Lime border glow for featured content.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Badge variant="success" dot>Shortlisted</Badge>
                </CardContent>
              </Card>
            </div>
          </SECTION>

          {/* ── AVATAR ── */}
          <SECTION title="Avatars">
            <div className="flex items-end gap-4 p-4 bg-card rounded-xl border border-border">
              {["sm", "md", "lg", "xl"].map((sz) => (
                <div key={sz} className="flex flex-col items-center gap-2">
                  <Avatar size={sz}>
                    <AvatarFallback>KG</AvatarFallback>
                  </Avatar>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase">{sz}</span>
                </div>
              ))}
              <div className="flex flex-col items-center gap-2">
                <div className="relative">
                  <Avatar size="lg"><AvatarFallback>SR</AvatarFallback></Avatar>
                  <span className="absolute -bottom-1 -right-1"><VerifiedBadge size="sm" /></span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase">+Verified</span>
              </div>
            </div>
          </SECTION>

          {/* ── TABS ── */}
          <SECTION title="Tabs">
            <div className="p-4 bg-card rounded-xl border border-border">
              <Tabs defaultValue="overview">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
                  <TabsTrigger value="trials">Trials</TabsTrigger>
                </TabsList>
                <TabsContent value="overview">
                  <p className="text-sm text-muted-foreground">Overview tab content — athlete summary and key metrics.</p>
                </TabsContent>
                <TabsContent value="pipeline">
                  <p className="text-sm text-muted-foreground">Pipeline tab — Kanban stage management.</p>
                </TabsContent>
                <TabsContent value="trials">
                  <p className="text-sm text-muted-foreground">Trials tab — scheduled and historical trial records.</p>
                </TabsContent>
              </Tabs>
            </div>
          </SECTION>

          {/* ── SKELETON ── */}
          <SECTION title="Skeletons">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SkeletonCard />
              <div className="space-y-3 p-4 bg-card rounded-xl border border-border">
                <div className="flex gap-3 items-center">
                  <SkeletonAvatar size="lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            </div>
          </SECTION>

          {/* ── MODAL ── */}
          <SECTION title="Modal">
            <div className="p-4 bg-card rounded-xl border border-border flex gap-3">
              <Button variant="default" onClick={() => setModalOpen(true)}>Open Modal</Button>
            </div>
            <Modal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              title="Trial Invitation"
              subtitle="Review and respond to this trial request."
            >
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Scout Rahul Gupta has invited you to a trial session at Wankhede Stadium on Nov 12, 2026 at 09:00 AM.
                </p>
                <div className="flex gap-3 justify-end pt-2">
                  <Button variant="outline" onClick={() => setModalOpen(false)}>Decline</Button>
                  <Button variant="default" icon={Check} onClick={() => { setModalOpen(false); toast.success("Trial accepted!"); }}>
                    Accept
                  </Button>
                </div>
              </div>
            </Modal>
          </SECTION>

          {/* ── TOAST ── */}
          <SECTION title="Toast Notifications">
            <div className="flex flex-wrap gap-3 p-4 bg-card rounded-xl border border-border">
              <Button variant="default" onClick={() => toast.success("Trial accepted successfully!")}>Success Toast</Button>
              <Button variant="destructive" onClick={() => toast.error("Trial declined by athlete.")}>Error Toast</Button>
              <Button variant="outline" onClick={() => toast.warning("Reschedule pending approval.")}>Warning Toast</Button>
              <Button variant="ghost" onClick={() => toast.info("Pipeline stage updated.")}>Info Toast</Button>
            </div>
          </SECTION>

          {/* ── DOMAIN: PLAYER CARD ── */}
          <SECTION title="PlayerCard (Domain Component)">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              <motion.div variants={staggerItem}>
                <PlayerCard athlete={SAMPLE_ATHLETE} />
              </motion.div>
              <motion.div variants={staggerItem}>
                <PlayerCard
                  athlete={{
                    name: "Priya Sharma",
                    sport: "Cricket",
                    position: "Opener",
                    ageGroup: "U-19",
                    location: "Delhi, India",
                    isVerified: false,
                    stats: [
                      { label: "Avg", value: "68.4", unit: null },
                      { label: "SR", value: "132", unit: null },
                    ],
                  }}
                />
              </motion.div>
              <motion.div variants={staggerItem}>
                <PlayerCard loading />
              </motion.div>
            </motion.div>
          </SECTION>

        </main>
      </div>
    </TooltipProvider>
  );
}
