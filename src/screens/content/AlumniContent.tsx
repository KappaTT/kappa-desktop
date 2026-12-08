import React from 'react';
import { StyleSheet, View, Text, ActivityIndicator, TouchableOpacity, FlatList, TextInput } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useIsFocused, NavigationProp } from '@react-navigation/native';
import moment from 'moment';

import { TRedux } from '@reducers';
import { _alumni, _nav } from '@reducers/actions';
import { TAlumnus, TMajorTableEntry } from '@backend/alumni';
import { theme } from '@constants';
import { HEADER_HEIGHT } from '@services/utils';
import { shouldLoad } from '@services/kappaService';
import {
  TAlumniSearchMode,
  TCompanyResult,
  searchByCompany,
  searchByMajor,
  searchByPerson
} from '@services/alumniService';
import { Header, Icon, AlumniCard, AlumniContact, AlumniJob } from '@components';

const MODES: { mode: TAlumniSearchMode; label: string; placeholder: string }[] = [
  { mode: 'COMPANY', label: 'Company', placeholder: 'Search a company, e.g. Texas Instruments' },
  { mode: 'PERSON', label: 'Person', placeholder: 'Search by name' },
  { mode: 'MAJOR', label: 'Major', placeholder: 'Search a major, e.g. MechE or ECE' }
];

