import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

import { theme } from '@constants';
import { TAlumnus } from '@backend/alumni';
import { formatGraduation, getCurrentJobs, getPastJobs } from '@services/alumniService';
import AlumniContact from '@components/AlumniContact';
import AlumniJob from '@components/AlumniJob';

/**
 * An alum's details: who they are, how to reach them, and their jobs (current first, then everything before).
 * `compact` shows only current jobs, for long lists like a whole major.
 */
const AlumniCard: React.FC<{ alum: TAlumnus; compact?: boolean }> = ({ alum, compact = false }) => {
  const currentJobs = React.useMemo(() => getCurrentJobs(alum), [alum]);
  const pastJobs = React.useMemo(() => getPastJobs(alum), [alum]);

  const details = [alum.major?.code || alum.major?.name, formatGraduation(alum), alum.location]
    .filter((detail) => detail && detail !== '')
    .join('  ·  ');

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{alum.name}</Text>
      {details !== '' && <Text style={styles.details}>{details}</Text>}

      <AlumniContact alum={alum} />

      {currentJobs.length === 0 && pastJobs.length === 0 && <Text style={styles.empty}>No jobs recorded yet</Text>}

      {currentJobs.map((job, index) => (
        <AlumniJob key={`current-${index}`} job={job} />
      ))}

      {!compact && pastJobs.length > 0 && (
        <React.Fragment>
          <Text style={styles.sectionLabel}>Previously</Text>
          {pastJobs.map((job, index) => (
            <AlumniJob key={`past-${index}`} job={job} />
          ))}
        </React.Fragment>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    paddingVertical: 12,
    borderBottomColor: theme.COLORS.LIGHT_BORDER,
    borderBottomWidth: 1
  },
  name: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 16,
    color: theme.COLORS.BLACK
  },
  details: {
    fontFamily: 'OpenSans',
    fontSize: 13,
    color: theme.COLORS.GRAY
  },
  sectionLabel: {
    marginTop: 12,
    fontFamily: 'OpenSans-Bold',
    fontSize: 11,
    color: theme.COLORS.GRAY,
    textTransform: 'uppercase'
  },
  empty: {
    marginTop: 8,
    fontFamily: 'OpenSans',
    fontSize: 13,
    color: theme.COLORS.GRAY
  }
});

export default AlumniCard;
