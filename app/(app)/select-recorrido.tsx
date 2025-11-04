import { Colors } from "@/constants/colors";
import { BorderRadius, Shadows, Spacing } from "@/constants/spacing";
import { useSession } from "@/lib/context";
import { ApiError } from "@/lib/error";
import {
  EVENTO_QUERY_KEY,
  getEventoByInstanciaId,
  INSTANCIA_QUERY_KEY,
} from "@/modules/evento/api";
import {
  crearReserva,
  getRecorridos,
  RECORRIDOS_QUERY_KEY,
} from "@/modules/recorridos/api";
import { RecorridoSelectionCard } from "@/modules/recorridos/components/recorrido-selection-card";
import { EstadoRecorridoEnum, Recorrido } from "@/modules/recorridos/types";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Toast } from "toastify-react-native";

export default function SelectRecorridoScreen() {
  const { instanciaEventoId } = useLocalSearchParams();
  const { session } = useSession();
  const [peopleCount, setPeopleCount] = useState(1);
  const insets = useSafeAreaInsets();

  const { data: evento } = useQuery({
    queryKey: [
      EVENTO_QUERY_KEY,
      INSTANCIA_QUERY_KEY,
      { id: instanciaEventoId },
    ],
    queryFn: () => getEventoByInstanciaId(Number(instanciaEventoId)),
    enabled: !!instanciaEventoId,
  });

  const { data: recorridos, isLoading } = useQuery({
    queryKey: [
      RECORRIDOS_QUERY_KEY,
      { page: 1, limit: 1e9, estados: EstadoRecorridoEnum.PENDIENTE },
    ],
    queryFn: () =>
      getRecorridos({
        page: 1,
        limit: 1e9,
        estados: EstadoRecorridoEnum.PENDIENTE,
      }),
  });

  const handleSelectRecorrido = async (recorridoId: number) => {
    if (!session?.id || !instanciaEventoId) {
      console.error("Missing session or instanciaEventoId");
      return;
    }

    try {
      await crearReserva({
        cantidadGente: peopleCount,
        instanciaEventoId: Number(instanciaEventoId),
        recorridoId: recorridoId,
      });

      // Navigate back or to success page
      Toast.show({
        type: "info",
        text1: "Evento agregado al recorrido",
      });
      router.push("/(app)/(tabs)/home?tab=recorridos");
    } catch (error) {
      const errorData = error as unknown as ApiError;
      Toast.show({
        type: "error",
        text1: "Error al agregar evento al recorrido",
        text2: errorData.message,
      });
      console.error("Error adding evento to recorrido:", error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
        </View>
      </View>
    );
  }

  const eventoPrice = evento?.precio ?? 0;
  const totalPrice = eventoPrice * peopleCount;

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Text style={styles.title}>Seleccionar Recorrido</Text>
      </View>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.contentInner}>
          <Text style={styles.subtitle}>
            Selecciona el recorrido al que quieres agregar este evento
          </Text>

          <View style={styles.eventInfo}>
            <Text style={styles.eventName}>{evento?.nombre ?? "Evento"}</Text>
            <Text style={styles.eventDescription}>
              {evento?.descripcion ?? ""}
            </Text>

            {/* Personas and Precio Section - Side by Side */}
            <View style={styles.infoTopRow}>
              <View style={styles.infoSection}>
                <View style={styles.infoHeader}>
                  <MaterialIcons name="people" size={20} color="#3B82F6" />
                  <Text style={styles.infoLabel}>PERSONAS</Text>
                </View>
                <View style={styles.peopleSelector}>
                  <TouchableOpacity
                    style={styles.peopleButton}
                    onPress={() => setPeopleCount(Math.max(1, peopleCount - 1))}
                  >
                    <Text style={styles.peopleButtonText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.peopleCount}>{peopleCount}</Text>
                  <TouchableOpacity
                    style={styles.peopleButton}
                    onPress={() => setPeopleCount(peopleCount + 1)}
                  >
                    <Text style={styles.peopleButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.infoSection}>
                <View style={styles.infoHeader}>
                  <MaterialIcons
                    name="attach-money"
                    size={20}
                    color="#22C55E"
                  />
                  <Text style={styles.infoLabel}>PRECIO</Text>
                </View>
                <Text style={styles.priceValue}>
                  $
                  {totalPrice.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </Text>
                <Text style={styles.priceSubtext}>
                  $
                  {eventoPrice.toLocaleString("es-AR", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{" "}
                  por persona
                </Text>
              </View>
            </View>
          </View>

          {recorridos?.items && recorridos.items.length > 0 ? (
            <View style={styles.recorridosList}>
              {recorridos.items.map((recorrido: Recorrido) => (
                <RecorridoSelectionCard
                  key={recorrido.id}
                  recorrido={recorrido}
                  onSelect={handleSelectRecorrido}
                  peopleCount={peopleCount}
                  eventoPrice={eventoPrice}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                No tienes recorridos disponibles
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    backgroundColor: Colors.light.white,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.gray.secondary,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.light.text.primary,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  subtitle: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    textAlign: "center",
    marginBottom: Spacing.lg,
    lineHeight: 22,
  },
  eventInfo: {
    marginBottom: Spacing.lg,
    backgroundColor: Colors.light.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    display: "flex",
    flexDirection: "column",
    ...Shadows.sm,
  },
  eventName: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.light.text.primary,
    marginBottom: Spacing.md,
  },
  eventDescription: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  infoTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  infoSection: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: Spacing.xs,
  },
  infoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.light.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  peopleSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  peopleButton: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.gray.secondary,
    justifyContent: "center",
    alignItems: "center",
  },
  peopleButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.light.text.primary,
  },
  peopleCount: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.text.primary,
    minWidth: 24,
    textAlign: "center",
  },
  priceValue: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.light.text.primary,
    marginTop: Spacing.xs,
  },
  priceSubtext: {
    fontSize: 12,
    color: Colors.light.text.secondary,
    marginTop: Spacing.xs,
  },
  recorridosList: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing["2xl"],
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.light.text.secondary,
    textAlign: "center",
  },
});