const AlumniContent: React.FC<{
  navigation: NavigationProp<any, 'Alumni'>;
}> = ({ navigation }) => {
  const isFocused = useIsFocused();

  const user = useSelector((state: TRedux) => state.auth.user);
  const loadHistory = useSelector((state: TRedux) => state.alumni.loadHistory);
  const alumniArray = useSelector((state: TRedux) => state.alumni.alumniArray);
  const majorTable = useSelector((state: TRedux) => state.alumni.majorTable);
  const lastSyncedAt = useSelector((state: TRedux) => state.alumni.lastSyncedAt);
  const isGettingAlumni = useSelector((state: TRedux) => state.alumni.isGettingAlumni);
  const getAlumniError = useSelector((state: TRedux) => state.alumni.getAlumniError);
  const getAlumniErrorMessage = useSelector((state: TRedux) => state.alumni.getAlumniErrorMessage);

  const dispatch = useDispatch();
  const dispatchGetAlumni = React.useCallback(() => dispatch(_alumni.getAlumni(user)), [dispatch, user]);
  const dispatchSetSelectedPage = React.useCallback((routeName) => dispatch(_nav.setSelectedPage(routeName)), [
    dispatch
  ]);

  const [mode, setMode] = React.useState<TAlumniSearchMode>('COMPANY');
  const [searchText, setSearchText] = React.useState<string>('');

  const loadData = React.useCallback(
    (force: boolean) => {
      if (!isGettingAlumni && (force || (!getAlumniError && shouldLoad(loadHistory, 'alumni')))) dispatchGetAlumni();
    },
    [isGettingAlumni, getAlumniError, loadHistory, dispatchGetAlumni]
  );

  const onRefresh = React.useCallback(() => {
    loadData(true);
  }, [loadData]);

  React.useEffect(() => {
    if (isFocused && user.sessionToken) {
      loadData(false);
    }
  }, [isFocused, loadData, user.sessionToken]);

  React.useEffect(() => {
    if (isFocused) {
      dispatchSetSelectedPage('Alumni');
    }
  }, [dispatchSetSelectedPage, isFocused]);

  const onChangeMode = React.useCallback((newMode: TAlumniSearchMode) => {
    setMode(newMode);
    setSearchText('');
  }, []);

  const query = searchText.trim();
  const placeholder = MODES.find((option) => option.mode === mode).placeholder;

  const companyResults = React.useMemo(() => (mode === 'COMPANY' ? searchByCompany(alumniArray, query) : []), [
    alumniArray,
    mode,
    query
  ]);

  const personResults = React.useMemo(() => (mode === 'PERSON' ? searchByPerson(alumniArray, query) : []), [
    alumniArray,
    mode,
    query
  ]);

  const majorResults = React.useMemo(() => (mode === 'MAJOR' ? searchByMajor(alumniArray, majorTable, query) : []), [
    alumniArray,
    majorTable,
    mode,
    query
  ]);

  const summary = React.useMemo(() => {
    let text: string;

    if (mode === 'COMPANY') {
      text =
        query === ''
          ? `${companyResults.length} companies, click one to see who worked there`
          : `${companyResults.length} ${companyResults.length === 1 ? 'company' : 'companies'}`;
    } else if (mode === 'PERSON') {
      text = `${personResults.length} ${personResults.length === 1 ? 'alum' : 'alumni'}`;
    } else {
      text =
        query === ''
          ? 'Search by short form, click one below'
          : `${majorResults.length} ${majorResults.length === 1 ? 'alum' : 'alumni'}`;
    }

    return lastSyncedAt ? `${text}  ·  updated from the alumni sheet ${moment(lastSyncedAt).fromNow()}` : text;
  }, [companyResults.length, lastSyncedAt, majorResults.length, mode, personResults.length, query]);

  const renderCompanyListItem = ({ item }: { item: TCompanyResult }) => (
    <TouchableOpacity activeOpacity={0.4} onPress={() => setSearchText(item.company)}>
      <View style={styles.rowContainer}>
        <Text style={styles.rowTitle}>{item.company}</Text>
        <Text style={styles.rowCount}>
          {item.peopleCount} {item.peopleCount === 1 ? 'person' : 'people'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderCompanyResult = ({ item }: { item: TCompanyResult }) => (
    <View style={styles.companySection}>
      <View style={styles.rowContainer}>
        <Text style={styles.rowTitle}>{item.company}</Text>
        <Text style={styles.rowCount}>
          {item.peopleCount} {item.peopleCount === 1 ? 'person' : 'people'}
        </Text>
      </View>

      {item.matches.map(({ alum, jobs }) => (
        <View key={alum.recordId} style={styles.companyMatch}>
          <Text style={styles.matchName}>{alum.name}</Text>
          {jobs.map((job, index) => (
            <AlumniJob key={`job-${index}`} job={job} showCompany={false} />
          ))}
          <AlumniContact alum={alum} />
        </View>
      ))}
    </View>
  );

  const renderMajorTableItem = ({ item }: { item: TMajorTableEntry }) => (
    <TouchableOpacity activeOpacity={0.4} onPress={() => setSearchText(item.code)}>
      <View style={styles.rowContainer}>
        <Text style={styles.majorCode}>{item.code}</Text>
        <Text style={styles.majorName}>{item.name}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderAlum = ({ item }: { item: TAlumnus }) => <AlumniCard alum={item} compact={mode === 'MAJOR'} />;

  const emptyMessage = React.useMemo(() => {
    if (alumniArray.length === 0) {
      if (isGettingAlumni) return 'Loading alumni...';
      if (getAlumniErrorMessage) return getAlumniErrorMessage;
      if (loadHistory.alumni && lastSyncedAt === null) {
        return 'The alumni sheet has not been synced yet. Check back after the next daily sync.';
      }

      return 'No alumni have been loaded yet';
    }

    if (mode === 'COMPANY') {
      return query === ''
        ? 'No companies recorded yet'
        : `No alumni have worked at a company matching "${query}". Try part of the name, e.g. "Texas"`;
    }

    if (mode === 'PERSON') {
      return `No alumni named "${query}"`;
    }

    return `No alumni with the major "${query}"`;
  }, [alumniArray.length, getAlumniErrorMessage, isGettingAlumni, lastSyncedAt, loadHistory.alumni, mode, query]);

  const listEmpty = <Text style={styles.errorMessage}>{emptyMessage}</Text>;

  const renderList = () => {
    if (mode === 'COMPANY') {
      return (
        <FlatList
          data={companyResults}
          keyExtractor={(item) => item.companyKey}
          renderItem={query === '' ? renderCompanyListItem : renderCompanyResult}
          ListEmptyComponent={listEmpty}
        />
      );
    }

    if (mode === 'MAJOR' && query === '') {
      return (
        <FlatList
          data={majorTable}
          keyExtractor={(item) => item.code}
          renderItem={renderMajorTableItem}
          ListEmptyComponent={listEmpty}
        />
      );
    }

    return (
      <FlatList
        data={mode === 'PERSON' ? personResults : majorResults}
        keyExtractor={(item) => item.recordId}
        renderItem={renderAlum}
        ListEmptyComponent={listEmpty}
      />
    );
  };

  return (
    <View style={styles.container}>
      <Header title="Alumni">
        <View style={styles.headerChildren}>
          {MODES.map((option) => (
            <View key={option.mode} style={styles.headerButtonContainer}>
              <TouchableOpacity activeOpacity={0.6} onPress={() => onChangeMode(option.mode)}>
                <View style={[styles.modePill, mode === option.mode && styles.modePillActive]}>
                  <Text style={[styles.modePillText, mode === option.mode && styles.modePillTextActive]}>
                    {option.label}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          ))}

          <View style={styles.refreshContainer}>
            {isGettingAlumni ? (
              <ActivityIndicator style={styles.refreshIcon} color={theme.COLORS.PRIMARY} />
            ) : (
              <TouchableOpacity onPress={onRefresh}>
                <Icon
                  style={styles.refreshIcon}
                  family="Feather"
                  name="refresh-cw"
                  size={17}
                  color={theme.COLORS.PRIMARY}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Header>

      <View style={styles.content}>
        <View style={styles.column}>
          <View style={styles.searchContainer}>
            <Icon family="Feather" name="search" size={16} color={theme.COLORS.GRAY} />
            <TextInput
              style={styles.searchInput}
              placeholder={placeholder}
              placeholderTextColor={theme.COLORS.PLACEHOLDER}
              autoCapitalize="none"
              autoCorrect={false}
              value={searchText}
              onChangeText={setSearchText}
            />
            {searchText !== '' && (
              <TouchableOpacity onPress={() => setSearchText('')}>
                <Icon family="Feather" name="x" size={16} color={theme.COLORS.GRAY} />
              </TouchableOpacity>
            )}
          </View>

          {alumniArray.length > 0 && <Text style={styles.summary}>{summary}</Text>}

          <View style={styles.list}>{renderList()}</View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  headerChildren: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center'
  },
  headerButtonContainer: {
    marginRight: 8
  },
  refreshContainer: {},
  refreshIcon: {
    margin: 8,
    width: 17
  },
  modePill: {
    paddingHorizontal: 12,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.COLORS.SUPER_LIGHT_BLUE_GRAY,
    borderColor: theme.COLORS.LIGHT_BORDER,
    borderWidth: 1
  },
  modePillActive: {
    backgroundColor: theme.COLORS.PRIMARY,
    borderColor: theme.COLORS.PRIMARY
  },
  modePillText: {
    fontFamily: 'OpenSans-SemiBold',
    fontSize: 12,
    color: theme.COLORS.DARK_GRAY
  },
  modePillTextActive: {
    color: theme.COLORS.WHITE
  },
  content: {
    position: 'absolute',
    top: HEADER_HEIGHT,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center'
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: 900,
    paddingTop: 16
  },
  searchContainer: {
    marginHorizontal: 16,
    paddingHorizontal: 12,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: theme.COLORS.SUPER_LIGHT_BLUE_GRAY,
    borderColor: theme.COLORS.LIGHT_BORDER,
    borderWidth: 1
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    height: 38,
    fontFamily: 'OpenSans',
    fontSize: 14,
    color: theme.COLORS.BLACK
  },
  summary: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    fontFamily: 'OpenSans',
    fontSize: 12,
    color: theme.COLORS.GRAY
  },
  list: {
    flex: 1
  },
  errorMessage: {
    marginTop: '30vh',
    textAlign: 'center',
    fontFamily: 'OpenSans'
  },
  rowContainer: {
    marginHorizontal: 16,
    minHeight: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomColor: theme.COLORS.LIGHT_BORDER,
    borderBottomWidth: 1
  },
  rowTitle: {
    flex: 1,
    marginRight: 8,
    fontFamily: 'OpenSans-Bold',
    fontSize: 16,
    color: theme.COLORS.BLACK
  },
  rowCount: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 13,
    color: theme.COLORS.GRAY,
    textTransform: 'uppercase'
  },
  companySection: {
    marginBottom: 8
  },
  companyMatch: {
    marginHorizontal: 16,
    paddingLeft: 16,
    paddingVertical: 10,
    borderBottomColor: theme.COLORS.LIGHT_BORDER,
    borderBottomWidth: 1
  },
  matchName: {
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    color: theme.COLORS.BLACK
  },
  majorCode: {
    width: 90,
    fontFamily: 'OpenSans-Bold',
    fontSize: 15,
    color: theme.COLORS.PRIMARY
  },
  majorName: {
    flex: 1,
    fontFamily: 'OpenSans',
    fontSize: 14,
    color: theme.COLORS.DARK_GRAY
  }
});

export default AlumniContent;
