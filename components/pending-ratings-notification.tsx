import { Colors } from "@/constants/colors";
import { Spacing } from "@/constants/spacing";
import { useSession } from "@/lib/context";
import { CalificacionPendiente } from "@/modules/auth/types";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconSymbol } from "./ui/IconSymbol";

const WARNING_COLOR = "#F59E0B";

export function PendingRatingsNotification() {
  const { session, removePendingRating } = useSession();
  const pendingRatings = session?.calificacion_pendiente || [];
  const [isDismissed, setIsDismissed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const insets = useSafeAreaInsets();

  const scaleY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const expandHeight = useSharedValue(0);

  useEffect(() => {
    if (pendingRatings.length > 0 && !isDismissed) {
      // Animar entrada - crece desde arriba
      setTimeout(() => {
        scaleY.value = withSpring(1, {
          damping: 18,
          stiffness: 100,
        });
        opacity.value = withTiming(1, { duration: 300 });
      }, 200);
    }
  }, [pendingRatings.length, isDismissed]);

  useEffect(() => {
    if (isExpanded) {
      expandHeight.value = withSpring(1, {
        damping: 20,
        stiffness: 100,
      });
    } else {
      expandHeight.value = withSpring(0, {
        damping: 20,
        stiffness: 100,
      });
    }
  }, [isExpanded]);

  const handleDismiss = async () => {
    scaleY.value = withTiming(0, { duration: 250 });
    opacity.value = withTiming(0, { duration: 250 });

    // Descartar todas las notificaciones pendientes
    const dismissPromises = pendingRatings.map((rating) =>
      removePendingRating(rating.evento_id),
    );

    try {
      await Promise.all(dismissPromises);
    } catch (error) {
      console.error("Error al descartar notificaciones:", error);
    }

    setTimeout(() => setIsDismissed(true), 250);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY < 0) {
        // Reducir el scaleY cuando se desliza hacia arriba
        const progress = Math.max(0, 1 + event.translationY / 200);
        scaleY.value = progress;
      }
    })
    .onEnd((event) => {
      if (event.translationY < -50 || event.velocityY < -500) {
        // Deslizó suficiente para cerrar
        runOnJS(handleDismiss)();
      } else {
        // Volver al tamaño original
        scaleY.value = withSpring(1);
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: scaleY.value }],
    transformOrigin: "top",
    opacity: opacity.value,
  }));

  const expandedStyle = useAnimatedStyle(() => ({
    maxHeight: expandHeight.value * 400,
    opacity: expandHeight.value,
  }));

  if (pendingRatings.length === 0 || isDismissed) {
    return null;
  }

  const handleNavigateToRating = async (eventoId: number) => {
    scaleY.value = withTiming(0, { duration: 250 });
    opacity.value = withTiming(0, { duration: 250 });

    setTimeout(() => {
      setIsDismissed(true);
      router.push(`/(app)/puntuar/${eventoId}`);
    }, 300);
  };

  const getTimeSince = (date: Date) => {
    const now = new Date();
    const eventDate = new Date(date);
    const diffInDays = Math.floor(
      (now.getTime() - eventDate.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffInDays === 0) return "Hoy";
    if (diffInDays === 1) return "Ayer";
    if (diffInDays < 7) return `${diffInDays}d`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)}s`;
    return `${Math.floor(diffInDays / 30)}m`;
  };

  const renderEventCard = (rating: CalificacionPendiente) => (
    <TouchableOpacity
      key={rating.evento_id}
      style={styles.eventCard}
      onPress={() => handleNavigateToRating(rating.evento_id)}
      activeOpacity={0.9}
    >
      <View style={styles.iconSquare}>
        <IconSymbol name="star.fill" size={28} color="#FFFFFF" />
      </View>

      <View style={styles.eventContent}>
        <View style={styles.eventHeader}>
          <Text style={styles.eventTitle} numberOfLines={1}>
            ¡Califica tu experiencia!
          </Text>
          <Text style={styles.timeAgo}>
            {getTimeSince(rating.evento_fecha)}
          </Text>
        </View>

        <Text style={styles.eventName} numberOfLines={2}>
          {rating.evento_nombre}
        </Text>

        <View style={styles.eventFooter}>
          <View style={styles.locationContainer}>
            <IconSymbol
              name="mappin"
              size={12}
              color={Colors.light.text.secondary}
            />
            <Text style={styles.eventLocation} numberOfLines={1}>
              {rating.evento_lugar}
            </Text>
          </View>
          <View style={styles.rateAction}>
            <Text style={styles.rateActionText}>Calificar ahora</Text>
            <IconSymbol name="chevron.right" size={14} color={WARNING_COLOR} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={[styles.notificationWrapper, animatedStyle]}>
        <View
          style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}
        >
          <View style={styles.dragIndicator} />

          <View style={styles.eventsContainer}>
            {/* Mostrar siempre el primer evento */}
            {renderEventCard(pendingRatings[0])}

            {/* Si hay más de uno, mostrar el resto en colapsable */}
            {pendingRatings.length > 1 && (
              <>
                <Animated.View
                  style={[styles.expandedContainer, expandedStyle]}
                >
                  {pendingRatings
                    .slice(1)
                    .map((rating) => renderEventCard(rating))}
                </Animated.View>

                <TouchableOpacity
                  style={styles.expandButton}
                  onPress={toggleExpanded}
                  activeOpacity={0.7}
                >
                  <Text style={styles.expandButtonText}>
                    {isExpanded
                      ? "Ver menos"
                      : `Ver ${pendingRatings.length - 1} evento${pendingRatings.length - 1 > 1 ? "s" : ""} más`}
                  </Text>
                  <IconSymbol
                    name={isExpanded ? "chevron.up" : "chevron.down"}
                    size={16}
                    color={Colors.light.text.secondary}
                  />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  notificationWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    elevation: 10,
  },
  container: {
    backgroundColor: "transparent",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  dragIndicator: {
    width: 40,
    height: 5,
    backgroundColor: "#D1D5DB",
    borderRadius: 3,
    alignSelf: "center",
    marginBottom: Spacing.md,
  },
  eventsContainer: {
    gap: Spacing.md,
  },
  eventCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: Spacing.lg,
    flexDirection: "row",
    gap: Spacing.md,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  iconSquare: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: WARNING_COLOR,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: WARNING_COLOR,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  eventContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  eventHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: Spacing.xs / 2,
  },
  eventTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: Colors.light.text.primary,
    flex: 1,
  },
  timeAgo: {
    fontSize: 13,
    fontWeight: "500",
    color: "#9CA3AF",
    marginLeft: Spacing.sm,
  },
  eventName: {
    fontSize: 14,
    fontWeight: "400",
    color: Colors.light.text.secondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  eventFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: Spacing.xs,
  },
  locationContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs / 2,
    flex: 1,
  },
  eventLocation: {
    fontSize: 12,
    color: Colors.light.text.secondary,
    flex: 1,
  },
  rateAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs / 2,
  },
  rateActionText: {
    fontSize: 13,
    fontWeight: "600",
    color: WARNING_COLOR,
  },
  expandedContainer: {
    overflow: "hidden",
  },
  expandButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    borderRadius: 16,
    marginTop: Spacing.xs,
  },
  expandButtonText: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.light.text.secondary,
  },
});
