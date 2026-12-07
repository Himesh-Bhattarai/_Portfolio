import { Mail, MapPin, Phone } from 'lucide-react';

export default function Contact({ data }) {
  return (
    <section id="contact" className="px-6 lg:px-12 xl:px-16 py-20 bg-[--panel] text-[--page-fg]">
      <div className="max-w-[1440px] mx-auto space-y-4">
        <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[--line] bg-[--chip-bg] px-3 py-1 text-xs font-mono text-[--muted]">
          Let's Connect
        </p>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">Have an idea or an opportunity? Let's talk.</h2>
        <p className="text-[--muted] max-w-xl">
          Whether it's a full-time role, freelance project, or collaboration, I'd love to hear about it. I'll get back to you as soon as I can.
        </p>
        <div className="space-y-3 text-sm text-[--muted]">
          {data?.email && (
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[--accent]" />
              <a href={`mailto:${data.email}`} className="hover:text-[--page-fg]">{data.email}</a>
            </div>
          )}
          {data?.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-[--accent]" />
              <a href={`tel:${data.phone}`} className="hover:text-[--page-fg]">{data.phone}</a>
            </div>
          )}
          {data?.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[--accent]" />
              <span>{data.location}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
