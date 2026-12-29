// @flow

import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library';
import invariant from 'invariant';
import * as React from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  Platform,
  Text,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import {
  extensionFromFilename,
  filenameFromPathOrURI,
} from 'lib/media/file-utils.js';
import { useIsAppForegrounded } from 'lib/shared/lifecycle-utils.js';
import { threadSpecs } from 'lib/shared/threads/thread-specs.js';
import type { MediaLibrarySelection } from 'lib/types/media-types.js';
import type { ThreadInfo } from 'lib/types/minimally-encoded-thread-permissions-types.js';

import { getCompatibleMediaURI } from './identifier-utils.js';
import MediaGalleryMedia from './media-gallery-media.react.js';
import SendMediaButton from './send-media-button.react.js';
import Button from '../components/button.react.js';
import { useKeyboardHeight } from '../keyboard/keyboard-hooks.js';
import { getKeyboardHeight } from '../keyboard/keyboard.js';
import type { DimensionsInfo } from '../redux/dimensions-updater.react.js';
import { useSelector } from '../redux/redux-utils.js';
import {
  type Colors,
  type StyleSheetOf,
  useColors,
  useStyles,
} from '../themes/colors.js';
import type {
  LayoutChangeEvent,
  ViewableItemsChange,
} from '../types/react-native.js';
import type { ViewStyle } from '../types/styles.js';

const animationSpec = {
  duration: 400,
  easing: Easing.inOut(Easing.ease),
  useNativeDriver: true,
};

