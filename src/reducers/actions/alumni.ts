import { Alumni } from '@backend';
import { TUser } from '@backend/auth';
import { GET_ALUMNI, GET_ALUMNI_SUCCESS, GET_ALUMNI_FAILURE, CLEAR_GLOBAL_ERROR_MESSAGE } from '@reducers/alumni';

/**
 * Clear the global error message.
 */
export const clearGlobalError = () => {
  return {
    type: CLEAR_GLOBAL_ERROR_MESSAGE
  };
};

/**
 * Is getting the alumni.
 */
const gettingAlumni = () => {
  return {
    type: GET_ALUMNI
  };
};

/**
 * Finished getting the alumni successfully.
 */
const getAlumniSuccess = (data) => {
  return {
    type: GET_ALUMNI_SUCCESS,
    alumni: data.alumni,
    majors: data.majors,
    lastSyncedAt: data.lastSyncedAt,
    contactVisible: data.contactVisible
  };
};

/**
 * Finished getting the alumni with an error.
 */
const getAlumniFailure = (error) => {
  return {
    type: GET_ALUMNI_FAILURE,
    error
  };
};

/**
 * Get every alum and the major short-form table.
 */
export const getAlumni = (user: TUser) => {
  return (dispatch) => {
    dispatch(gettingAlumni());

    Alumni.getAlumni({ user }).then((res) => {
      if (res.success) {
        dispatch(getAlumniSuccess(res.data));
      } else {
        dispatch(getAlumniFailure(res.error));
      }
    });
  };
};
