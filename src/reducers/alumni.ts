import moment from 'moment';

import { setGlobalError } from '@services/kappaService';
import { TLoadHistory } from '@backend/kappa';
import { TAlumnus, TMajorTableEntry } from '@backend/alumni';
import { SIGN_OUT } from '@reducers/auth';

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
  lastSyncedAt: null
};

export default (state = initialState, action: any): TAlumniState => {
  switch (action.type) {
    case GET_ALUMNI:
      return {
        ...state,
        isGettingAlumni: true,
        getAlumniError: false,
        getAlumniErrorMessage: ''
      };
    case GET_ALUMNI_SUCCESS:
      return {
        ...state,
        isGettingAlumni: false,
        loadHistory: {
          ...state.loadHistory,
          alumni: moment()
        },
        alumniArray: action.alumni,
        majorTable: action.majors,
        lastSyncedAt: action.lastSyncedAt
      };
    case GET_ALUMNI_FAILURE:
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
