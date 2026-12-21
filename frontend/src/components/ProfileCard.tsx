import { Github, Linkedin, Twitter, MapPin, Building2, GraduationCap, Star, type LucideIcon } from "lucide-react";
import { Profile } from "@/lib/types";

export function ProfileCard({ profile }: { profile: Profile | null }) {
  if (!profile) {
    return (
      <div className="card">
        <p className="text-muted text-sm">Profile unavailable.</p>
      </div>
    );
  }
  return (
    <div className="card overflow-hidden">
      <div
        className="absolute -top-16 -right-16 w-64 h-64 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(182,243,107,0.06) 0%, transparent 70%)" }}
      />
      <div className="relative flex flex-col sm:flex-row gap-5 items-start sm:items-center">
        {profile.avatar ? (
          <img
            src={profile.avatar}
            alt={profile.username}
            className="w-20 h-20 rounded-2xl object-cover border border-line-strong shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-accent-grad text-[#080B0A] flex items-center justify-center font-display text-2xl font-bold shrink-0">
            {profile.username.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-ink tracking-tight truncate">
              {profile.realName || profile.username}
            </h2>
            <span className="text-muted text-sm font-mono">@{profile.username}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
            {profile.country && <Meta icon={MapPin}>{profile.country}</Meta>}
            {profile.company && <Meta icon={Building2}>{profile.company}</Meta>}
            {profile.school && <Meta icon={GraduationCap}>{profile.school}</Meta>}
            {profile.ranking !== null && (
              <Meta icon={Star}>Rank #{profile.ranking.toLocaleString()}</Meta>
            )}
            {profile.reputation !== null && profile.reputation > 0 && (
              <span className="font-mono">Rep {profile.reputation.toLocaleString()}</span>
            )}
          </div>
          {(profile.githubUrl || profile.twitterUrl || profile.linkedinUrl) && (
            <div className="mt-3 flex gap-2">
              {profile.githubUrl && <IconLink href={profile.githubUrl} icon={Github} />}
              {profile.twitterUrl && <IconLink href={profile.twitterUrl} icon={Twitter} />}
              {profile.linkedinUrl && <IconLink href={profile.linkedinUrl} icon={Linkedin} />}
            </div>
          )}
        </div>
      </div>
      {profile.aboutMe && (
        <p className="relative mt-4 pt-4 border-t border-hairline text-sm text-ink/80 leading-relaxed whitespace-pre-line line-clamp-3">
          {profile.aboutMe}
        </p>
      )}
    </div>
  );
}

function Meta({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon size={12} className="text-subtle" /> {children}
    </span>
  );
}

function IconLink({ href, icon: Icon }: { href: string; icon: LucideIcon }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="w-8 h-8 rounded-lg border border-line bg-bg-secondary text-muted hover:text-accent hover:border-line-strong inline-flex items-center justify-center transition-colors"
    >
      <Icon size={14} />
    </a>
  );
}