const unboundStyles = {
  container: {
    backgroundColor: 'listBackground',
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  galleryHeader: {
    height: 56,
    borderTopWidth: 1,
    borderColor: 'modalForegroundBorder',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  galleryHeaderTitle: {
    color: 'modalForegroundLabel',
    fontSize: 14,
    fontWeight: '500',
  },
  nativePickerButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  nativePickerButtonLabel: {
    color: 'modalButtonLabel',
    fontSize: 12,
    fontWeight: '500',
  },
  galleryContainer: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
  },
  error: {
    color: 'listBackgroundLabel',
    flex: 1,
    fontSize: 28,
    textAlign: 'center',
  },
  loadingIndicator: {
    flex: 1,
  },
  sendButtonContainer: {
    bottom: 20,
    position: 'absolute',
    right: 30,
  },
  separator: {
    width: 2,
  },
};

type BaseProps = {
  +threadInfo: ?ThreadInfo,
  +onItemSelected: (result: {
    +selections: $ReadOnlyArray<MediaLibrarySelection>,
    +threadInfo: ?ThreadInfo,
  }) => mixed,
};
type Props = {
  ...BaseProps,
  +keyboardHeight: number,
  // Redux state
  +dimensions: DimensionsInfo,
  +foreground: boolean,
  +colors: Colors,
  +styles: StyleSheetOf<typeof unboundStyles>,
};
type State = {
  +selections: ?$ReadOnlyArray<MediaLibrarySelection>,
  +error: ?string,
  +containerHeight: ?number,
  // null means end reached; undefined means no fetch yet
  +cursor: ?string,
  +queuedMediaURIs: ?Set<string>,
  +focusedMediaURI: ?string,
  +dimensions: DimensionsInfo,
};
class MediaGalleryKeyboard extends React.PureComponent<Props, State> {
  mounted = false;
  fetchingPhotos = false;
  flatList: ?FlatList<MediaLibrarySelection>;
  viewableIndices: number[] = [];
  queueModeProgress: Animated.Value = new Animated.Value(0);
  sendButtonStyle: Animated.WithAnimatedValue<ViewStyle>;
  mediaSelected = false;

  constructor(props: Props) {
    super(props);
    const sendButtonScale = this.queueModeProgress.interpolate({
      inputRange: [0, 1],
      outputRange: ([1.3, 1]: number[]), // Flow...
    });
    this.sendButtonStyle = {
      opacity: this.queueModeProgress,
      transform: [{ scale: sendButtonScale }],
    };
    this.state = {
      selections: null,
      error: null,
      containerHeight: null,
      cursor: undefined,
      queuedMediaURIs: null,
      focusedMediaURI: null,
      dimensions: props.dimensions,
    };
  }

  static getDerivedStateFromProps(props: Props): Partial<State> {
    // We keep this in state since we pass this.state as
    // FlatList's extraData prop
    return { dimensions: props.dimensions };
  }

  componentDidMount() {
    this.mounted = true;
    void this.fetchPhotos(undefined, true);
  }

  componentWillUnmount() {
    this.mounted = false;
  }

  componentDidUpdate(prevProps: Props, prevState: State) {
    const { queuedMediaURIs } = this.state;
    const prevQueuedMediaURIs = prevState.queuedMediaURIs;
    if (queuedMediaURIs && !prevQueuedMediaURIs) {
      Animated.timing(this.queueModeProgress, {
        ...animationSpec,
        toValue: 1,
      }).start();
    } else if (!queuedMediaURIs && prevQueuedMediaURIs) {
      Animated.timing(this.queueModeProgress, {
        ...animationSpec,
        toValue: 0,
      }).start();
    }

    const { flatList, viewableIndices } = this;
    const { selections, focusedMediaURI } = this.state;
    let scrollingSomewhere = false;
    if (flatList && selections) {
      let newURI;
      if (focusedMediaURI && focusedMediaURI !== prevState.focusedMediaURI) {
        newURI = focusedMediaURI;
      } else if (
        queuedMediaURIs &&
        (!prevQueuedMediaURIs ||
          queuedMediaURIs.size > prevQueuedMediaURIs.size)
      ) {
        const flowMadeMeDoThis = queuedMediaURIs;
        for (const queuedMediaURI of flowMadeMeDoThis) {
          if (prevQueuedMediaURIs && prevQueuedMediaURIs.has(queuedMediaURI)) {
            continue;
          }
          newURI = queuedMediaURI;
          break;
        }
      }
      let index;
      if (newURI !== null && newURI !== undefined) {
        index = selections.findIndex(({ uri }) => uri === newURI);
      }
      if (index !== null && index !== undefined) {
        if (index === viewableIndices[0]) {
          scrollingSomewhere = true;
          flatList.scrollToIndex({ index });
        } else if (index === viewableIndices[viewableIndices.length - 1]) {
          scrollingSomewhere = true;
          flatList.scrollToIndex({ index, viewPosition: 1 });
        }
      }
    }

    if (this.props.foreground && !prevProps.foreground) {
      void this.fetchPhotos();
    }

    if (
      !scrollingSomewhere &&
      this.flatList &&
      this.state.selections &&
      prevState.selections &&
      this.state.selections.length > 0 &&
      prevState.selections.length > 0 &&
      this.state.selections[0].uri !== prevState.selections[0].uri
    ) {
      this.flatList.scrollToIndex({ index: 0 });
    }
  }

  guardedSetState(change: Partial<State>) {
    if (this.mounted) {
      this.setState(change);
    }
  }

  async fetchPhotos(after?: ?string, requestPermission: boolean = false) {
    if (this.fetchingPhotos) {
      return;
    }
    this.fetchingPhotos = true;
    try {
      const permission = requestPermission
        ? await MediaLibrary.requestPermissionsAsync(false, ['photo', 'video'])
        : await MediaLibrary.getPermissionsAsync(false, ['photo', 'video']);
      if (!this.mounted) {
        return;
      }
      if (!permission.granted) {
        this.guardedSetState({
          selections: null,
          error: "don't have permission :(",
        });
        return;
      }
      const supportsSendingVideos = this.props.threadInfo
        ? threadSpecs[this.props.threadInfo.type].protocol()
            .supportsSendingVideos
        : false;

      const supportedMediaTypes = supportsSendingVideos
        ? [MediaLibrary.MediaType.photo, MediaLibrary.MediaType.video]
        : [MediaLibrary.MediaType.photo];

      const { assets, endCursor, hasNextPage } =
        await MediaLibrary.getAssetsAsync({
          first: 20,
          after,
          mediaType: supportedMediaTypes,
          sortBy: [MediaLibrary.SortBy.modificationTime],
        });

      let firstRemoved = false,
        lastRemoved = false;

      const mediaURIs = this.state.selections
        ? this.state.selections.map(({ uri }) => uri)
        : [];
      const existingURIs = new Set(mediaURIs);
      let first = true;
      const selections = assets
        .map(asset => {
          const { id, height, width, filename, mediaType, duration } = asset;
          const isVideo = mediaType === MediaLibrary.MediaType.video;
          const uri = getCompatibleMediaURI(
            asset.uri,
            extensionFromFilename(filename),
          );

          if (existingURIs.has(uri)) {
            if (first) {
              firstRemoved = true;
            }
            lastRemoved = true;
            first = false;
            return null;
          }
          first = false;
          lastRemoved = false;
          existingURIs.add(uri);

          if (isVideo) {
            return {
              step: 'video_library',
              dimensions: { height, width },
              uri,
              filename,
              mediaNativeID: id,
              duration,
              selectTime: 0,
              sendTime: 0,
              retries: 0,
            };
          } else {
            return {
              step: 'photo_library',
              dimensions: { height, width },
              uri,
              filename,
              mediaNativeID: id,
              selectTime: 0,
              sendTime: 0,
              retries: 0,
            };
          }
        })
        .filter(Boolean);

      let appendOrPrepend = after ? 'append' : 'prepend';
      if (firstRemoved && !lastRemoved) {
        appendOrPrepend = 'append';
      } else if (!firstRemoved && lastRemoved) {
        appendOrPrepend = 'prepend';
      }

      let newSelections = selections;
      if (this.state.selections) {
        if (appendOrPrepend === 'prepend') {
          newSelections = [...newSelections, ...this.state.selections];
        } else {
          newSelections = [...this.state.selections, ...newSelections];
        }
      }

      this.guardedSetState({
        selections: newSelections,
        error: null,
        cursor: hasNextPage ? endCursor : null,
      });
    } catch (e) {
      this.guardedSetState({
        selections: null,
        error: 'something went wrong :(',
      });
    } finally {
      this.fetchingPhotos = false;
    }
  }

  openNativePicker = async () => {
    try {
      const protocol =
        this.props.threadInfo &&
        threadSpecs[this.props.threadInfo.type].protocol();

      const canSendMultipleMedia = protocol?.canSendMultipleMedia ?? false;
      const supportsSendingVideos = protocol?.supportsSendingVideos ?? false;

      const mediaTypes = supportsSendingVideos
        ? ['images', 'videos']
        : 'images';

      const { assets, canceled } = await ImagePicker.launchImageLibraryAsync({
        mediaTypes,
        allowsEditing: false,
        allowsMultipleSelection: canSendMultipleMedia,
        // maximum quality is 1 - it disables compression
        quality: 1,
        // we don't want to compress videos at this point
        videoExportPreset: ImagePicker.VideoExportPreset.Passthrough,
      });

      if (canceled || assets.length === 0) {
        return;
      }

      const selections = assets.map(asset => {
        const {
          width,
          height,
          fileName,
          type,
          duration,
          assetId: mediaNativeID,
        } = asset;
        const isVideo = type === 'video';
        const filename = fileName || filenameFromPathOrURI(asset.uri) || '';
        const uri = getCompatibleMediaURI(
          asset.uri,
          extensionFromFilename(filename),
        );

        if (isVideo) {
          return {
            step: 'video_library',
            dimensions: { height, width },
            uri,
            filename,
            mediaNativeID,
            duration,
            selectTime: 0,
            sendTime: 0,
            retries: 0,
          };
        } else {
          return {
            step: 'photo_library',
            dimensions: { height, width },
            uri,
            filename,
            mediaNativeID,
            selectTime: 0,
            sendTime: 0,
            retries: 0,
          };
        }
      });

      this.sendMedia(selections);
    } catch (e) {
      if (__DEV__) {
        console.warn(e);
      }
      this.guardedSetState({
        selections: null,
        error: 'something went wrong :(',
      });
    }
  };

  get queueModeActive(): boolean {
    return !!this.state.queuedMediaURIs;
  }

  renderItem = (row: { +item: MediaLibrarySelection, ... }): React.Node => {
    const { containerHeight, queuedMediaURIs } = this.state;
    invariant(containerHeight, 'should be set');
    const { uri } = row.item;
    const isQueued = !!(queuedMediaURIs && queuedMediaURIs.has(uri));
    const { queueModeActive } = this;

    const canSendMultipleMedia = this.props.threadInfo
      ? threadSpecs[this.props.threadInfo.type].protocol().canSendMultipleMedia
      : false;

    return (
      <MediaGalleryMedia
        selection={row.item}
        containerHeight={containerHeight}
        queueModeActive={queueModeActive}
        allowQueue={canSendMultipleMedia}
        isQueued={isQueued}
        setMediaQueued={this.setMediaQueued}
        sendMedia={this.sendSingleMedia}
        isFocused={this.state.focusedMediaURI === uri}
        setFocus={this.setFocus}
        dimensions={this.state.dimensions}
      />
    );
  };

  ItemSeparator = (): React.Node => {
    return <View style={this.props.styles.separator} />;
  };

  static keyExtractor = (item: MediaLibrarySelection): string => {
    return item.uri;
  };

  GalleryHeader = (): React.Node => (
    <View style={this.props.styles.galleryHeader}>
      <Text style={this.props.styles.galleryHeaderTitle}>Photos</Text>
      <Button
        onPress={this.openNativePicker}
        style={this.props.styles.nativePickerButton}
      >
        <Text style={this.props.styles.nativePickerButtonLabel}>
          Browse all Photos
        </Text>
      </Button>
    </View>
  );

  render(): React.Node {
    let content;
    const { selections, error, containerHeight } = this.state;
    const bottomOffsetStyle: ViewStyle = {
      marginBottom: this.props.dimensions.bottomInset,
    };
    if (selections && selections.length > 0 && containerHeight) {
      content = (
        <FlatList
          horizontal={true}
          data={selections}
          renderItem={this.renderItem}
          ItemSeparatorComponent={this.ItemSeparator}
          keyExtractor={MediaGalleryKeyboard.keyExtractor}
          scrollsToTop={false}
          showsHorizontalScrollIndicator={false}
          onEndReached={this.onEndReached}
          onEndReachedThreshold={5}
          onViewableItemsChanged={this.onViewableItemsChanged}
          extraData={this.state}
          ref={this.flatListRef}
        />
      );
    } else if (selections && containerHeight) {
      content = (
        <Text style={[this.props.styles.error, bottomOffsetStyle]}>
          no media was found!
        </Text>
      );
    } else if (error) {
      content = (
        <Text style={[this.props.styles.error, bottomOffsetStyle]}>
          {error}
        </Text>
      );
    } else {
      content = (
        <ActivityIndicator
          color={this.props.colors.listSeparatorLabel}
          size="large"
          style={[this.props.styles.loadingIndicator, bottomOffsetStyle]}
        />
      );
    }

    const { queuedMediaURIs } = this.state;
    const queueCount = queuedMediaURIs ? queuedMediaURIs.size : 0;
    // OverKeyboardView spans the window. Android reports the keyboard height
    // without the navigation bar, while iOS includes the bottom inset.
    const { keyboardHeight, dimensions } = this.props;
    const bottomInset = Platform.OS === 'android' ? dimensions.bottomInset : 0;
    const containerStyle = { height: keyboardHeight + bottomInset };
    return (
      <GestureHandlerRootView
        style={[this.props.styles.container, containerStyle]}
      >
        <this.GalleryHeader />
        <View
          style={this.props.styles.galleryContainer}
          onLayout={this.onContainerLayout}
        >
          {content}
          <SendMediaButton
            onPress={this.sendQueuedMedia}
            queueCount={queueCount}
            pointerEvents={queuedMediaURIs ? 'auto' : 'none'}
            containerStyle={[
              this.props.styles.sendButtonContainer,
              bottomOffsetStyle,
            ]}
            style={this.sendButtonStyle}
          />
        </View>
      </GestureHandlerRootView>
    );
  }

  flatListRef = (flatList: ?FlatList<MediaLibrarySelection>) => {
    this.flatList = flatList;
  };

  onContainerLayout = (event: LayoutChangeEvent) => {
    this.guardedSetState({ containerHeight: event.nativeEvent.layout.height });
  };

  onEndReached = () => {
    const { cursor } = this.state;
    if (cursor !== null) {
      void this.fetchPhotos(cursor);
    }
  };

  onViewableItemsChanged = (info: ViewableItemsChange) => {
    const viewableIndices = [];
    for (const { index } of info.viewableItems) {
      if (index !== null && index !== undefined) {
        viewableIndices.push(index);
      }
    }
    this.viewableIndices = viewableIndices;
  };

  setMediaQueued = (selection: MediaLibrarySelection, isQueued: boolean) => {
    this.setState((prevState: State) => {
      const prevQueuedMediaURIs = prevState.queuedMediaURIs
        ? [...prevState.queuedMediaURIs]
        : [];
      if (isQueued) {
        return {
          queuedMediaURIs: new Set([...prevQueuedMediaURIs, selection.uri]),
          focusedMediaURI: null,
        };
      }
      const queuedMediaURIs = prevQueuedMediaURIs.filter(
        uri => uri !== selection.uri,
      );
      if (queuedMediaURIs.length < prevQueuedMediaURIs.length) {
        return {
          queuedMediaURIs: new Set(queuedMediaURIs),
          focusedMediaURI: null,
        };
      }
      return null;
    });
  };

  setFocus = (selection: MediaLibrarySelection, isFocused: boolean) => {
    const { uri } = selection;
    if (isFocused) {
      this.setState({ focusedMediaURI: uri });
    } else if (this.state.focusedMediaURI === uri) {
      this.setState({ focusedMediaURI: null });
    }
  };

  sendSingleMedia = (selection: MediaLibrarySelection) => {
    this.sendMedia([selection]);
  };

  sendQueuedMedia = () => {
    const { selections, queuedMediaURIs } = this.state;
    if (!selections || !queuedMediaURIs) {
      return;
    }
    const queuedSelections = [];
    for (const uri of queuedMediaURIs) {
      for (const selection of selections) {
        if (selection.uri === uri) {
          queuedSelections.push(selection);
          break;
        }
      }
    }
    this.sendMedia(queuedSelections);
  };

  sendMedia(selections: $ReadOnlyArray<MediaLibrarySelection>) {
    if (this.mediaSelected) {
      return;
    }
    this.mediaSelected = true;

    const now = Date.now();
    const timeProps = {
      selectTime: now,
      sendTime: now,
    };
    const selectionsWithTime = selections.map(selection => ({
      ...selection,
      ...timeProps,
    }));

    this.props.onItemSelected({
      selections: selectionsWithTime,
      threadInfo: this.props.threadInfo,
    });
  }
}

function ConnectedMediaGalleryKeyboard(props: BaseProps): React.Node {
  const dimensions = useSelector(state => state.dimensions);
  const height = useKeyboardHeight();
  const foreground = useIsAppForegrounded();
  const colors = useColors();
  const styles = useStyles(unboundStyles);
  return (
    <MediaGalleryKeyboard
      keyboardHeight={height > 100 ? height : getKeyboardHeight()}
      dimensions={dimensions}
      foreground={foreground}
      colors={colors}
      styles={styles}
      {...props}
    />
  );
}

export default ConnectedMediaGalleryKeyboard;
