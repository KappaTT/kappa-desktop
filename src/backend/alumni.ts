import { ENDPOINTS, METHODS, TResponse, makeAuthorizedRequest, pass, fail } from '@backend/backend';
import { TUser } from '@backend/auth';
import { log } from '@services/logService';

export type TJobType = 'Internship' | 'Co-op' | 'Full-time' | 'Part-time' | 'Research';

export interface TAlumniJob {
  company: string;
  companyKey: string;
  title: string;
  type: TJobType | null;
  start: string;
  end: string;
  current: boolean;
}

export interface TAlumniMajor {
  code: string | null;
  name: string;
  department: string | null;
}

export interface TAlumniContact {
  email: string;
  phone: string;
  linkedIn: string;
}

export interface TAlumnus {
  recordId: string;
  name: string;
  gradYear: string;
  gradTerm: string;
  pledgeClass: string;
  major: TAlumniMajor | null;
  location: string;
  doNotContact: boolean;
  contact: TAlumniContact | null;
  jobs: TAlumniJob[];
}

export interface TMajorTableEntry {
  code: string;
  name: string;
  department: string | null;
  aliasKeys: string[];
}

export interface TGetAlumniPayload {
  user: TUser;
}

interface TGetAlumniRequestResponse {
  alumni: TAlumnus[];
  majors: TMajorTableEntry[];
  lastSyncedAt: string | null;
  contactVisible: boolean;
}

interface TGetAlumniResponse extends TResponse {
  data?: TGetAlumniRequestResponse;
}

/**
 * Get every alum along with the major short-form table.
 */
export const getAlumni = async (payload: TGetAlumniPayload): Promise<TGetAlumniResponse> => {
  try {
    const response = await makeAuthorizedRequest<TGetAlumniRequestResponse>(
      ENDPOINTS.GET_ALUMNI(),
      METHODS.GET_ALUMNI,
      {},
      payload.user.sessionToken
    );

    log('Get alumni response', response.code);

    if (!response.success) {
      return fail({}, response.error?.message || 'issue connecting to the server', 500);
    } else if (response.code !== 200) {
      if (response.code === 401) {
        return fail({}, 'your credentials were invalid or have expired', response.code);
      }

      return fail({}, response.error?.message, response.code);
    }

    return pass({
      alumni: response.data.alumni,
      majors: response.data.majors,
      lastSyncedAt: response.data.lastSyncedAt,
      contactVisible: response.data.contactVisible
    });
  } catch (error) {
    log(error);
    return fail({}, "that wasn't supposed to happen", -1);
  }
};
