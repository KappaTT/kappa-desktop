import moment from 'moment';

import { setGlobalError } from '@services/kappaService';
import { TLoadHistory } from '@backend/kappa';
import { TAlumnus, TMajorTableEntry } from '@backend/alumni';
import { SIGN_OUT } from '@reducers/auth';

export const CLEAR_GLOBAL_ERROR_MESSAGE = 'CLEAR_GLOBAL_ERROR_MESSAGE';
export const GET_ALUMNI = 'GET_ALUMNI';
export const GET_ALUMNI_SUCCESS = 'GET_ALUMNI_SUCCESS';
export const GET_ALUMNI_FAILURE = 'GET_ALUMNI_FAILURE';

export interface TAlumniState {
  globalErrorMessage: string;
  globalErrorCode: number;
  globalErrorDate: Date;

  isGettingAlumni: boolean;
  getAlumniError: boolean;
  getAlumniErrorMessage: string;

  loadHistory: TLoadHistory;
  alumniArray: TAlumnus[];
  majorTable: TMajorTableEntry[];
  lastSyncedAt: string | null;
  contactVisible: boolean;
}

const initialState: TAlumniState = {
  globalErrorMessage: '',
  globalErrorCode: 0,
  globalErrorDate: null,

  isGettingAlumni: false,
  getAlumniError: false,
  getAlumniErrorMessage: '',

  loadHistory: {},
  alumniArray: [],
  majorTable: [],
  lastSyncedAt: null,
  contactVisible: true
};

export default (state = initialState, action: any): TAlumniState => {
  switch (action.type) {
    case CLEAR_GLOBAL_ERROR_MESSAGE:
      return {
        ...state,
        globalErrorMessage: '',
        globalErrorCode: 0,
        globalErrorDate: null
      };
    case GET_ALUMNI:
      return {
        ...state,
        isGettingAlumni: true,
        getAlumniError: false,
        getAlumniErrorMessage: ''
      };
    case GET_ALUMNI_SUCCESS:
      // a response that lands after signing out would restore the previous session's alumni
      if (!state.isGettingAlumni) return state;

      return {
        ...state,
        isGettingAlumni: false,
        loadHistory: {
          ...state.loadHistory,
          alumni: moment()
        },
        alumniArray: action.alumni,
        majorTable: action.majors,
        lastSyncedAt: action.lastSyncedAt,
        // only an explicit false hides contact details, so an older backend without the flag changes nothing
        contactVisible: action.contactVisible !== false
      };
    case GET_ALUMNI_FAILURE:
      if (!state.isGettingAlumni) return state;

      return {
        ...state,
        isGettingAlumni: false,
        getAlumniError: true,
        getAlumniErrorMessage: action.error.message,
        ...setGlobalError(action.error.message, action.error.code)
      };
    case SIGN_OUT:
      // alumni contact details shouldn't outlive the session that was allowed to see them
      return initialState;
    default:
      return state;
  }
};
