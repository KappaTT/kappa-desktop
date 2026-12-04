import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Linking } from 'react-native';

import { theme } from '@constants';
import { TAlumnus } from '@backend/alumni';
import Icon from '@components/Icon';

const ContactLink: React.FC<{ icon: string; label: string; url: string }> = ({ icon, label, url }) => {
  const onPress = React.useCallback(() => {
    Linking.openURL(url);
  }, [url]);

  return (
    <TouchableOpacity style={styles.link} activeOpacity={0.6} onPress={onPress}>
      <Icon family="Feather" name={icon} size={14} color={theme.COLORS.PRIMARY} />
      <Text style={styles.linkText} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

/**
 * Email, phone and LinkedIn for an alum. Do-not-contact alumni come from the server without contact details,
 * so they get a note instead.
 */
const AlumniContact: React.FC<{ alum: TAlumnus }> = ({ alum }) => {
  if (alum.doNotContact || !alum.contact) {
    return <Text style={styles.doNotContact}>Prefers not to be contacted</Text>;
  }

  const { email, phone, linkedIn } = alum.contact;

  if (!email && !phone && !linkedIn) {
    return <Text style={styles.doNotContact}>No contact info yet</Text>;
  }

  return (
    <View style={styles.container}>
      {email !== '' && <ContactLink icon="mail" label={email} url={`mailto:${email}`} />}
      {phone !== '' && <ContactLink icon="phone" label={phone} url={`tel:${phone.replace(/[^\d+]/g, '')}`} />}
      {linkedIn !== '' && <ContactLink icon="linkedin" label="LinkedIn" url={linkedIn} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginTop: 4
  },
  linkText: {
    marginLeft: 4,
    fontFamily: 'OpenSans',
    fontSize: 13,
    color: theme.COLORS.PRIMARY
  },
  doNotContact: {
    marginTop: 4,
    fontFamily: 'OpenSans',
    fontStyle: 'italic',
    fontSize: 13,
    color: theme.COLORS.GRAY
  }
});

export default AlumniContact;
