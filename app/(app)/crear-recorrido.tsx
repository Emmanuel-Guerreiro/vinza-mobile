import { IconSymbol } from "@/components/ui/IconSymbol";
import { Colors } from "@/constants/colors";
import { BorderRadius, Shadows, Spacing, TextSizes } from "@/constants/spacing";
import { useSession } from "@/lib/context";
import { ApiError } from "@/lib/error";
import {
  EVENTO_QUERY_KEY,
  getEventoByInstanciaId,
  getEventos,
  INSTANCIA_QUERY_KEY,
} from "@/modules/evento/api";
import { EventCard } from "@/modules/evento/components/card";
import { crearReserva } from "@/modules/recorridos/api";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { router, useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { Toast } from "toastify-react-native";
const params = {
  page: 1,
  limit: 3,
};
export default function CrearRecorridoScreen() {
  const { instanciaEventoId } = useLocalSearchParams();
  const [peopleCount, setPeopleCount] = useState(1);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const { session } = useSession();

  const { data: evento, isLoading } = useQuery({
    queryKey: [
      EVENTO_QUERY_KEY,
      INSTANCIA_QUERY_KEY,
      { id: instanciaEventoId },
    ],
    queryFn: () => getEventoByInstanciaId(Number(instanciaEventoId)),
    enabled: !!instanciaEventoId,
  });

  const { data: related } = useQuery({
    queryKey: [EVENTO_QUERY_KEY, params],
    queryFn: () => getEventos(params),
  });

  const relatedEventos = useMemo(
    () => related?.items?.filter((e) => e.id !== evento?.id).slice(0, 3),
    [related],
  );
  const handleCreateRecorrido = async () => {
    if (!session?.id || !instanciaEventoId) {
      console.error("Missing session or instanciaEventoId");
      return;
    }

    try {
      await crearReserva({
        cantidadGente: peopleCount,
        instanciaEventoId: Number(instanciaEventoId),
        name: `Recorrido ${dayjs().format("ddd D [de] MMMM")}`,
        // recorridoId is optional - when not provided, backend will create a new recorrido
      });

      // Navigate back or to success page
      Toast.show({
        type: "info",
        text1: "Creado nuevo recorrido",
        text2: "Se ha creado con el evento seleccionado",
      });
      router.push("/(app)/(tabs)/home?tab=recorridos");
    } catch (error) {
      const errorData = error as unknown as ApiError;
      Toast.show({
        type: "error",
        text1: "Error al crear recorrido",
        text2: errorData.message,
      });
      console.error("Error creating recorrido:", error);
    }
  };

  const handleContinueExploring = () => {
    // TODO: Navigate back to eventos or home

    router.back();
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

  if (!evento) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Evento no encontrado</Text>
        </View>
      </View>
    );
  }

  const totalPrice = evento.precio * peopleCount;
  const hasMultipleImages = (evento?.multimedia?.length ?? 0) > 1;
  const fallbackImageUrl =
    "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=300&fit=crop";
  const screenWidth = Dimensions.get("window").width;

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.imageContainer}>
          {hasMultipleImages && evento?.multimedia ? (
            <>
              <Carousel
                width={screenWidth}
                height={200}
                data={evento.multimedia}
                renderItem={({ item }) => (
                  <Image
                    source={{
                      uri: item.url ?? fallbackImageUrl,
                    }}
                    style={styles.eventImage}
                    resizeMode="cover"
                  />
                )}
                loop={false}
                autoPlay={false}
                onSnapToItem={(index) => setCarouselIndex(index)}
              />
              <View style={styles.paginationContainer}>
                {evento.multimedia.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.paginationDot,
                      index === carouselIndex && styles.paginationDotActive,
                    ]}
                  />
                ))}
              </View>
            </>
          ) : (
            <Image
              source={{
                uri: evento?.multimedia?.[0]?.url ?? fallbackImageUrl,
              }}
              style={styles.eventImage}
              resizeMode="cover"
            />
          )}
        </View>

        <View style={styles.contentInner}>
          <Text style={styles.recorridoTitle}>
            Recorrido {dayjs().format("ddd D [de] MMMM")}
          </Text>

          <View style={styles.eventInfo}>
            <Text style={styles.eventName}>{evento.nombre}</Text>
            <Text style={styles.eventDescription}>{evento.descripcion}</Text>

            {/* Top Row: Bodega and Duration */}
            <View style={styles.infoTopRow}>
              <View style={styles.infoSection}>
                <View style={styles.infoHeader}>
                  <MaterialIcons name="store" size={20} color="#FF8C00" />
                  <Text style={styles.infoLabel}>BODEGA</Text>
                </View>
                <Text style={styles.infoValue}>
                  {evento.sucursal?.bodega?.nombre ?? "N/A"}
                </Text>
              </View>

              <View style={styles.infoSection}>
                <View style={styles.infoHeader}>
                  <MaterialIcons name="schedule" size={20} color="#FF8C00" />
                  <Text style={styles.infoLabel}>DURACIÓN</Text>
                </View>
                <Text style={styles.infoValue}>
                  {evento.duracion ?? "1 día"}
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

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
                  {evento?.precio
                    ? evento.precio.toLocaleString("es-AR", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })
                    : "0.00"}{" "}
                  por persona
                </Text>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Dirección Section */}
            <View style={styles.infoSection}>
              <View style={styles.infoHeader}>
                <MaterialIcons name="location-on" size={20} color="#EF4444" />
                <Text style={styles.infoLabel}>DIRECCIÓN</Text>
              </View>
              <Text style={styles.infoValue}>
                {evento?.sucursal?.direccion ?? "Dirección no disponible"}
              </Text>
            </View>

            {/* Divider */}
            <View style={styles.divider} />

            {/* Fecha y Hora Section */}
            <View style={styles.infoSection}>
              <View style={styles.infoHeader}>
                <IconSymbol
                  name="calendar"
                  size={20}
                  color={Colors.light.primary}
                />
                <Text style={styles.infoLabel}>FECHA Y HORA</Text>
              </View>
              <View style={styles.dateTimeContainer}>
                <View style={styles.dateTimeRow}>
                  <IconSymbol
                    name="calendar"
                    size={16}
                    color={Colors.light.text.secondary}
                  />
                  <Text style={styles.dateTimeText}>
                    {dayjs(evento.instancias?.[0]?.fecha).format("DD/MM/YYYY")}
                  </Text>
                </View>
                <View style={styles.dateTimeRow}>
                  <IconSymbol
                    name="clock"
                    size={16}
                    color={Colors.light.text.secondary}
                  />
                  <Text style={styles.dateTimeText}>
                    {dayjs(evento.instancias?.[0]?.fecha).format("HH:mm")}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.buttonsContainer}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleCreateRecorrido}
            >
              <Text style={styles.primaryButtonText}>Crear recorrido</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleContinueExploring}
            >
              <Text style={styles.secondaryButtonText}>
                Seguir explorando eventos
              </Text>
            </TouchableOpacity>
          </View>
          {!!relatedEventos?.length && (
            <View style={styles.relatedSection}>
              <Text style={styles.relatedTitle}>
                Eventos que suelen elegirse junto al tuyo
              </Text>
              {relatedEventos.map((evento) => (
                <EventCard key={evento.id} evento={evento} />
              ))}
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
  content: {
    flex: 1,
  },
  contentInner: {
    paddingHorizontal: Spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    color: Colors.light.text.secondary,
  },
  recorridoTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.light.text.primary,
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  imageContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    marginBottom: Spacing.lg,
    marginTop: 0,
  },
  eventImage: {
    width: "100%",
    height: 200,
    objectFit: "cover",
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.light.text.secondary,
    opacity: 0.4,
  },
  paginationDotActive: {
    backgroundColor: Colors.light.primary,
    opacity: 1,
    width: 10,
    height: 10,
    borderRadius: 5,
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
  eventInfo: {
    marginBottom: Spacing.sm,
    backgroundColor: Colors.light.white,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    display: "flex",
    flexDirection: "column",
    ...Shadows.sm,
    marginTop: Spacing.md,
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
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.light.text.primary,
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
  divider: {
    height: 1,
    backgroundColor: Colors.light.gray.secondary,
    marginVertical: Spacing.md,
  },
  dateTimeContainer: {
    flexDirection: "column",
    gap: Spacing.xs,
  },
  dateTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  dateTimeText: {
    fontSize: TextSizes.md,
    fontWeight: "500",
    color: Colors.light.text.primary,
  },
  buttonsContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  primaryButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryButtonText: {
    color: Colors.light.white,
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: Colors.light.white,
    borderWidth: 1,
    borderColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: Colors.light.primary,
    fontSize: 16,
    fontWeight: "600",
  },
  relatedSection: {
    marginBottom: 100,
  },
  relatedTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.text.primary,
    marginBottom: Spacing.md,
  },
  relatedImageContainer: {
    borderRadius: 12,
    overflow: "hidden",
  },
  relatedImage: {
    width: "100%",
    height: 120,
  },
});
