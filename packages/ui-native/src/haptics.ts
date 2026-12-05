import * as Haptics from 'expo-haptics';

/** The commit moments that earn a haptic. Swallows the web and simulator rejection, where there is no motor. */
export const haptic = {
  tick: () => void Haptics.selectionAsync().catch(() => undefined),
  commit: () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined),
  success: () =>
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined),
};
