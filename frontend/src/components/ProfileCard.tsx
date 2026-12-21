import { Github, Linkedin, Twitter, MapPin, Building2, GraduationCap, Star } from "lucide-react";
import { Profile } from "@/lib/types";

export function ProfileCard({ profile }: { profile: Profile | null }) {
  if (!profile) {
    return <div className="card"><p className="text-muted text-sm">Profile unavailable.</p></div>;
  }
  return (
    <div className="card">
      <div className="flex gap-5 items-center">
        {profile.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatar} alt={profile.username} className="w-20 h-20 rounded-2xl object-cover border border-line" />
        ) : (
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-panel2 to-panel border border-line" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-xl font-semibold text-white tracking-tight truncate">
              {profile.realName || profile.username}
            </h1>
            <span className="text-muted text-sm">@{profile.username}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
            {profile.country && <Meta icon={MapPin}>{profile.country}</Meta>}
            {profile.company && <Meta icon={Building2}>{profile.company}</Meta>}
            {profile.school && <Meta icon={GraduationCap}>{profile.school}</Meta>}
            {profile.ranking !== null && <Meta icon={Star}>Rank #{profile.ranking.toLocaleString()}</Meta>}
            {profile.reputation !== null && profile.reputation > 0 && <span>Rep {profile.reputation.toLocaleString()}</span>}
          </div>
          <div className="mt-2.5 flex gap-2">
            {profile.githubUrl && <IconLink href={profile.githubUrl} icon={Github} />}
            {profile.twitterUrl && <IconLink href={profile.twitterUrl} icon={Twitter} />}
            {profile.linkedinUrl && <IconLink href={profile.linkedinUrl} icon={Linkedin} />}
          </div>
        </div>
      </div>
      {profile.aboutMe && (
        <p className="mt-4 pt-4 border-t border-hairline text-sm text-slate-300 leading-relaxed whitespace-pre-line line-clamp-3">
          {profile.aboutMe}
        </p>
      )}
    </div>
  );
}

function Meta({ icon: Icon, children }: { icon: React.ComponentType<{ size?: number }>; children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1"><Icon size={12} /> {children}</span>;
}

function IconLink({ href, icon: Icon }: { href: string; icon: React.ComponentType<{ size?: number }> }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="w-7 h-7 rounded-md border border-line text-muted hover:text-white hover:border-subtle inline-flex items-center justify-center transition"
    >
      <Icon size={14} />
    </a>
  );
}
