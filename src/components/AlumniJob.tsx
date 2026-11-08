import React from 'react';
import { StyleSheet, View, Text } from 'react-native';

import { theme } from '@constants';
import { TAlumniJob } from '@backend/alumni';
import { formatJobDates } from '@services/alumniService';

/**
 * One position: the title (or company, when listed under a person), job type, dates, and whether it's current.
 */
const AlumniJob: React.FC<{ job: TAlumniJob; showCompany?: boolean }> = ({ job, showCompany = true }) => {
  const dates = formatJobDates(job);
  const heading = showCompany ? job.company : job.title || 'Position not listed';
  const subheading = showCompany ? job.title : '';

  return (
    <View style={styles.container}>
      <View style={styles.headingRow}>
        <Text style={styles.heading}>{heading}</Text>
        {job.current && (
          <View style={[styles.tag, styles.currentTag]}>
            <Text style={[styles.tagText, styles.currentTagText]}>Current</Text>
          </View>
        )}
        {job.type !== null && (
          <View style={styles.tag}>
            <Text style={styles.tagText}>{job.type}</Text>
          </View>
        )}
      </View>

      {subheading !== '' && <Text style={styles.subheading}>{subheading}</Text>}
      {dates !== '' && <Text style={styles.dates}>{dates}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8
  },
  headingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  heading: {
    marginRight: 8,
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 14,
    color: theme.COLORS.BLACK
  },
  subheading: {
    fontFamily: 'OpenSans',
    fontSize: 13,
    color: theme.COLORS.DARK_GRAY
  },
  dates: {
    fontFamily: 'OpenSans',
    fontSize: 12,
    color: theme.COLORS.GRAY
  },
  tag: {
    marginRight: 6,
    paddingHorizontal: 6,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    backgroundColor: theme.COLORS.SUPER_LIGHT_BLUE_GRAY,
    borderColor: theme.COLORS.LIGHT_BORDER,
    borderWidth: 1
  },
  tagText: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 10,
    color: theme.COLORS.DARK_GRAY,
    textTransform: 'uppercase'
  },
  currentTag: {
    backgroundColor: theme.COLORS.PRIMARY_GREEN,
    borderColor: theme.COLORS.PRIMARY_GREEN
  },
  currentTagText: {
    color: theme.COLORS.WHITE
  }
});

export default AlumniJob;
