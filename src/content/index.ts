import achievementsJson from '@content/achievements.json';
import archiveJson from '@content/archive.json';
import experienceJson from '@content/experience.json';
import profileJson from '@content/profile.json';
import projectsJson from '@content/projects.json';
import publicationsJson from '@content/publications.json';
import writingJson from '@content/writing.json';
import {
  achievementsSchema,
  archiveSchema,
  experienceSchema,
  profileSchema,
  projectsSchema,
  publicationsSchema,
  writingSchema,
} from './schema';

/**
 * All site content, validated at import time.
 * A content mistake fails `next build`, the tests and the pre-commit hook,
 * with the file and field in the error, instead of shipping a broken page.
 */
export const profile = profileSchema.parse(profileJson);
export const experience = experienceSchema.parse(experienceJson);
export const projects = projectsSchema.parse(projectsJson);
export const publications = publicationsSchema.parse(publicationsJson);
export const writing = writingSchema.parse(writingJson);
export const archive = archiveSchema.parse(archiveJson);
export const achievements = achievementsSchema.parse(achievementsJson);

export const content = {
  profile,
  experience,
  projects,
  publications,
  writing,
  archive,
  achievements,
} as const;

export type {
  Achievement,
  ArchiveItem,
  Link,
  Profile,
  Project,
  Publication,
  Role,
  Video,
  Writing,
} from './schema';
