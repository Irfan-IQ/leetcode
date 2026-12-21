import { Github, Linkedin, Twitter, MapPin, Building2, GraduationCap } from "lucide-react";
import { Profile } from "@/lib/types";

export function ProfileCard({ profile }: { profile: Profile | null }) {
  if (!profile) {
    return <div className="card"><p className="text-muted">Profile unavailable.</p></div>;
  }
  return (
    <div className="card flex gap-5 items-center">
      {profile.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={profile.avatar} alt={profile.username} className="w-24 h-24 rounded-2xl object-cover border border-line" />
      ) : (
        <div className="w-24 h-24 rounded-2xl bg-panel2 border border-line" />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-2xl font-semibold text-white truncate">
            {profile.realName || profile.username}
          </h1>
          <span className="text-muted">@{profile.username}</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted">
          {profile.country && <span className="inline-flex items-center gap-1"><MapPin size={14} /> {profile.country}</span>}
          {profile.company && <span className="inline-flex items-center gap-1"><Building2 size={14} /> {profile.company}</span>}
          {profile.school && <span className="inline-flex items-center gap-1"><GraduationCap size={14} /> {profile.school}</span>}
          {profile.ranking !== null && <span>Ranking #{profile.ranking.toLocaleString()}</span>}
          {profile.reputation !== null && <span>Reputation {profile.reputation}</span>}
        </div>
        <div className="mt-3 flex gap-3">
          {profile.githubUrl && <a className="text-muted hover:text-white" href={profile.githubUrl} target="_blank" rel="noreferrer"><Github size={18} /></a>}
          {profile.twitterUrl && <a className="text-muted hover:text-white" href={profile.twitterUrl} target="_blank" rel="noreferrer"><Twitter size={18} /></a>}
          {profile.linkedinUrl && <a className="text-muted hover:text-white" href={profile.linkedinUrl} target="_blank" rel="noreferrer"><Linkedin size={18} /></a>}
        </div>
      </div>
    </div>
  );
}
