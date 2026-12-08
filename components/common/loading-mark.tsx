import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, View } from "react-native";

import { Icon } from "./icon";

const FLOAT_DP = 6;
const HALF_BEAT_MS = 1200;

/** The BillFly logo drawn from icons: a banknote with wing lines, floating gently while something loads. */
export function LoadingMark() {
  const [beat] = useState(() => new Animated.Value(0));
  const reduceMotion = useReduceMotion();

  useEffect(() => {
    if (reduceMotion) {
      beat.setValue(0);
      return;
    }
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(beat, { toValue: 1, duration: HALF_BEAT_MS, easing: ease, useNativeDriver: true }),
        Animated.timing(beat, { toValue: 0, duration: HALF_BEAT_MS, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [beat, reduceMotion]);

  const translateY = beat.interpolate({ inputRange: [0, 1], outputRange: [0, -FLOAT_DP] });
  const wingOpacity = reduceMotion ? 1 : beat.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] });

  return (
    <Animated.View
      className="flex-row items-center gap-1"
      style={{ transform: [{ translateY }] }}
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View style={{ opacity: wingOpacity, transform: [{ scaleX: -1 }] }}>
        <Icon name="air" size={22} color="primary" />
      </Animated.View>
      <View className="w-14 h-14 rounded-[10px] bg-primary items-center justify-center">
        <Icon name="local-atm" size={30} color="primaryForeground" />
      </View>
      <Animated.View style={{ opacity: wingOpacity }}>
        <Icon name="air" size={22} color="primary" />
      </Animated.View>
    </Animated.View>
  );
}

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setReduce(value);
    });
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduce);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);
  return reduce;
}
