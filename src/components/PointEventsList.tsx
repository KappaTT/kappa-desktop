import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import moment from 'moment';

import { TRedux } from '@reducers';
import { _kappa } from '@reducers/actions';
import { theme } from '@constants';
import { getPointEventsByCategory, getCategoryLongName } from '@services/kappaService';

/**
 * The events that earned a user points in a given category. Admins (privileged users) can view anyone's events,
 * everyone else only their own; the backend enforces the same rule on the attendance and points endpoints.
 */
const PointEventsList: React.FC<{ email: string; category: string }> = ({ email, category }) => {
  const user = useSelector((state: TRedux) => state.auth.user);
  const loadHistory = useSelector((state: TRedux) => state.kappa.loadHistory);
  const events = useSelector((state: TRedux) => state.kappa.events);
  const records = useSelector((state: TRedux) => state.kappa.records);
  const isGettingAttendance = useSelector((state: TRedux) => state.kappa.isGettingAttendance);
  const getAttendanceError = useSelector((state: TRedux) => state.kappa.getAttendanceError);
  const isGettingEvents = useSelector((state: TRedux) => state.kappa.isGettingEvents);
  const getEventsError = useSelector((state: TRedux) => state.kappa.getEventsError);

  // `records` can hold a partial subset of a user's attendance (e.g. after an admin opens one event on the Events
  // page), and the loading/error flags are shared app-wide, so only list events once this user's own attendance and
  // the full event list have loaded. These keys are only ever set on a successful load.
  const attendanceLoaded = loadHistory.hasOwnProperty(`user-${email}`);
  const eventsLoaded = loadHistory.hasOwnProperty('events');

  const dispatch = useDispatch();

  // A failed request leaves the shared error flag set, which stops the screens from retrying on their own
  const onPressRetry = React.useCallback(() => {
    if (!attendanceLoaded && !isGettingAttendance) dispatch(_kappa.getUserAttendance(user, email, true));
    if (!eventsLoaded && !isGettingEvents) dispatch(_kappa.getEvents(user));
  }, [attendanceLoaded, isGettingAttendance, eventsLoaded, isGettingEvents, dispatch, user, email]);

  if (user.privileged !== true && email !== user.email) return null;

  let body: React.ReactNode;

  if (!attendanceLoaded || !eventsLoaded) {
    const failed =
      (!attendanceLoaded && getAttendanceError && !isGettingAttendance) ||
      (!eventsLoaded && getEventsError && !isGettingEvents);

    body = failed ? (
      <TouchableOpacity activeOpacity={0.6} onPress={onPressRetry} accessibilityRole="button">
        <Text style={styles.message}>
          Could not load events. <Text style={styles.retryText}>Try again</Text>
        </Text>
      </TouchableOpacity>
    ) : (
      <ActivityIndicator style={styles.loader} color={theme.COLORS.PRIMARY} />
    );
  } else {
    // Not memoized: the reducer mutates `records` (and `events` on edit) in place, so their references are not a
    // reliable signal that the data changed
    const pointEvents = getPointEventsByCategory(events, records, email, category);

    body =
      pointEvents.length === 0 ? (
        <Text style={styles.message}>No events with {getCategoryLongName(category)} points</Text>
      ) : (
        <View style={styles.eventList}>
          {pointEvents.map(({ event, points, excused }) => (
            <View key={event._id} style={styles.eventContainer}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventDetails}>
                {moment(event.start).format('M/D/Y')} · {points > 0 ? `+${points}` : points}
                {excused ? ' · Excused' : ''}
              </Text>
            </View>
          ))}
        </View>
      );
  }

  return (
    <React.Fragment>
      <Text style={styles.headerText}>{getCategoryLongName(category)} Events</Text>
      {body}
    </React.Fragment>
  );
};

const styles = StyleSheet.create({
  headerText: {
    marginTop: 16,
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 13,
    textTransform: 'uppercase',
    color: theme.COLORS.PRIMARY
  },
  loader: {
    alignSelf: 'flex-start'
  },
  message: {
    marginTop: 2,
    fontFamily: 'OpenSans',
    fontSize: 12
  },
  retryText: {
    fontFamily: 'OpenSans-SemiBold',
    color: theme.COLORS.PRIMARY
  },
  eventList: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  eventContainer: {
    marginRight: 16,
    height: 48,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start'
  },
  eventTitle: {
    fontFamily: 'OpenSans',
    fontSize: 16
  },
  eventDetails: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 13,
    color: theme.COLORS.GRAY,
    textTransform: 'uppercase'
  }
});

export default PointEventsList;
