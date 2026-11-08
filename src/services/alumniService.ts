import { TAlumnus, TAlumniJob } from '@backend/alumni';

export type TAlumniSearchMode = 'COMPANY' | 'PERSON' | 'MAJOR';

export interface TCompanyMatch {
  alum: TAlumnus;
  job: TAlumniJob;
}

export interface TCompanyResult {
  company: string;
  companyKey: string;
  peopleCount: number;
  matches: TCompanyMatch[];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Loose key for comparing names and companies, matching the backend's company key: lowercase letters and digits
 * only, with "&" read as "and". "Burns & McDonnell" and "burns and mcdonnell" both become "burnsandmcdonnell".
 */
export const toSearchKey = (text: string) =>
  (text || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');

/**
 * Majors keep "+" so "CS+X" and "CS" stay different.
 */
const toMajorKey = (text: string) =>
  (text || '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9+]/g, '');

/**
 * Most recent job first: current, then latest end date, then latest start date.
 */
const compareMatches = (a: TCompanyMatch, b: TCompanyMatch) => {
  if (a.job.current !== b.job.current) return a.job.current ? -1 : 1;
  if (a.job.end !== b.job.end) return a.job.end < b.job.end ? 1 : -1;
  if (a.job.start !== b.job.start) return a.job.start < b.job.start ? 1 : -1;

  return a.alum.name.localeCompare(b.alum.name);
};

/**
 * Every company anyone has worked or interned at, with each position held there. With a blank query this lists
 * every company (most alumni first) so members can browse.
 */
export const searchByCompany = (alumni: TAlumnus[], query: string): TCompanyResult[] => {
  const queryKey = toSearchKey(query);
  const companies = new Map<string, TCompanyResult>();

  for (const alum of alumni) {
    for (const job of alum.jobs) {
      if (job.companyKey === '' || !job.companyKey.includes(queryKey)) continue;

      if (!companies.has(job.companyKey)) {
        companies.set(job.companyKey, {
          company: job.company,
          companyKey: job.companyKey,
          peopleCount: 0,
          matches: []
        });
      }

      companies.get(job.companyKey).matches.push({ alum, job });
    }
  }

  const results = Array.from(companies.values());

  for (const result of results) {
    result.matches.sort(compareMatches);
    result.peopleCount = new Set(result.matches.map((match) => match.alum.recordId)).size;
  }

  // an exact company match goes first, then the companies with the most alumni
  return results.sort((a, b) => {
    if ((a.companyKey === queryKey) !== (b.companyKey === queryKey)) return a.companyKey === queryKey ? -1 : 1;
    if (a.peopleCount !== b.peopleCount) return b.peopleCount - a.peopleCount;

    return a.company.localeCompare(b.company);
  });
};

/**
 * Alumni whose name contains the query. A blank query lists everyone alphabetically.
 */
export const searchByPerson = (alumni: TAlumnus[], query: string): TAlumnus[] => {
  const queryKey = toSearchKey(query);

  return alumni
    .filter((alum) => toSearchKey(alum.name).includes(queryKey))
    .sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Alumni of a major, searched by short form ("MechE"), department ("ECE" also finds EE and CompE), or part of
 * the full name ("mechanical"). Newest grads first.
 */
export const searchByMajor = (alumni: TAlumnus[], query: string): TAlumnus[] => {
  const queryKey = toMajorKey(query);

  if (queryKey === '') {
    return [];
  }

  return alumni
    .filter((alum) => {
      if (!alum.major) return false;

      const { code, department, name } = alum.major;

      return (
        toMajorKey(code) === queryKey ||
        toMajorKey(department) === queryKey ||
        (queryKey.length >= 3 && toMajorKey(name).includes(queryKey))
      );
    })
    .sort((a, b) => (b.gradYear || '').localeCompare(a.gradYear || '') || a.name.localeCompare(b.name));
};

const formatJobDate = (date: string) => {
  const [year, month] = date.split('-');
  const monthIndex = parseInt(month, 10) - 1;

  return MONTHS[monthIndex] ? `${MONTHS[monthIndex]} ${year}` : year;
};

/**
 * "Jun 2022 – Present", "2019 – 2021", or "" when the sheet has no dates (jobs from the master columns).
 */
export const formatJobDates = (job: TAlumniJob) => {
  if (job.start === '' && job.end === '') {
    return '';
  }

  const start = job.start === '' ? '?' : formatJobDate(job.start);
  const end = job.current ? 'Present' : job.end === '' ? '?' : formatJobDate(job.end);

  return `${start} – ${end}`;
};

/**
 * "Spring 2021", or just the year when the term is unknown.
 */
export const formatGraduation = (alum: TAlumnus) =>
  [alum.gradTerm, alum.gradYear].filter((part) => part && part !== '').join(' ');

export const getCurrentJobs = (alum: TAlumnus) => alum.jobs.filter((job) => job.current);

export const getPastJobs = (alum: TAlumnus) => alum.jobs.filter((job) => !job.current);
