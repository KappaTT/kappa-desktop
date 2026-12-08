import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Linking, Platform } from 'react-native';
import { useSelector } from 'react-redux';

import { TRedux } from '@reducers';
import { theme } from '@constants';
import { TAlumnus } from '@backend/alumni';
import Icon from '@components/Icon';

// loose enough for "(217) 555-0100" and "+44 20 7946 0958", strict enough to leave a note like "ask Dan" as text
const PHONE_PATTERN = /^\+?[\d\s().-]{7,}$/;

/**
 * One way to reach an alum. Without a `url` (the sheet had something other than an email or phone number in the
 * column) it's shown as plain text.
 */
const ContactLink: React.FC<{ icon: string; label: string; url?: string }> = ({ icon, label, url }) => {
  const onPress = React.useCallback(() => {
    if (!url) return;

    // mailto: and tel: hand off to the mail or phone app, a web page gets its own tab
    if (Platform.OS === 'web' && !url.startsWith('mailto:') && !url.startsWith('tel:')) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      Linking.openURL(url);
    }
  }, [url]);

  if (!url) {
    return (
      <View style={styles.link}>
        <Icon family="Feather" name={icon} size={14} color={theme.COLORS.GRAY} />
        <Text style={styles.plainText} numberOfLines={1}>
          {label}
        </Text>
      </View>
    );
  }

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
 * so they get a note instead, as does everyone when the signed-in user isn't allowed to see contact details.
 */
const AlumniContact: React.FC<{ alum: TAlumnus }> = ({ alum }) => {
  const contactVisible = useSelector((state: TRedux) => state.alumni.contactVisible);

  // checked first so a PNM, who gets no contact details for anyone, can't tell who opted out
  if (!contactVisible) {
    return <Text style={styles.doNotContact}>Contact details are shared with brothers only</Text>;
  }

  if (alum.doNotContact || !alum.contact) {
    return <Text style={styles.doNotContact}>Prefers not to be contacted</Text>;
  }

  const { email, phone, linkedIn } = alum.contact;

  if (!email && !phone && !linkedIn) {
    return <Text style={styles.doNotContact}>No contact info yet</Text>;
  }

  return (
    <View style={styles.container}>
      {email !== '' && (
        <ContactLink icon="mail" label={email} url={email.includes('@') ? `mailto:${email}` : undefined} />
      )}
      {phone !== '' && (
        <ContactLink
          icon="phone"
          label={phone}
          url={PHONE_PATTERN.test(phone) ? `tel:${phone.replace(/[^\d+]/g, '')}` : undefined}
        />
      )}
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
  plainText: {
    marginLeft: 4,
    fontFamily: 'OpenSans',
    fontSize: 13,
    color: theme.COLORS.DARK_GRAY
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
