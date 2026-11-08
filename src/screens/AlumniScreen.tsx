import React from 'react';
import { NavigationProp } from '@react-navigation/native';

import ScreenContent from '@components/ScreenContent';
import Content from '@screens/content/AlumniContent';

const AlumniScreen: React.FC<{
  navigation: NavigationProp<any, 'Alumni'>;
}> = ({ navigation }) => {
  return <ScreenContent navigation={navigation} Content={Content} />;
};

export default AlumniScreen;
