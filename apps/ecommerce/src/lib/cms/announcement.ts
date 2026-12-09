import type { Global } from '@/lib/cms/strapi.generated'

/** Global.AnnouncementBar trimmed; '' (empty/null) means the bar is hidden on purpose. */
export const mapAnnouncement = (entity: Pick<Global, 'AnnouncementBar'>): string =>
  entity.AnnouncementBar?.trim() ?? ''
