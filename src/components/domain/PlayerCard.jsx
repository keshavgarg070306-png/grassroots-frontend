import React from "react";
import { MapPin, User } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/Badge";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/Avatar";
import { SkeletonCard } from "../ui/Skeleton";
import { VerifiedBadge } from "./VerifiedBadge";
import { cardHoverVariants } from "../../motion/variants";

/**
 * PlayerCard — Sports recruitment card presenting an athlete's profile.
 *
 * Props:
 *   athlete      — { id, name, sport, position, ageGroup, location, photoUrl,
 *                    stats: [{label, value, unit}] (max 3),
 *                    isVerified }
 *   onClick      — card click handler
 *   loading      — show skeleton state
 *   className
 */
export function PlayerCard({ athlete, onClick, loading = false, className }) {
  if (loading) return <SkeletonCard />;

  const {
    name = "Unknown Athlete",
    sport = "",
    position = "",
    ageGroup = "",
    location = "",
    photoUrl,
    stats = [],
    isVerified = false,
  } = athlete ?? {};

  // Initials for AvatarFallback
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <motion.article
      variants={cardHoverVariants}
      initial="rest"
      whileHover="hover"
      onClick={onClick}
      className={cn(
        "relative flex flex-col gap-4 rounded-xl p-5 cursor-pointer",
        "bg-card border border-border shadow-sm",
        "transition-colors duration-200 hover:border-primary/30",
        className
      )}
      aria-label={`Athlete card: ${name}`}
    >
      {/* Header: Avatar + name + verified */}
      <div className="flex items-start gap-4">
        <Avatar size="lg">
          {photoUrl && <AvatarImage src={photoUrl} alt={name} />}
          <AvatarFallback>{initials || <User size={22} />}</AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-heading font-semibold text-base text-foreground leading-tight truncate">
              {name}
            </h3>
            {isVerified && <VerifiedBadge size="sm" />}
          </div>
          <p className="text-sm text-muted-foreground mt-0.5 truncate">
            {[sport, position].filter(Boolean).join(" · ")}
            {ageGroup && (
              <span className="text-xs ml-1 opacity-70">({ageGroup})</span>
            )}
          </p>
          {location && (
            <p className="flex items-center gap-1 text-xs text-muted-foreground mt-1 truncate">
              <MapPin size={11} className="flex-shrink-0" />
              {location}
            </p>
          )}
        </div>
      </div>

      {/* Stats row — up to 3 chips */}
      {stats.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {stats.slice(0, 3).map((s, i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center px-3 py-1.5 rounded-lg bg-muted border border-border min-w-[52px]"
            >
              <span className="font-heading font-bold text-sm text-foreground leading-none">
                {s.value}
                {s.unit && (
                  <span className="text-[10px] font-sans text-muted-foreground ml-0.5">
                    {s.unit}
                  </span>
                )}
              </span>
              <span className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wider leading-none">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Sport badge */}
      {sport && (
        <div className="absolute top-4 right-4">
          <Badge variant="default" className="text-[10px] px-2 py-0.5">
            {sport}
          </Badge>
        </div>
      )}
    </motion.article>
  );
}

export default PlayerCard;
